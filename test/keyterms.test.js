import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseKeyterms, checkKeyterms, estimateTokens } from "../public/keyterms.js";
import { buildUrl } from "../src/deepgram.js";

test("parseKeyterms drops comments, blanks and repeats", () => {
  const terms = parseKeyterms("# note\nPump P-101\n\n  Pump P-101  \npump p-101\nHX-204\n");
  assert.deepEqual(terms, ["Pump P-101", "HX-204"]);
});

test("the shipped list fits inside Deepgram's limits", () => {
  const terms = parseKeyterms(readFileSync(new URL("../public/keyterms.txt", import.meta.url), "utf8"));
  assert.ok(terms.length > 5);
  assert.equal(checkKeyterms(terms).ok, true);
});

test("too many terms or too many tokens is caught before connecting", () => {
  const many = Array.from({ length: 101 }, (_, i) => `T${i}`);
  assert.equal(checkKeyterms(many).ok, false);
  const long = Array.from({ length: 60 }, (_, i) => `a very long equipment description number ${i}`);
  assert.ok(estimateTokens(long) > 500);
  assert.match(checkKeyterms(long).message, /tokens/);
});

test("each keyterm becomes its own keyterm= setting, spaces included", () => {
  const url = new URL(buildUrl({ engine: "nova3", keyterms: ["Pump P-101", "HX-204"] }));
  assert.deepEqual(url.searchParams.getAll("keyterm"), ["Pump P-101", "HX-204"]);
  assert.match(url.search, /keyterm=Pump\+P-101&keyterm=HX-204/);
});

test("no keyterms means no keyterm setting", () => {
  assert.equal(new URL(buildUrl({ engine: "nova3" })).searchParams.has("keyterm"), false);
});
