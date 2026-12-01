// Builds the sample clips: a scripted inspector read by Deepgram text-to-speech, then mixed with noise.
// Needs DEEPGRAM_API_KEY and ffmpeg. Attendees do not run this. The finished files are committed in public/sample/.
//
//   node scripts/make-clip.js
import { writeFile, mkdir, readFile, mkdtemp } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseWav, encodeWav } from "../public/wav.js";

try {
  process.loadEnvFile(".env");
} catch {}

const VOICE = "aura-2-thalia-en";
const RATE = 16000;
const NOISE_SNR_DB = Number(process.env.NOISE_SNR_DB ?? 10); // speech level minus noise level, in decibels
const GAP_SECONDS = 2.5; // silence between two inspections
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "sample");

// Each line is spoken as written. Digits are spelled out the way an inspector says them.
// "pause" puts a silence inside the record, between two parts.
const LINES = [
  { parts: ["Pump one oh two. Condition leaking. Severity medium. Note seal weeping at the drive end."], expected: { id: "P-102", condition: "leaking", severity: "medium", note: "seal weeping at the drive end" } },
  { parts: ["Heat exchanger H X two oh four. Condition fouled.", "Severity low. Note tube side pressure drop is rising."], pause: 1.2, expected: { id: "HX-204", condition: "fouled", severity: "low", note: "tube side pressure drop is rising" } },
  { parts: ["Compressor K three oh one. Condition vibrating. Severity high. Note vibration is above the alarm limit."], expected: { id: "K-301", condition: "vibrating", severity: "high", note: "vibration is above the alarm limit" } },
  { parts: ["Relief valve P S V one two B. Condition cracked.", "Severity critical. Note crack at the weld near the outlet nozzle."], pause: 1.2, expected: { id: "PSV-12B", condition: "cracked", severity: "critical", note: "crack at the weld near the outlet nozzle" } },
  { parts: ["Tank T K four five. Condition corroded. Severity high. Note corrosion under insulation on the lower shell."], expected: { id: "TK-45", condition: "corroded", severity: "high", note: "corrosion under insulation on the lower shell" } },
  { parts: ["Boiler B seven. Condition overheating. Severity critical. Note outlet temperature is over the limit."], expected: { id: "B-7", condition: "overheating", severity: "critical", note: "outlet temperature is over the limit" } },
  { parts: ["Cooling tower C T two. Condition loose.", "Severity low. Note fan guard bolts need tightening."], pause: 1.2, expected: { id: "CT-2", condition: "loose", severity: "low", note: "fan guard bolts need tightening" } },
  { parts: ["Pump one oh one. Condition worn. Severity medium. Note bearing noise at start up."], expected: { id: "P-101", condition: "worn", severity: "medium", note: "bearing noise at start up" } },
];

async function speak(text) {
  const params = new URLSearchParams({ model: VOICE, encoding: "linear16", sample_rate: String(RATE), container: "wav" });
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.deepgram.com/v1/speak?${params}`, {
      method: "POST",
      headers: { Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.ok) return parseWav(new Uint8Array(await res.arrayBuffer())).samples;
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      continue;
    }
    throw new Error(`Text-to-speech failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  }
}

const silence = (seconds) => new Int16Array(Math.round(seconds * RATE));
const rms = (samples) => Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length);

if (!process.env.DEEPGRAM_API_KEY) {
  console.error("DEEPGRAM_API_KEY is not set. Text-to-speech needs a key.\nWithout one, record the clip yourself: see 'Record your own clip' in the README.");
  process.exit(1);
}

const pieces = [silence(0.5)];
for (const line of LINES) {
  for (let i = 0; i < line.parts.length; i++) {
    if (i > 0) pieces.push(silence(line.pause ?? 1));
    pieces.push(await speak(line.parts[i]));
  }
  pieces.push(silence(GAP_SECONDS));
}
const clean = new Int16Array(pieces.reduce((n, p) => n + p.length, 0));
let at = 0;
for (const p of pieces) (clean.set(p, at), (at += p.length));

await mkdir(out, { recursive: true });
await writeFile(path.join(out, "clean.wav"), encodeWav(clean, RATE));

// Mix in pink noise. Measure the speech level (only the loud parts, so the silences do not count),
// then set the noise level so the gap between them is NOISE_SNR_DB.
const work = await mkdtemp(path.join(tmpdir(), "clip-"));
const noiseFile = path.join(work, "noise.wav");
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `anoisesrc=color=pink:sample_rate=${RATE}:duration=${Math.ceil(clean.length / RATE)}:seed=7:amplitude=0.5`, "-ac", "1", "-c:a", "pcm_s16le", noiseFile]);
const noise = parseWav(new Uint8Array(await readFile(noiseFile))).samples;
const dB = (x) => 20 * Math.log10(x);
const loud = clean.filter((s) => Math.abs(s) > 500);
const gain = dB(rms(loud)) - NOISE_SNR_DB - dB(rms(noise));
execFileSync("ffmpeg", [
  "-v", "error", "-y", "-i", path.join(out, "clean.wav"), "-i", noiseFile,
  "-filter_complex", `[1:a]volume=${gain.toFixed(2)}dB[n];[0:a][n]amix=inputs=2:duration=first:normalize=0`,
  "-ac", "1", "-ar", String(RATE), "-c:a", "pcm_s16le", path.join(out, "noisy.wav"),
]);

await writeFile(path.join(out, "expected.json"), JSON.stringify(LINES.map((l) => ({ said: l.parts.join(" "), ...l.expected })), null, 2) + "\n");
console.log(`Wrote clean.wav, noisy.wav (${NOISE_SNR_DB} dB signal to noise) and expected.json in public/sample/. ${(clean.length / RATE).toFixed(1)} seconds long.`);
