// src/access.js decides who may use the app. These tests check its rules and that every page and
// /api/health answer only requests made to this computer's own address.
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { allowedHost, allowedOrigin, allowListProblems, REFUSED_PAGE } from "../src/access.js";
import { createApp } from "../src/app.js";

const req = (headers, localPort = 3000) => ({ headers, socket: { localPort } });
const codespace = { CODESPACES: "true", CODESPACE_NAME: "fuzzy-train-x1", GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: "app.github.dev" };

test("the Host must be this computer, the Codespace, or a name in ALLOWED_HOSTS", () => {
  for (const host of ["localhost:3000", "LocalHost:3000", "127.0.0.1:5173", "[::1]:3000", "localhost", "localhost.:3000"]) {
    assert.equal(allowedHost(req({ host }), {}), true, host);
  }
  for (const host of [undefined, "", "attacker.example:3000", "attacker.example.:3000", "localhost..:3000", "localhost.attacker.example", "127.0.0.1.nip.io:3000", "fuzzy-train-x1-3000.app.github.dev"]) {
    assert.equal(allowedHost(req({ host }), {}), false, String(host));
  }
  assert.equal(allowedHost(req({ host: "fuzzy-train-x1-3000.app.github.dev" }), codespace), true);
  assert.equal(allowedHost(req({ host: "fuzzy-train-x1-3001.app.github.dev" }), codespace), false);
  assert.equal(allowedHost(req({ host: "lab-pc:3000" }), { ALLOWED_HOSTS: "lab-pc, other" }), true);
  assert.equal(allowedHost(req({ host: "lab-pc2:3000" }), { ALLOWED_HOSTS: "lab-pc, other" }), false);
  assert.equal(allowedHost(req({ host: "my_host:3000" }), { ALLOWED_HOSTS: "my_host" }), true);
  assert.equal(allowedHost(req({ host: "lab-pc:3000" }), { ALLOWED_HOSTS: "lab-pc." }), true);
  assert.equal(allowedHost(req({ host: "lab-pc:3000" }), { ALLOWED_HOSTS: "lab-pc:3000" }), true);
  assert.equal(allowedHost(req({ host: "lab-pc:3001" }), { ALLOWED_HOSTS: "lab-pc:3000" }), false);
});

test("the Origin must match the Host, or be this computer on the app's port, the Codespace, or in ALLOWED_ORIGINS", () => {
  assert.equal(allowedOrigin(req({ host: "localhost:3000" }), {}), true); // no Origin
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "http://localhost:3000" }), {}), true);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "http://127.0.0.1:3000" }), {}), true);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "http://localhost:8080" }), {}), false);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "http://localhost.:3000" }), {}), true);
  assert.equal(allowedOrigin(req({ host: "localhost.:3000", origin: "http://attacker.example.:3000" }), {}), false);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "null" }), {}), false);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "https://evil.example" }), {}), false);

  const page = "https://fuzzy-train-x1-3000.app.github.dev";
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: page }), codespace), true);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: page }), {}), false);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: page }, 3001), codespace), false);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: page.replace("https", "http") }), codespace), false);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: page }), { ...codespace, CODESPACES: "" }), false);

  const extra = { ALLOWED_ORIGINS: "https://my-tunnel.example/, https://another.example" };
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "https://my-tunnel.example" }), extra), true);
  assert.equal(allowedOrigin(req({ host: "localhost:3000", origin: "https://my-tunnel.example:8443" }), extra), false);
});

test("an ALLOWED_ORIGINS entry without https:// or http:// lets nothing in", () => {
  const env = { ALLOWED_ORIGINS: "localhost:3400" };
  for (const origin of ["chrome-extension://abcdef", "localhost:3400", "http://localhost:3400"]) {
    assert.equal(allowedOrigin(req({ host: "localhost:3000", origin }), env), false, origin);
  }
});

test("entries that can never work are reported, so server.js can warn about them", () => {
  assert.deepEqual(allowListProblems({}), []);
  assert.deepEqual(allowListProblems({ ALLOWED_ORIGINS: "https://ok.example, http://localhost:3400", ALLOWED_HOSTS: "lab-pc, lab-pc:3000, my_host, lab-pc., [::1]" }), []);
  const problems = allowListProblems({ ALLOWED_ORIGINS: "localhost:3400,,https://*.example.com", ALLOWED_HOSTS: "https://lab-pc, *" });
  assert.equal(problems.length, 5);
  assert.match(problems[0], /^ALLOWED_ORIGINS has "localhost:3400", which does nothing\. .*https:\/\//);
  assert.match(problems[1], /^ALLOWED_ORIGINS has an empty entry/);
  assert.match(problems[2], /A \* does not work here/);
  assert.match(problems[3], /^ALLOWED_HOSTS has "https:\/\/lab-pc", which does nothing\./);
  assert.match(problems[4], /^ALLOWED_HOSTS has "\*"/);
});

test("the refusal message tells the attendee where the fix is", () => {
  assert.match(REFUSED_PAGE, /^The app refused this page's address\. This can happen in a Codespace or behind a tunnel\./);
  assert.match(REFUSED_PAGE, /"The app refuses your own page" in docs\/troubleshooting\.md/);
});

// Sends a GET with any Host header and returns the status. fetch cannot change the Host header.
function get(port, pathname, host) {
  return new Promise((resolve, reject) => {
    const r = http.get({ host: "127.0.0.1", port, path: pathname, headers: { Host: host } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    r.on("error", reject);
  });
}

async function withApp(env, run) {
  const app = createApp({ env, fetchImpl: async () => ({ status: 200 }) });
  await new Promise((r) => app.listen(0, "127.0.0.1", r));
  try {
    await run(app.address().port);
  } finally {
    app.close();
  }
}

test("pages and /api/health answer 403 to another site's name in the Host header", async () => {
  await withApp({ DEEPGRAM_API_KEY: "k" }, async (port) => {
    assert.equal(await get(port, "/", `localhost:${port}`), 200);
    assert.equal(await get(port, "/api/health", `127.0.0.1:${port}`), 200);
    assert.equal(await get(port, "/", `attacker.example:${port}`), 403);
    assert.equal(await get(port, "/api/health", `attacker.example:${port}`), 403);
    assert.equal(await get(port, "/app.js", "lab-pc"), 403);
  });
  await withApp({ DEEPGRAM_API_KEY: "k", ALLOWED_HOSTS: "lab-pc" }, async (port) => {
    assert.equal(await get(port, "/", `lab-pc:${port}`), 200);
  });
});
