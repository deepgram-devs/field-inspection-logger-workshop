// Only the app's own page may open /stream. A page from any other site is told why it is refused, and Deepgram
// is never called, so it cannot use your key. Another site's name in the Host gets a plain 403. The rules are in src/access.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { WebSocketServer, WebSocket } from "ws";
import { createApp } from "../src/app.js";

// A pretend Deepgram that counts how often it was called.
async function fakeDeepgram() {
  const wss = new WebSocketServer({ port: 0 });
  const seen = { calls: 0 };
  wss.on("connection", () => seen.calls++);
  await new Promise((r) => wss.on("listening", r));
  return { wss, seen, base: `ws://127.0.0.1:${wss.address().port}` };
}

async function withApp(run, extraEnv = {}) {
  const dg = await fakeDeepgram();
  const app = createApp({ env: { DEEPGRAM_API_KEY: "k", DEEPGRAM_WS_BASE: dg.base, ...extraEnv } });
  await new Promise((r) => app.listen(0, "127.0.0.1", r));
  try {
    await run(app.address().port, dg.seen);
  } finally {
    app.close();
    dg.wss.close();
  }
}

// Opens /stream with the given Origin header (none when origin is undefined) and any other headers.
// Resolves with "open" when the stream opened and stayed open, "refused" when the app let it in only to
// say why it refuses the page (a ProxyError, then close code 1008), or the HTTP status of a refusal.
function connect(port, origin, headers = {}) {
  if (origin !== undefined) headers = { ...headers, Origin: origin };
  const socket = new WebSocket(`ws://127.0.0.1:${port}/stream?engine=nova3`, { headers });
  socket.on("error", () => {});
  return new Promise((resolve) => {
    let message = null;
    socket.on("message", (data) => (message = JSON.parse(data.toString())));
    socket.on("open", () => {
      const timer = setTimeout(() => {
        resolve("open");
        socket.close();
      }, 150);
      socket.on("close", (code) => {
        clearTimeout(timer);
        const told = message?.type === "ProxyError" && /The app refused this page's address/.test(message.message) && /troubleshooting/.test(message.message);
        resolve(code === 1008 && told ? "refused" : `closed ${code}`);
      });
    });
    socket.on("unexpected-response", (req, res) => {
      resolve(res.statusCode);
      req.destroy();
    });
  });
}

const settle = () => new Promise((r) => setTimeout(r, 100));

test("a request with no Origin, such as a test or a script, is allowed", async () => {
  await withApp(async (port, seen) => {
    assert.equal(await connect(port, undefined), "open");
    await settle();
    assert.equal(seen.calls, 1);
  });
});

test("the app's own page is allowed: its Origin matches the Host", async () => {
  await withApp(async (port, seen) => {
    assert.equal(await connect(port, `http://127.0.0.1:${port}`), "open");
    assert.equal(await connect(port, `http://localhost:${port}`, { Host: `localhost:${port}` }), "open");
    await settle();
    assert.equal(seen.calls, 2);
  });
});

test("a page from another site is told it is refused (ProxyError, close 1008), and Deepgram is never called", async () => {
  await withApp(async (port, seen) => {
    assert.equal(await connect(port, "https://evil.example"), "refused");
    assert.equal(await connect(port, "null"), "refused");
    await settle();
    assert.equal(seen.calls, 0);
  });
});

test("the right computer on the wrong port is another site, so it is refused too", async () => {
  await withApp(async (port, seen) => {
    assert.equal(await connect(port, `http://127.0.0.1:${port + 1}`), "refused");
    await settle();
    assert.equal(seen.calls, 0);
  });
});

test("DNS rebinding: another site's name as the Host is refused, even when Origin matches it", async () => {
  await withApp(async (port, seen) => {
    assert.equal(await connect(port, `http://attacker.example:${port}`, { Host: `attacker.example:${port}` }), 403);
    assert.equal(await connect(port, undefined, { Host: `attacker.example:${port}` }), 403);
    await settle();
    assert.equal(seen.calls, 0);
  });
});

const codespace = { CODESPACES: "true", CODESPACE_NAME: "fuzzy-train-x1", GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: "app.github.dev" };

test("in a Codespace, the Codespace's own page is allowed, whether the Host is passed through or rewritten", async () => {
  await withApp(async (port, seen) => {
    const page = `https://fuzzy-train-x1-${port}.app.github.dev`;
    assert.equal(await connect(port, page, { Host: `localhost:${port}` }), "open");
    assert.equal(await connect(port, page, { Host: `fuzzy-train-x1-${port}.app.github.dev` }), "open");
    assert.equal(await connect(port, `https://fuzzy-train-x1-${port + 1}.app.github.dev`, { Host: `localhost:${port}` }), "refused");
    assert.equal(await connect(port, `https://other-${port}.app.github.dev`, { Host: `localhost:${port}` }), "refused");
    await settle();
    assert.equal(seen.calls, 2);
  }, codespace);
});

test("outside a Codespace, a Codespace address is just another site", async () => {
  await withApp(async (port) => {
    assert.equal(await connect(port, `https://fuzzy-train-x1-${port}.app.github.dev`, { Host: `localhost:${port}` }), "refused");
  });
});

test("ALLOWED_ORIGINS and ALLOWED_HOSTS let in an address the rules do not know", async () => {
  await withApp(async (port) => {
    assert.equal(await connect(port, "https://my-tunnel.example", { Host: `localhost:${port}` }), "open");
    assert.equal(await connect(port, "https://other.example", { Host: `localhost:${port}` }), "refused");
    assert.equal(await connect(port, `http://lab-pc:${port}`, { Host: `lab-pc:${port}` }), "open");
  }, { ALLOWED_ORIGINS: "https://my-tunnel.example, https://another.example", ALLOWED_HOSTS: "lab-pc" });
});

test("the terminal gets one line per refused page per minute, not one per try", async () => {
  const lines = [];
  const original = console.warn;
  console.warn = (line) => lines.push(String(line));
  try {
    await withApp(async (port) => {
      for (let i = 0; i < 5; i++) assert.equal(await connect(port, "https://evil.example"), "refused");
      assert.equal(await connect(port, "https://other.example"), "refused");
    });
  } finally {
    console.warn = original;
  }
  const refusedLines = lines.filter((line) => line.startsWith("Refused a stream"));
  assert.equal(refusedLines.length, 2);
  assert.match(refusedLines[0], /https:\/\/evil\.example/);
  assert.match(refusedLines[1], /https:\/\/other\.example/);
});
