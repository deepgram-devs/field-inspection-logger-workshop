import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyTranscript, applyNova } from "../public/transcript.js";

const result = (text, is_final) => ({ type: "Results", is_final, channel: { alternatives: [{ transcript: text }] } });

test("interim words replace each other, final words stack up", () => {
  let t = emptyTranscript();
  t = applyNova(t, result("pump", false));
  t = applyNova(t, result("pump one oh one", false));
  assert.deepEqual(t, { finals: [], interim: "pump one oh one" });
  t = applyNova(t, result("Pump 101 is leaking.", true));
  assert.deepEqual(t, { finals: ["Pump 101 is leaking."], interim: "" });
  t = applyNova(t, result("Severity high.", true));
  assert.deepEqual(t.finals, ["Pump 101 is leaking.", "Severity high."]);
});

test("empty finals and other message types are ignored", () => {
  let t = { finals: ["hello"], interim: "wor" };
  assert.deepEqual(applyNova(t, result("", true)), { finals: ["hello"], interim: "" });
  assert.equal(applyNova(t, { type: "Metadata" }), t);
});
