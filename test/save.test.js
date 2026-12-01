import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { csvCell, toCsv, dayName, saveInspections } from "../src/save.js";
import { createApp } from "../src/app.js";

const when = new Date(2026, 11, 10, 14, 30, 5); // 10 December 2026, local time

test("a plain cell is left alone, and a risky one is quoted", () => {
  assert.equal(csvCell("corroded"), "corroded");
  assert.equal(csvCell("seal weeping, at the flange"), '"seal weeping, at the flange"');
  assert.equal(csvCell('said "stop" twice'), '"said ""stop"" twice"');
  assert.equal(csvCell("line one\nline two"), '"line one\nline two"');
  assert.equal(csvCell("has\r\nwindows break"), '"has\r\nwindows break"');
  assert.equal(csvCell(undefined), "");
});

test("the CSV has a header row and one row per record", () => {
  const csv = toCsv([
    { id: "P-101", condition: "corroded", severity: "high", note: 'seal, "weeping"\nat the flange', saved_at: "t1" },
    { id: "HX-204", condition: "fouled", severity: "low", note: "", saved_at: "t2" },
  ]);
  assert.equal(csv, 'id,condition,severity,note,saved_at\r\nP-101,corroded,high,"seal, ""weeping""\nat the flange",t1\r\nHX-204,fouled,low,,t2\r\n');
});

test("the day name uses the local date", () => {
  assert.equal(dayName(when), "2026-12-10");
  assert.equal(dayName(new Date(2026, 0, 5)), "2026-01-05");
});

test("saving writes a JSON file and a CSV file, and a second save adds to them", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inspections-"));
  const first = await saveInspections([{ id: "P-101", condition: "corroded", severity: "high", note: "a, b", extra: "dropped" }], { dir, now: when });
  assert.deepEqual(first.files.map((f) => path.basename(f)), ["2026-12-10.json", "2026-12-10.csv"]);
  assert.equal(first.total, 1);

  const second = await saveInspections([{ id: "K-301", condition: "worn", severity: "low", note: "" }], { dir, now: when });
  assert.equal(second.added, 1);
  assert.equal(second.total, 2);

  const json = JSON.parse(await readFile(path.join(dir, "2026-12-10.json"), "utf8"));
  assert.deepEqual(json.map((r) => r.id), ["P-101", "K-301"]);
  assert.deepEqual(Object.keys(json[0]), ["id", "condition", "severity", "note", "saved_at"]);
  assert.equal(json[0].saved_at, when.toISOString());
  const csv = await readFile(path.join(dir, "2026-12-10.csv"), "utf8");
  assert.equal(csv.split("\r\n").length, 4); // header, two rows, and the empty piece after the last line break
  assert.match(csv, /P-101,corroded,high,"a, b",/);
  assert.deepEqual((await readdir(dir)).sort(), ["2026-12-10.csv", "2026-12-10.json"]);
});

async function withApp(run) {
  const dir = await mkdtemp(path.join(tmpdir(), "inspections-"));
  const app = createApp({ env: {}, inspectionsDir: dir, now: () => when });
  await new Promise((r) => app.listen(0, r));
  try {
    await run(`http://localhost:${app.address().port}`, dir);
  } finally {
    app.close();
  }
}
const post = (base, body) => fetch(`${base}/api/save`, { method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });

test("POST /api/save writes the files and says where they went", async () => {
  await withApp(async (base, dir) => {
    const res = await post(base, { records: [{ id: "P-101", condition: "corroded", severity: "high", note: "seal weeping" }] });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.added, 1);
    assert.deepEqual(body.files.map((f) => path.basename(f)), ["2026-12-10.json", "2026-12-10.csv"]);
    assert.match(await readFile(path.join(dir, "2026-12-10.csv"), "utf8"), /P-101,corroded,high,seal weeping/);
  });
});

test("POST /api/save refuses an empty list, bad JSON, and the wrong method", async () => {
  await withApp(async (base, dir) => {
    assert.equal((await post(base, { records: [] })).status, 400);
    assert.equal((await post(base, { nothing: true })).status, 400);
    assert.equal((await post(base, "{not json")).status, 400);
    assert.equal((await fetch(`${base}/api/save`)).status, 405);
    assert.deepEqual(await readdir(dir).catch(() => []), []);
  });
});

test("POST /api/save refuses a huge body", async () => {
  await withApp(async (base) => {
    const res = await post(base, { records: [{ id: "x", note: "n".repeat(2 * 1024 * 1024) }] });
    assert.equal(res.status, 413);
  });
});
