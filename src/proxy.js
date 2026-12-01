// The browser never sees your API key. It talks to this server, and this server talks to Deepgram.
//
//   browser mic  --audio-->  /stream (here)  --audio-->  Deepgram
//   browser page <--words--  /stream (here)  <--words--  Deepgram
import { WebSocketServer, WebSocket } from "ws";
import { buildUrl, DEFAULT_BASE } from "./deepgram.js";
import { allowedHost, allowedOrigin, REFUSED_PAGE } from "./access.js";

const KEEPALIVE_MS = 4000;

// Limits, so one page or program cannot use up your Deepgram account or this computer's memory.
const MAX_MESSAGE = 64 * 1024; // the page sends 2,560 bytes at a time
const MAX_WAITING = 1024 * 1024; // audio held while Deepgram is still connecting
const MAX_KEYTERMS = 100; // the same limit the page checks
const MAX_STREAMS = 10; // streams open at the same time

export function attachProxy(server, { env = process.env } = {}) {
  const refused = new WeakSet(); // requests from a page whose address the app does not allow
  // One line per page address per minute, so a page that keeps trying cannot flood the terminal.
  const lastWarned = new Map();
  const warn = (req) => {
    const key = `${req.headers.origin ?? "(no Origin)"} at ${req.headers.host ?? "(no Host)"}`;
    const now = Date.now();
    const seen = lastWarned.get(key);
    if (seen && now - seen.at < 60_000) return void seen.hidden++;
    if (lastWarned.size > 1000) lastWarned.clear();
    lastWarned.set(key, { at: now, hidden: 0 });
    const more = seen?.hidden ? ` (${seen.hidden} more from this page in the last minute were not shown.)` : "";
    console.warn(`Refused a stream for the page at ${req.headers.origin ?? "(no Origin)"}, address ${req.headers.host ?? "(no Host)"}. If that is your own page, see "The app refuses your own page" in docs/troubleshooting.md.${more}`);
  };
  // Only streams that really run count toward the limit. A refused page's socket does not.
  const running = () => [...wss.clients].filter((client) => !client.refused).length;
  const wss = new WebSocketServer({
    server,
    path: "/stream",
    maxPayload: MAX_MESSAGE,
    // Runs before the stream opens, so a refused request never reaches Deepgram.
    // Any web page you visit could try to open this stream and use your key. src/access.js says who may.
    verifyClient: ({ req }, done) => {
      if (!allowedHost(req, env)) {
        warn(req);
        return done(false, 403, "This address is not allowed.");
      }
      // A browser cannot read why a connection failed, so a page with the wrong address is let in,
      // told why in a ProxyError, and closed right away. Deepgram is never called for it.
      if (!allowedOrigin(req, env)) {
        warn(req);
        refused.add(req);
        return done(true);
      }
      if (running() >= MAX_STREAMS) return done(false, 429, "Too many streams are open.");
      done(true);
    },
  });
  const base = env.DEEPGRAM_WS_BASE ?? DEFAULT_BASE;

  wss.on("connection", (browser, req) => {
    if (refused.has(req)) {
      browser.refused = true;
      browser.on("error", () => {}); // whatever this page sends next does not matter
      browser.send(JSON.stringify({ type: "ProxyError", message: REFUSED_PAGE }));
      browser.close(1008, "This page's address is not allowed."); // 1008 means "refused by policy"
      setTimeout(() => browser.terminate(), 1000).unref(); // do not wait long for the page to answer
      return;
    }
    const query = new URL(req.url, "http://localhost").searchParams;
    const engine = query.get("engine") ?? "nova3";
    const keyterms = query.getAll("keyterm").slice(0, MAX_KEYTERMS);

    let upstream;
    try {
      upstream = new WebSocket(buildUrl({ engine, base, keyterms }), {
        headers: { Authorization: `Token ${env.DEEPGRAM_API_KEY}` },
        handshakeTimeout: 10000, // give up on a Deepgram that does not answer
      });
    } catch (err) {
      // Do not repeat the engine name from the address back to the page.
      const message = /^Unknown engine/.test(err.message) ? "Unknown engine." : err.message;
      browser.send(JSON.stringify({ type: "ProxyError", message }));
      browser.close();
      return;
    }

    // Audio can arrive before Deepgram has finished connecting. Hold it until it has.
    const waiting = [];
    let waitingBytes = 0;
    upstream.on("open", () => {
      for (const [data, isBinary] of waiting) upstream.send(data, { binary: isBinary });
      waiting.length = 0;
      waitingBytes = 0;
    });
    const keepAlive = setInterval(() => {
      if (upstream.readyState === WebSocket.OPEN) upstream.send(JSON.stringify({ type: "KeepAlive" }));
    }, KEEPALIVE_MS);
    keepAlive.unref();

    browser.on("message", (data, isBinary) => {
      if (upstream.readyState === WebSocket.OPEN) upstream.send(data, { binary: isBinary });
      else if (upstream.readyState === WebSocket.CONNECTING) {
        waitingBytes += data.length;
        if (waitingBytes > MAX_WAITING) {
          browser.send(JSON.stringify({ type: "ProxyError", message: "Deepgram took too long to connect. Stop, then start again." }));
          return shutdown();
        }
        waiting.push([data, isBinary]);
      }
    });
    upstream.on("message", (data, isBinary) => {
      if (browser.readyState === WebSocket.OPEN) browser.send(data, { binary: isBinary });
    });

    const shutdown = () => {
      clearInterval(keepAlive);
      if (browser.readyState <= WebSocket.OPEN) browser.close();
      if (upstream.readyState <= WebSocket.OPEN) upstream.close();
    };
    browser.on("close", shutdown);
    browser.on("error", shutdown); // for example, a message over the size limit
    upstream.on("close", shutdown);
    upstream.on("error", (err) => {
      if (browser.readyState === WebSocket.OPEN) {
        browser.send(JSON.stringify({ type: "ProxyError", message: `Deepgram connection failed: ${err.message}` }));
      }
      shutdown();
    });
  });

  return wss;
}
