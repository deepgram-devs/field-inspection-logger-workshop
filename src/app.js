// The web server. Step 1 only needs two things: serve the page, and say whether the API key works.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { allowedHost } from "./access.js";
import { attachProxy } from "./proxy.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(here, "..", "public");
// The page also scores the sample clip with src/score.js, which has no browser or server code in it, so the server hands out that one file.
const scoreFile = path.join(here, "score.js");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".wav": "audio/wav",
};

// Ask Deepgram whether the key is accepted. A 401 means the key is wrong.
// Anything else (200, or 403 for a key with narrow scope) means Deepgram knows the key.
export async function checkKey(apiKey, fetchImpl = fetch) {
  if (!apiKey) return { ready: false, reason: "No key found. Put DEEPGRAM_API_KEY in the .env file." };
  try {
    const res = await fetchImpl("https://api.deepgram.com/v1/projects", {
      headers: { Authorization: `Token ${apiKey}` },
    });
    if (res.status === 401) return { ready: false, reason: "Deepgram rejected the key. Check for a typo or an extra space." };
    return { ready: true };
  } catch {
    return { ready: false, reason: "Could not reach api.deepgram.com. Check the network." };
  }
}

// Runs one request. If anything in it goes wrong, that request gets an error page and the app keeps running.
function safely(handler) {
  return (req, res) => {
    handler(req, res).catch((err) => {
      console.error(`A request for ${String(req.url).slice(0, 100)} failed, and the app kept running: ${err.message}`);
      if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Something went wrong with that request. The app is still running.");
    });
  };
}

export function createApp({ env = process.env, fetchImpl = fetch } = {}) {
  const server = http.createServer(safely(async (req, res) => {
    // A request target must be a path such as /app.js. Anything else, such as // or http://x, gets a 400.
    let url;
    try {
      if (!req.url.startsWith("/") || req.url.startsWith("//")) throw new Error("not a path");
      url = new URL(req.url, "http://localhost");
    } catch {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("That address cannot be read.");
      return;
    }

    // Answer only requests made to this computer's own address. src/access.js explains why.
    if (!allowedHost(req, env)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("This address is not allowed. Open the app at http://localhost:3000, or see docs/troubleshooting.md.");
      return;
    }

    if (url.pathname === "/api/health") {
      const result = await checkKey(env.DEEPGRAM_API_KEY, fetchImpl);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result));
      return;
    }

    if (url.pathname === "/src/score.js") {
      res.writeHead(200, { "Content-Type": TYPES[".js"] });
      res.end(await readFile(scoreFile));
      return;
    }

    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const full = path.join(publicDir, file);
    if (!full.startsWith(publicDir)) {
      res.writeHead(403).end("No");
      return;
    }
    try {
      const body = await readFile(full);
      res.writeHead(200, { "Content-Type": TYPES[path.extname(full)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  }));
  attachProxy(server, { env });
  return server;
}
