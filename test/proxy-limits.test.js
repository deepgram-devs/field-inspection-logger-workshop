// Limits on /stream, so one page or program cannot use up your Deepgram account or this computer's memory.
import { test } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { WebSocketServer, WebSocket } from "ws";
import { createApp } from "../src/app.js";

// A pretend Deepgram that remembers the address of the last call.
async function fakeDeepgram() {
  const wss = new WebSocketServer({ port: 0 });
  const seen = { url: null };
  wss.on("connection", (socket, req) => (seen.url = req.url));
  await new Promise((r) => wss.on("listening", r));
  return { close: () => wss.close(), seen, base: `ws://127.0.0.1:${wss.address().port}` };
}

// A Deepgram that never answers, so the proxy waits for it forever.
async function silentDeepgram() {
  const sockets = [];
  const server = net.createServer((s) => sockets.push(s));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const close = () => {
    for (const s of sockets) s.destroy();
    server.close();
  };
  return { close, seen: {}, base: `ws://127.0.0.1:${server.address().port}` };
}

async function withApp(dg, run) {
  const app = createApp({ env: { DEEPGRAM_API_KEY: "k", DEEPGRAM_WS_BASE: dg.base } });
  await new Promise((r) => app.listen(0, "127.0.0.1", r));
  try {
    await run(app.address().port);
  } finally {
    app.close();
    dg.close();
  }
}

// Resolves with the socket when it opens, or with the HTTP status when it is refused.
function open(port, query = "engine=nova3") {
  const socket = new WebSocket(`ws://127.0.0.1:${port}/stream?${query}`);
  socket.on("error", () => {});
  return new Promise((resolve) => {
    socket.on("open", () => resolve({ socket, status: 101 }));
    socket.on("unexpected-response", (req, res) => {
      resolve({ socket, status: res.statusCode });
      req.destroy();
    });
  });
}

const closed = (socket) => new Promise((resolve) => socket.on("close", (code) => resolve(code)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test("a message over 64 KB closes the stream", async () => {
  await withApp(await fakeDeepgram(), async (port) => {
    const { socket } = await open(port);
    const done = closed(socket);
    socket.send(new Uint8Array(64 * 1024 + 1));
    assert.equal(await done, 1009); // 1009 means "message too big"
  });
});

test("audio held while Deepgram is still connecting stops at 1 MB", async () => {
  await withApp(await silentDeepgram(), async (port) => {
    const { socket } = await open(port);
    const messages = [];
    socket.on("message", (data) => messages.push(JSON.parse(data.toString())));
    const done = closed(socket);
    for (let i = 0; i < 20; i++) socket.send(new Uint8Array(60 * 1024)); // 1.2 MB in all
    await done;
    assert.equal(messages[0]?.type, "ProxyError");
    assert.match(messages[0].message, /too long/);
  });
});

test("at most 100 keyterms reach Deepgram", async () => {
  const dg = await fakeDeepgram();
  await withApp(dg, async (port) => {
    const query = new URLSearchParams({ engine: "nova3" });
    for (let i = 0; i < 150; i++) query.append("keyterm", `T-${i}`);
    const { socket } = await open(port, query.toString());
    while (!dg.seen.url) await wait(10);
    assert.ok(new URL("http://x" + dg.seen.url).searchParams.getAll("keyterm").length <= 100);
    socket.close();
    await wait(50);
  });
});

test("at most 10 streams are open at once, and the 11th is refused with 429", async () => {
  await withApp(await fakeDeepgram(), async (port) => {
    const first = [];
    for (let i = 0; i < 10; i++) first.push(await open(port));
    assert.deepEqual(first.map((r) => r.status), Array(10).fill(101));
    assert.equal((await open(port)).status, 429);

    // Once one closes, a new one may open.
    first[0].socket.close();
    await wait(100);
    const again = await open(port);
    assert.equal(again.status, 101);
    for (const { socket } of [...first, again]) socket.close();
    await wait(50);
  });
});

test("a refused page's socket does not take one of the 10 stream slots", async () => {
  await withApp(await fakeDeepgram(), async (port) => {
    const refused = [];
    for (let i = 0; i < 5; i++) {
      const socket = new WebSocket(`ws://127.0.0.1:${port}/stream`, { headers: { Origin: "https://evil.example" } });
      socket.on("error", () => {});
      refused.push(socket);
    }
    await wait(50);
    const first = [];
    for (let i = 0; i < 10; i++) first.push(await open(port));
    assert.deepEqual(first.map((r) => r.status), Array(10).fill(101));
    assert.equal((await open(port)).status, 429);
    for (const { socket } of first) socket.close();
    for (const socket of refused) socket.terminate();
    await wait(50);
  });
});
