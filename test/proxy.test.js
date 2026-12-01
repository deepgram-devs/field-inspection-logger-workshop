import { test } from "node:test";
import assert from "node:assert/strict";
import { WebSocketServer, WebSocket } from "ws";
import { createApp } from "../src/app.js";
import { buildUrl } from "../src/deepgram.js";

// A pretend Deepgram. It records how it was called and answers every audio chunk with a Results message.
async function fakeDeepgram() {
  const wss = new WebSocketServer({ port: 0 });
  const seen = { url: null, auth: null, audio: 0, text: [] };
  wss.on("connection", (socket, req) => {
    seen.url = req.url;
    seen.auth = req.headers.authorization;
    socket.on("message", (data, isBinary) => {
      if (isBinary) {
        seen.audio += data.length;
        socket.send(JSON.stringify({ type: "Results", is_final: true, channel: { alternatives: [{ transcript: "pump 101" }] } }));
      } else {
        seen.text.push(data.toString());
        if (JSON.parse(data.toString()).type === "Configure") socket.send(JSON.stringify({ type: "ConfigureSuccess", keyterms: ["HX-204"] }));
      }
    });
  });
  await new Promise((r) => wss.on("listening", r));
  return { wss, seen, base: `ws://localhost:${wss.address().port}` };
}

test("nova-3 address has the settings we need", () => {
  const url = new URL(buildUrl({ engine: "nova3" }));
  assert.equal(url.pathname, "/v1/listen");
  assert.equal(url.searchParams.get("model"), "nova-3");
  assert.equal(url.searchParams.get("encoding"), "linear16");
  assert.equal(url.searchParams.get("sample_rate"), "16000");
  assert.equal(url.searchParams.get("interim_results"), "true");
  assert.throws(() => buildUrl({ engine: "nope" }));
});

test("proxy adds the key, passes audio up and words down", async () => {
  const dg = await fakeDeepgram();
  const app = createApp({ env: { DEEPGRAM_API_KEY: "secret-key", DEEPGRAM_WS_BASE: dg.base } });
  await new Promise((r) => app.listen(0, r));

  const browser = new WebSocket(`ws://localhost:${app.address().port}/stream?engine=nova3`);
  const reply = new Promise((resolve) => browser.on("message", (d) => resolve(JSON.parse(d.toString()))));
  await new Promise((r) => browser.on("open", r));
  browser.send(new Uint8Array(2560)); // sent right away, before Deepgram may be ready

  const message = await reply;
  assert.equal(message.channel.alternatives[0].transcript, "pump 101");
  assert.equal(dg.seen.auth, "Token secret-key");
  assert.match(dg.seen.url, /^\/v1\/listen\?/);
  assert.equal(dg.seen.audio, 2560);

  browser.close();
  await new Promise((r) => setTimeout(r, 50));
  app.close();
  dg.wss.close();
});

test("keyterms from the page reach Deepgram, and Configure works mid-stream", async () => {
  const dg = await fakeDeepgram();
  const app = createApp({ env: { DEEPGRAM_API_KEY: "k", DEEPGRAM_WS_BASE: dg.base } });
  await new Promise((r) => app.listen(0, r));

  const query = new URLSearchParams({ engine: "nova3" });
  query.append("keyterm", "Pump P-101");
  query.append("keyterm", "HX-204");
  const browser = new WebSocket(`ws://localhost:${app.address().port}/stream?${query}`);
  const reply = new Promise((resolve) => browser.on("message", (d) => resolve(JSON.parse(d.toString()))));
  await new Promise((r) => browser.on("open", r));
  browser.send(JSON.stringify({ type: "Configure", keyterms: ["HX-204"] }));

  assert.equal((await reply).type, "ConfigureSuccess");
  assert.deepEqual(new URL("http://x" + dg.seen.url).searchParams.getAll("keyterm"), ["Pump P-101", "HX-204"]);
  assert.deepEqual(dg.seen.text, ['{"type":"Configure","keyterms":["HX-204"]}']);

  browser.close();
  await new Promise((r) => setTimeout(r, 50));
  app.close();
  dg.wss.close();
});

test("the proxy sends flux sessions to /v2/listen", async () => {
  const dg = await fakeDeepgram();
  const app = createApp({ env: { DEEPGRAM_API_KEY: "k", DEEPGRAM_WS_BASE: dg.base } });
  await new Promise((r) => app.listen(0, r));
  const browser = new WebSocket(`ws://localhost:${app.address().port}/stream?engine=flux`);
  await new Promise((r) => browser.on("open", r));
  browser.send(new Uint8Array(2560));
  await new Promise((r) => browser.on("message", r));
  assert.match(dg.seen.url, /^\/v2\/listen\?model=flux-general-en/);
  browser.close();
  await new Promise((r) => setTimeout(r, 50));
  app.close();
  dg.wss.close();
});
