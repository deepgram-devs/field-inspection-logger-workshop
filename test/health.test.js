import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp, checkKey } from "../src/app.js";

const fakeFetch = (status) => async () => ({ status });

test("no key means not ready", async () => {
  const r = await checkKey("", fakeFetch(200));
  assert.equal(r.ready, false);
  assert.match(r.reason, /\.env/);
});

test("401 from Deepgram means the key is wrong", async () => {
  const r = await checkKey("bad", fakeFetch(401));
  assert.equal(r.ready, false);
  assert.match(r.reason, /rejected/);
});

test("200 and 403 both count as a key Deepgram knows", async () => {
  assert.equal((await checkKey("k", fakeFetch(200))).ready, true);
  assert.equal((await checkKey("k", fakeFetch(403))).ready, true);
});

test("network failure gives a readable reason", async () => {
  const r = await checkKey("k", async () => { throw new Error("down"); });
  assert.equal(r.ready, false);
  assert.match(r.reason, /network/);
});

test("server serves the page and the health route", async () => {
  const server = createApp({ env: { DEEPGRAM_API_KEY: "k" }, fetchImpl: fakeFetch(200) });
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const page = await fetch(base + "/");
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Field inspection logger/);
  const health = await (await fetch(base + "/api/health")).json();
  assert.deepEqual(health, { ready: true });
  const missing = await fetch(base + "/nope.js");
  assert.equal(missing.status, 404);
  server.close();
});
