// Saving is for the app's own page only, and the CSV file must be safe to open in a spreadsheet.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import http from "node:http";
import { csvCell, saveInspections } from "../src/save.js";
import { createApp } from "../src/app.js";

const when = new Date(2026, 11, 10, 14, 30, 5); // 10 December 2026, local time

test("a cell that a spreadsheet would run as a formula gets an apostrophe in front, inside quotes", () => {
  assert.equal(csvCell("=1+1"), `"'=1+1"`);
  assert.equal(csvCell("+1"), `"'+1"`);
  assert.equal(csvCell("-2"), `"'-2"`);
  assert.equal(csvCell("@SUM(1)"), `"'@SUM(1)"`);
  assert.equal(csvCell("\tx"), `"'\tx"`);
  assert.equal(csvCell("\rx"), `"'\rx"`);
  assert.equal(csvCell('=HYPERLINK("http://evil.example","click")'), `"'=HYPERLINK(""http://evil.example"",""click"")"`);
  assert.equal(csvCell("a=b"), "a=b"); // only the first character matters
  assert.equal(csvCell("P-101"), "P-101");
});

test("the JSON file keeps the words as they were, and only the CSV file has the apostrophe", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inspections-"));
  await saveInspections([{ id: "=SUM(1)", condition: "+1", severity: "-2", note: "@home" }], { dir, now: when });
  const json = JSON.parse(await readFile(path.join(dir, "2026-12-10.json"), "utf8"));
  assert.deepEqual([json[0].id, json[0].condition, json[0].severity, json[0].note], ["=SUM(1)", "+1", "-2", "@home"]);
  const csv = await readFile(path.join(dir, "2026-12-10.csv"), "utf8");
  assert.match(csv.split("\r\n")[1], /^"'=SUM\(1\)","'\+1","'-2","'@home",/);
});

async function withApp(run, env = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), "inspections-"));
  const app = createApp({ env, inspectionsDir: dir, now: () => when });
  await new Promise((r) => app.listen(0, "127.0.0.1", r));
  try {
    await run(`http://127.0.0.1:${app.address().port}`, dir);
  } finally {
    app.close();
  }
}
const body = JSON.stringify({ records: [{ id: "P-101", condition: "corroded", severity: "high", note: "seal weeping" }] });
const post = (base, headers) => fetch(`${base}/api/save`, { method: "POST", headers, body });

test("POST /api/save accepts only JSON, and says so with 415", async () => {
  await withApp(async (base, dir) => {
    assert.equal((await post(base, { "Content-Type": "text/plain" })).status, 415);
    assert.equal((await post(base, { "Content-Type": "application/x-www-form-urlencoded" })).status, 415);
    assert.equal((await post(base, { "Content-Type": "application/jsonp" })).status, 415);
    assert.deepEqual(await readdir(dir).catch(() => []), []);
    assert.equal((await post(base, { "Content-Type": "application/json; charset=utf-8" })).status, 200);
  });
});

test("POST /api/save refuses a page from another site with 403, and allows the app's own page", async () => {
  await withApp(async (base, dir) => {
    const json = { "Content-Type": "application/json" };
    const refused = await post(base, { ...json, Origin: "https://evil.example" });
    assert.equal(refused.status, 403);
    assert.match((await refused.json()).error, /^The app refused this page's address\. .*docs\/troubleshooting\.md/);
    assert.equal((await post(base, { ...json, Origin: "null" })).status, 403);
    assert.equal((await post(base, { ...json, Origin: base.replace(/\d+$/, (p) => String(Number(p) + 1)) })).status, 403);
    assert.deepEqual(await readdir(dir).catch(() => []), []);
    assert.equal((await post(base, { ...json, Origin: base })).status, 200);
  });
});

// Posts with any Host header, which fetch cannot change. Resolves with the status.
function rawPost(base, headers) {
  const { port } = new URL(base);
  return new Promise((resolve, reject) => {
    const r = http.request({ host: "127.0.0.1", port, path: "/api/save", method: "POST", headers: { "Content-Type": "application/json", ...headers } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    r.on("error", reject);
    r.end(body);
  });
}

test("POST /api/save refuses another site's name as the Host (DNS rebinding) with 403", async () => {
  await withApp(async (base, dir) => {
    const { port } = new URL(base);
    assert.equal(await rawPost(base, { Host: `attacker.example:${port}`, Origin: `http://attacker.example:${port}` }), 403);
    assert.deepEqual(await readdir(dir).catch(() => []), []);
  });
});

test("in a Codespace, the Codespace's own page may save even when the Host is rewritten to localhost", async () => {
  const env = { CODESPACES: "true", CODESPACE_NAME: "fuzzy-train-x1", GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: "app.github.dev" };
  await withApp(async (base) => {
    const { port } = new URL(base);
    assert.equal(await rawPost(base, { Host: `localhost:${port}`, Origin: `https://fuzzy-train-x1-${port}.app.github.dev` }), 200);
    assert.equal(await rawPost(base, { Host: `localhost:${port}`, Origin: `https://someone-else-${port}.app.github.dev` }), 403);
  }, env);
});
