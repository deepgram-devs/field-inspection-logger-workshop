import { test } from "node:test";
import assert from "node:assert/strict";
import { Downsampler, toInt16 } from "../public/pcm.js";

test("toInt16 clamps and scales", () => {
  assert.equal(toInt16(0), 0);
  assert.equal(toInt16(1), 32767);
  assert.equal(toInt16(-1), -32768);
  assert.equal(toInt16(5), 32767);
});

test("48 kHz mic audio becomes 80 ms chunks of 1280 samples", () => {
  const d = new Downsampler(48000);
  const chunks = [];
  // One second of audio, delivered 128 samples at a time like a real audio worklet.
  for (let i = 0; i < 48000 / 128; i++) chunks.push(...d.push(new Float32Array(128).fill(0.5)));
  assert.equal(chunks.length, 12); // 1000 ms / 80 ms = 12.5, so 12 full chunks
  for (const c of chunks) {
    assert.equal(c.length, 1280);
    assert.equal(c.byteLength, 2560);
  }
  assert.ok(chunks[0].every((s) => s === toInt16(0.5)));
});

test("44.1 kHz works too and keeps the pitch", () => {
  const d = new Downsampler(44100);
  const tone = new Float32Array(44100);
  for (let i = 0; i < tone.length; i++) tone[i] = Math.sin((2 * Math.PI * 440 * i) / 44100);
  const out = [];
  for (let i = 0; i < tone.length; i += 128) out.push(...d.push(tone.subarray(i, i + 128)));
  const samples = out.flatMap((c) => [...c]);
  let crossings = 0;
  for (let i = 1; i < samples.length; i++) if (samples[i - 1] < 0 && samples[i] >= 0) crossings++;
  const seconds = samples.length / 16000;
  assert.ok(Math.abs(crossings / seconds - 440) < 8, `got ${crossings / seconds} Hz`);
});

test("a mic that already runs at 16 kHz passes straight through", () => {
  const d = new Downsampler(16000);
  const chunks = d.push(new Float32Array(1280).fill(0.25));
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].length, 1280);
});
