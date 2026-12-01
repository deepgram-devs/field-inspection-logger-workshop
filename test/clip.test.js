import { test } from "node:test";
import assert from "node:assert/strict";
import { WebSocketServer, WebSocket } from "ws";
import { createApp } from "../src/app.js";
import { toChunks, playClip } from "../public/clip.js";

// A clock we control. sleep() moves time forward and can overshoot, like a busy timer.
function fakeClock(overshootMs = 0) {
  let t = 1000;
  return { now: () => t, sleep: async (ms) => void (t += ms + overshootMs), time: () => t };
}

test("chunks are 80 ms: 1280 samples, 2560 bytes, with 2 seconds of silence added", () => {
  const samples = new Int16Array(16000).fill(7); // exactly one second
  const chunks = toChunks(samples);
  assert.equal(chunks.length, 38); // 3000 ms / 80 ms = 37.5, rounded up
  for (const c of chunks) assert.equal(c.byteLength, 2560);
  assert.ok(chunks[0].every((s) => s === 7));
  assert.ok(chunks[11].every((s) => s === 7)); // 12 chunks = 960 ms of audio
  assert.equal(chunks[12][639], 7); // chunk 12 holds the last 40 ms of audio, then silence
  assert.equal(chunks[12][640], 0);
  assert.ok(chunks[37].every((s) => s === 0)); // the last chunk is silence
});

test("the last partial chunk is padded with silence, not cut", () => {
  const chunks = toChunks(new Int16Array(1280 + 100).fill(1), { trailingSilenceMs: 0 });
  assert.equal(chunks.length, 2);
  assert.equal(chunks[1].length, 1280);
  assert.equal(chunks[1][99], 1);
  assert.equal(chunks[1][100], 0);
});

test("chunks go out one every 80 ms", async () => {
  const clock = fakeClock();
  const sentAt = [];
  await playClip(new Int16Array(1280 * 5), () => sentAt.push(clock.time()), { clock, trailingSilenceMs: 0 });
  assert.deepEqual(sentAt.map((t) => t - 1000), [0, 80, 160, 240, 320]);
});

test("a slow timer does not push later chunks back (each chunk has a due time)", async () => {
  const clock = fakeClock(30); // every sleep runs 30 ms long
  const sentAt = [];
  await playClip(new Int16Array(1280 * 4), () => sentAt.push(clock.time() - 1000), { clock, trailingSilenceMs: 0 });
  // Without catch-up the gaps would be 110 ms. With due times the sleeps get shorter once we are late.
  const gaps = sentAt.slice(1).map((t, i) => t - sentAt[i]);
  assert.ok(gaps.every((g) => g <= 110));
  assert.ok(sentAt[3] <= 80 * 3 + 30 * 2, `last chunk at ${sentAt[3]}`);
});

test("aborting stops the clip", async () => {
  const controller = new AbortController();
  const clock = fakeClock();
  let sent = 0;
  const finished = await playClip(new Int16Array(1280 * 10), () => (++sent === 3 ? controller.abort() : 0), { clock, signal: controller.signal, trailingSilenceMs: 0 });
  assert.equal(finished, false);
  assert.equal(sent, 3);
});

test("through the proxy, a mock Deepgram receives 2560-byte audio messages", async () => {
  const dg = new WebSocketServer({ port: 0 });
  const received = [];
  dg.on("connection", (socket) => socket.on("message", (data, isBinary) => isBinary && received.push(data.length)));
  await new Promise((r) => dg.on("listening", r));
  const app = createApp({ env: { DEEPGRAM_API_KEY: "k", DEEPGRAM_WS_BASE: `ws://localhost:${dg.address().port}` } });
  await new Promise((r) => app.listen(0, r));

  const browser = new WebSocket(`ws://localhost:${app.address().port}/stream?engine=nova3`);
  await new Promise((r) => browser.on("open", r));
  await playClip(new Int16Array(1280 * 6).fill(3), (chunk) => browser.send(chunk), { clock: fakeClock(), trailingSilenceMs: 160 });
  await new Promise((r) => setTimeout(r, 150));

  assert.equal(received.length, 8); // 6 chunks of clip and 2 of silence
  assert.ok(received.every((n) => n === 2560));
  browser.close();
  await new Promise((r) => setTimeout(r, 50));
  app.close();
  dg.close();
});
