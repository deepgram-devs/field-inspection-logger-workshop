import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseKeyterms } from "../public/keyterms.js";
import { extractRecord, buildTagVocabulary, spokenDigits, isComplete } from "../public/extract.js";

const keyterms = parseKeyterms(readFileSync(new URL("../public/keyterms.txt", import.meta.url), "utf8"));
const vocab = buildTagVocabulary(keyterms);
const extract = (text) => extractRecord(text, vocab);

test("the vocabulary is learned from the keyterm list", () => {
  assert.ok(vocab.prefixes.has("P") && vocab.prefixes.has("HX") && vocab.prefixes.has("PSV"));
  assert.equal(vocab.words.get("heat exchanger"), "HX");
  assert.equal(vocab.words.get("relief valve"), "PSV");
});

test("spoken digits become numbers, single words are left alone", () => {
  assert.equal(spokenDigits("P one oh one"), "P 101");
  assert.equal(spokenDigits("tank four five"), "tank 45");
  assert.equal(spokenDigits("only one thing"), "only one thing");
  assert.equal(spokenDigits("oh oh"), "oh oh");
});

test("the scripted phrase fills every field", () => {
  const r = extract("Pump P-101. Condition corroded. Severity high. Note seal weeping at the flange.");
  assert.deepEqual(r, { id: "P-101", condition: "corroded", severity: "high", note: "seal weeping at the flange." });
  assert.equal(isComplete(r), true);
});

test("smart formatting variations still work", () => {
  assert.equal(extract("Pump P 101, condition: leaking, severity: medium.").id, "P-101");
  assert.equal(extract("heat exchanger HX 204 condition cracked severity critical").id, "HX-204");
  assert.equal(extract("Relief valve PSV-12B. Condition normal. Severity low.").id, "PSV-12B");
});

test("a name and number is enough, and spoken digits work", () => {
  assert.equal(extract("Pump one oh one is leaking, high severity").id, "P-101");
  assert.equal(extract("compressor three oh one, vibrating, severity medium").id, "K-301");
  assert.equal(extract("heat exchanger 204 is fouled").id, "HX-204");
});

test("condition and severity are not read from the note", () => {
  const r = extract("Tank TK-45. Condition normal. Severity low. Note last time it was corroded and high risk.");
  assert.equal(r.condition, "normal");
  assert.equal(r.severity, "low");
  assert.equal(r.note, "last time it was corroded and high risk.");
});

test("free speech without the script still gets the main parts", () => {
  const r = extract("Boiler B-7 looks overheating, major problem");
  assert.equal(r.id, "B-7");
  assert.equal(r.condition, "overheating");
  assert.equal(r.severity, "high");
});

test("numbers in the note do not become equipment IDs", () => {
  const r = extract("Pump P-102. Condition worn. Severity low. Note pressure at 80 psi, checked at 10.");
  assert.equal(r.id, "P-102");
});

test("missing pieces stay empty", () => {
  const r = extract("Pump P-101");
  assert.deepEqual(r, { id: "P-101", condition: "", severity: "", note: "Pump P-101" });
  assert.equal(isComplete(r), false);
  assert.equal(extract("").id, "");
});

test("an unknown tag is not guessed", () => {
  assert.equal(extract("Valve ZZ-9 is leaking").id, "");
});

test("tags as speech to text really writes them", () => {
  assert.equal(extract("Boiler B-seven. Condition overheating. Severity critical.").id, "B-7");
  assert.equal(extract("Boiler B seven, condition overheating").id, "B-7");
  assert.equal(extract("Cooling tower CT-two. Condition loose.").id, "CT-2");
  assert.equal(extract("Heat exchanger h x two zero four, condition fouled.").id, "HX-204");
  assert.equal(extract("Tank t k four five, condition corroded.").id, "TK-45");
  assert.equal(extract("Relief valve PSV one two b condition cracked.").id, "PSV-12B");
  assert.equal(extract("Compressor K-three zero one, condition vibrating.").id, "K-301");
});

test("a lone letter after a number is only part of the tag when the list says so", () => {
  assert.equal(extract("Pump 101 a leak near the seal").id, "P-101");
});
