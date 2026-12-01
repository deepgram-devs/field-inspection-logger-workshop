import { test } from "node:test";
import assert from "node:assert/strict";
import { groupFinals, finalPiece, noteOverlap, matchRecords, scoreRecords, summarize } from "../src/score.js";

const expected = [
  { id: "P-101", condition: "corroded", severity: "high", note: "seal weeping at the flange" },
  { id: "HX-204", condition: "fouled", severity: "low", note: "tube side pressure drop" },
  { id: "K-301", condition: "vibrating", severity: "medium", note: "vibration above alarm limit" },
];

test("note overlap is the share of expected words that were heard, case and punctuation aside", () => {
  assert.equal(noteOverlap("Seal weeping at the flange.", "seal weeping at the flange"), 1);
  assert.equal(noteOverlap("pressure drop", "tube side pressure drop"), 0.5); // 2 of 4 words
  assert.equal(noteOverlap("", "tube side"), 0);
});

test("a hand-checked score: 2 of 3 tags, 6 of 12 fields", () => {
  const heard = [
    { id: "P-101", condition: "corroded", severity: "high", note: "Seal weeping at the flange." }, // 4 right
    { id: "HX-204", condition: "leaking", severity: "low", note: "pressure drop" }, // id and severity right, condition wrong, note 2/4 words is under 80%
    // nothing heard for K-301
  ];
  const score = scoreRecords(heard, expected);
  assert.deepEqual(score.tags, { found: 2, expected: 3 });
  assert.deepEqual(score.fields.id, { right: 2, total: 3 });
  assert.deepEqual(score.fields.condition, { right: 1, total: 3 });
  assert.deepEqual(score.fields.severity, { right: 2, total: 3 });
  assert.deepEqual(score.fields.note, { right: 1, total: 3 });
  assert.deepEqual(score.overall, { right: 6, total: 12 });
  assert.deepEqual(summarize(score), {
    tags: "2 of 3",
    fieldAccuracy: "50%",
    byField: { id: "67%", condition: "33%", severity: "67%", note: "33%" },
  });
});

test("a note with at least 80% of its words counts as right", () => {
  const want = [{ id: "P-1", condition: "worn", severity: "low", note: "one two three four five" }];
  const four = scoreRecords([{ id: "P-1", condition: "worn", severity: "low", note: "one two three four" }], want); // 4 of 5 = 80%
  const three = scoreRecords([{ id: "P-1", condition: "worn", severity: "low", note: "one two three" }], want); // 3 of 5 = 60%
  assert.equal(four.fields.note.right, 1);
  assert.equal(three.fields.note.right, 0);
});

test("records are matched by ID first, so a missing record does not shift the others", () => {
  const heard = [
    { id: "K-301", condition: "vibrating", severity: "medium", note: "vibration above alarm limit" },
    { id: "P-101", condition: "corroded", severity: "high", note: "seal weeping at the flange" },
  ];
  const matches = matchRecords(heard, expected);
  assert.equal(matches[0].id, "P-101");
  assert.equal(matches[1], null);
  assert.equal(matches[2].id, "K-301");
  assert.deepEqual(scoreRecords(heard, expected).tags, { found: 2, expected: 3 });
});

test("a record Flux split in two is scored as one, with the other half lost", () => {
  const heard = [
    { id: "P-101", condition: "", severity: "", note: "" },
    { id: "", condition: "corroded", severity: "high", note: "seal weeping at the flange" },
  ];
  const score = scoreRecords(heard, expected.slice(0, 1));
  assert.deepEqual(score.tags, { found: 1, expected: 1 });
  assert.deepEqual(score.overall, { right: 1, total: 4 }); // only the ID
});

test("an empty run scores zero without dividing by zero", () => {
  const score = scoreRecords([], expected);
  assert.deepEqual(score.tags, { found: 0, expected: 3 });
  assert.equal(summarize(score).fieldAccuracy, "0%");
});

test("Nova-3 pieces are grouped into records by the silence between words", () => {
  const pieces = [
    { text: "Pump P-101.", start: 0, end: 2 },
    { text: "Condition corroded.", start: 2.5, end: 4 }, // 0.5 s gap: same record
    { text: "Severity high.", start: 5.2, end: 6 }, // 1.2 s gap, a pause inside a record: same record
    { text: "", start: 6, end: 6 },
    { text: "Heat exchanger HX-204.", start: 8.5, end: 10 }, // 2.5 s gap: a new record
  ];
  assert.deepEqual(groupFinals(pieces), ["Pump P-101. Condition corroded. Severity high.", "Heat exchanger HX-204."]);
});

test("finalPiece reads the word times from a Nova-3 final result", () => {
  const message = {
    type: "Results",
    is_final: true,
    start: 0,
    duration: 9,
    channel: { alternatives: [{ transcript: "Pump 102.", words: [{ word: "pump", start: 0.4, end: 0.8 }, { word: "102", start: 0.9, end: 1.6 }] }] },
  };
  assert.deepEqual(finalPiece(message), { text: "Pump 102.", start: 0.4, end: 1.6 });
  assert.equal(finalPiece({ ...message, is_final: false }), null);
  assert.equal(finalPiece({ type: "Metadata" }), null);
});
