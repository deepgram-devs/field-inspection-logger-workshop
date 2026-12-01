// The web server. Step 1 only needs two things: serve the page, and say whether the API key works.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { allowedHost, allowedOrigin, REFUSED_PAGE } from "./access.js";
import { attachProxy } from "./proxy.js";
import { saveInspections } from "./save.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(here, "..", "public");
// The page also scores the sample clip with src/score.js, which has no browser or server code in it, so the server hands out that one file.
const root = path.join(here, "..");
const MAX_BODY = 1024 * 1024; // 1 MB is far more than a day of inspections

// Reads a request body as JSON. Rejects with a status code the caller can send back.
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const parts = [];
    req.on("data", (part) => {
      size += part.length;
      if (size <= MAX_BODY) parts.push(part);
      else if (size - part.length <= MAX_BODY) reject(Object.assign(new Error("That is too much data to save at once."), { status: 413 })); // the rest is read and thrown away
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(parts).toString() || "null"));
      } catch {
        reject(Object.assign(new Error("The request was not valid JSON."), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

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

export function createApp({ env = process.env, fetchImpl = fetch, inspectionsDir = path.join(root, "inspections"), now = () => new Date() } = {}) {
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

    // The Save button posts the finished records here. They are written to inspections/<date>.json and .csv.
    if (url.pathname === "/api/save") {
      const reply = (status, body) => {
        res.writeHead(status, { "Content-Type": "application/json" });
        res.end(JSON.stringify(body));
      };
      if (req.method !== "POST") return reply(405, { ok: false, error: "Use POST." });
      // Another site's page could post here too. Only the app's own page may save, and only as JSON,
      // which a browser will not send to another site without asking this server first.
      if (!allowedOrigin(req, env)) return reply(403, { ok: false, error: REFUSED_PAGE });
      if (!/^application\/json\s*(;|$)/i.test(req.headers["content-type"] ?? "")) return reply(415, { ok: false, error: "Send the records as JSON." });
      try {
        const body = await readJson(req);
        if (!Array.isArray(body?.records) || body.records.length === 0) return reply(400, { ok: false, error: "There are no records to save." });
        const saved = await saveInspections(body.records, { dir: inspectionsDir, now: now() });
        const shown = saved.files.map((file) => path.relative(root, file).split(path.sep).join("/"));
        return reply(200, { ok: true, files: shown, added: saved.added, total: saved.total });
      } catch (err) {
        return reply(err.status ?? 500, { ok: false, error: err.message });
      }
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
