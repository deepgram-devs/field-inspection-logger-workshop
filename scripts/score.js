// Runs the sample clips through Nova-3 and Flux, with and without keyterms, straight to Deepgram, and prints one table.
// Needs DEEPGRAM_API_KEY. Every run plays in real time, and all runs go at once, so it takes about a minute and a half.
//
//   node scripts/score.js
import { readFile } from "node:fs/promises";
import { WebSocket } from "ws";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildUrl, DEFAULT_BASE, FLUX_SETTINGS } from "../src/deepgram.js";
import { parseWav } from "../public/wav.js";
import { playClip } from "../public/clip.js";
import { parseKeyterms } from "../public/keyterms.js";
import { buildTagVocabulary, extractRecord } from "../public/extract.js";
import { groupFinals, finalPiece, scoreRecords, summarize } from "../src/score.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function loadClip(name) {
  return parseWav(new Uint8Array(await readFile(path.join(root, "public", "sample", `${name}.wav`)))).samples;
}
export const loadExpected = async () => JSON.parse(await readFile(path.join(root, "public", "sample", "expected.json"), "utf8"));
export const loadKeyterms = async () => parseKeyterms(await readFile(path.join(root, "public", "keyterms.txt"), "utf8"));

// Plays one clip to one engine and returns the raw messages Deepgram sent.
// settings (Flux only) replaces the end-of-turn settings, which is how the tuning runs work.
export async function runClip({ engine, samples, keyterms = [], settings = FLUX_SETTINGS, apiKey = process.env.DEEPGRAM_API_KEY, base = DEFAULT_BASE }) {
  const socket = new WebSocket(buildUrl({ engine, base, keyterms, flux: settings }), { headers: { Authorization: `Token ${apiKey}` } });
  const messages = [];
  const started = Date.now();
  socket.on("message", (data, isBinary) => {
    if (!isBinary) messages.push({ ...JSON.parse(data.toString()), _at: (Date.now() - started) / 1000 });
  });
  const closed = new Promise((resolve) => socket.on("close", resolve));
  await new Promise((resolve, reject) => (socket.on("open", resolve), socket.on("error", reject)));
  await playClip(samples, (chunk) => socket.send(chunk)); // includes 2 seconds of trailing silence
  if (engine === "nova3") socket.send(JSON.stringify({ type: "Finalize" }));
  await new Promise((r) => setTimeout(r, 1500));
  socket.send(JSON.stringify({ type: "CloseStream" }));
  await Promise.race([closed, new Promise((r) => setTimeout(r, 3000))]);
  socket.close();
  return messages;
}

// Turns the messages into records: Flux turns end at EndOfTurn, Nova-3 finals are grouped by silence.
export function recordsFromMessages(engine, messages, keyterms) {
  const vocabulary = buildTagVocabulary(keyterms);
  let texts;
  if (engine === "flux") {
    texts = messages.filter((m) => m.event === "EndOfTurn" && m.transcript?.trim()).map((m) => m.transcript.trim());
  } else {
    texts = groupFinals(messages.map(finalPiece).filter(Boolean));
  }
  return texts.map((t) => extractRecord(t, vocabulary));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    process.loadEnvFile(".env");
  } catch {}
  if (!process.env.DEEPGRAM_API_KEY) {
    console.error("DEEPGRAM_API_KEY is not set. Put it in .env first.");
    process.exit(1);
  }
  const expected = await loadExpected();
  const terms = await loadKeyterms();
  const jobs = [];
  for (const engine of ["nova3", "flux"]) {
    for (const clip of ["clean", "noisy"]) {
      for (const useKeyterms of [false, true]) jobs.push({ engine, clip, useKeyterms });
    }
  }
  const clips = { clean: await loadClip("clean"), noisy: await loadClip("noisy") };
  const rows = await Promise.all(
    jobs.map(async (job) => {
      const keyterms = job.useKeyterms ? terms : [];
      const messages = await runClip({ engine: job.engine, samples: clips[job.clip], keyterms });
      const records = recordsFromMessages(job.engine, messages, terms); // the tag vocabulary always comes from the list
      return { ...job, heard: records.length, summary: summarize(scoreRecords(records, expected)) };
    }),
  );
  const head = ["engine", "clip", "keyterms", "records", "tags found", "field accuracy", "id", "condition", "severity", "note"];
  const table = rows.map((r) => [r.engine === "flux" ? "Flux" : "Nova-3", r.clip, r.useKeyterms ? "on" : "off", `${r.heard} of ${expected.length}`, r.summary.tags, r.summary.fieldAccuracy, ...Object.values(r.summary.byField)]);
  const widths = head.map((h, i) => Math.max(h.length, ...table.map((row) => String(row[i]).length)));
  const line = (row) => row.map((cell, i) => String(cell).padEnd(widths[i])).join("  ");
  console.log([line(head), line(widths.map((w) => "-".repeat(w))), ...table.map(line)].join("\n"));
}
