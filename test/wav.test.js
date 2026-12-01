import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { parseWav, encodeWav } from "../public/wav.js";

const ascii = (s) => [...s].map((c) => c.charCodeAt(0));
const u32 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];

// A WAV with a LIST chunk between fmt and data, like ffmpeg writes. The header is longer than 44 bytes.
function wavWithListChunk(samples, { dataSize } = {}) {
  const fmt = [1, 0, 1, 0, ...u32(16000), ...u32(32000), 2, 0, 16, 0];
  const list = ascii("INFOabc"); // 7 bytes, so the chunk needs one byte of padding
  const data = samples.flatMap((s) => [s & 255, (s >> 8) & 255]);
  return new Uint8Array([
    ...ascii("RIFF"), ...u32(0), ...ascii("WAVE"),
    ...ascii("fmt "), ...u32(16), ...fmt,
    ...ascii("LIST"), ...u32(list.length), ...list, 0,
    ...ascii("data"), ...u32(dataSize ?? data.length), ...data,
  ]);
}

test("the header is found by reading chunks, not by assuming 44 bytes", () => {
  const bytes = wavWithListChunk([1, -2, 300]);
  assert.ok(bytes.length > 44 + 6);
  const wav = parseWav(bytes);
  assert.deepEqual([...wav.samples], [1, -2, 300]);
  assert.equal(wav.sampleRate, 16000);
  assert.equal(wav.channels, 1);
});

test("a placeholder data size (streaming tools write one) means use the rest of the file", () => {
  const wav = parseWav(wavWithListChunk([5, 6, 7, 8], { dataSize: 0x7fff0000 }));
  assert.deepEqual([...wav.samples], [5, 6, 7, 8]);
});

test("encode then parse gives the same samples", () => {
  const samples = Int16Array.from([0, 1, -1, 32767, -32768]);
  const bytes = encodeWav(samples, 16000);
  assert.equal(bytes.length, 44 + 10);
  assert.deepEqual([...parseWav(bytes).samples], [...samples]);
});

test("files that are not 16-bit PCM WAV are refused with a clear message", () => {
  assert.throws(() => parseWav(new Uint8Array(20)), /not a WAV/);
  const eightBit = encodeWav(new Int16Array(2));
  eightBit[34] = 8;
  assert.throws(() => parseWav(eightBit), /16-bit/);
});

test("the committed sample clips are 16 kHz mono and small", () => {
  for (const name of ["clean", "noisy"]) {
    const file = new URL(`../public/sample/${name}.wav`, import.meta.url);
    const wav = parseWav(new Uint8Array(readFileSync(file)));
    assert.equal(wav.sampleRate, 16000);
    assert.equal(wav.channels, 1);
    assert.ok(statSync(file).size < 3 * 1024 * 1024, `${name}.wav is over 3 MB`);
  }
  const clean = parseWav(new Uint8Array(readFileSync(new URL("../public/sample/clean.wav", import.meta.url))));
  const noisy = parseWav(new Uint8Array(readFileSync(new URL("../public/sample/noisy.wav", import.meta.url))));
  assert.equal(clean.samples.length, noisy.samples.length);
});

test("expected.json has a full record for every line", () => {
  const expected = JSON.parse(readFileSync(new URL("../public/sample/expected.json", import.meta.url), "utf8"));
  assert.ok(expected.length >= 8 && expected.length <= 10);
  for (const r of expected) for (const f of ["id", "condition", "severity", "note"]) assert.ok(r[f], `${r.said} has no ${f}`);
});
