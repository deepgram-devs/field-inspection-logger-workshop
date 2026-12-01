// Saves finished inspections to disk: one JSON file and one CSV file per day, in the inspections/ folder.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

export const COLUMNS = ["id", "condition", "severity", "note", "saved_at"];

// A CSV cell is wrapped in quotes when it has a comma, a quote or a line break. A quote inside becomes two quotes.
// A spreadsheet runs a cell that starts with = + - or @ as a formula, so such a cell gets an apostrophe in front.
// The apostrophe tells the spreadsheet to show the text as it is. The JSON file keeps the words unchanged.
export function csvCell(value) {
  const text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) return `"'${text.replace(/"/g, '""')}"`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(records) {
  const rows = [COLUMNS, ...records.map((r) => COLUMNS.map((c) => r[c]))];
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

// 2026-12-10, in the computer's own time zone, so the file matches the day the inspector sees.
export function dayName(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Keeps only the four record fields, as text, and stamps the time. Anything else the page sent is dropped.
export function cleanRecord(record, now) {
  // Invisible format characters, such as a zero-width space, are dropped so they cannot hide a formula.
  const text = (v) => (typeof v === "string" ? v.replace(/\p{Cf}/gu, "").trim() : "");
  return { id: text(record?.id), condition: text(record?.condition), severity: text(record?.severity), note: text(record?.note), saved_at: now.toISOString() };
}

// Adds the records to today's files. Saving twice in one day adds to the same files.
export async function saveInspections(records, { dir, now = new Date() }) {
  await mkdir(dir, { recursive: true });
  const base = path.join(dir, dayName(now));
  let existing = [];
  try {
    existing = JSON.parse(await readFile(`${base}.json`, "utf8"));
  } catch (err) {
    if (err.code !== "ENOENT") throw new Error(`Could not read ${path.basename(dir)}/${path.basename(base)}.json (${err.code ?? err.message}).`);
  }
  const all = [...existing, ...records.map((r) => cleanRecord(r, now))];
  await writeFile(`${base}.json`, JSON.stringify(all, null, 2) + "\n");
  await writeFile(`${base}.csv`, toCsv(all));
  return { files: [`${base}.json`, `${base}.csv`], added: records.length, total: all.length };
}
