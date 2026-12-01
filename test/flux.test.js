import { test } from "node:test";
import assert from "node:assert/strict";
import { buildUrl, FLUX_SETTINGS } from "../src/deepgram.js";
import { applyFlux } from "../public/transcript.js";

test("flux address uses /v2/listen, a flux model and no v1-only settings", () => {
  const url = new URL(buildUrl({ engine: "flux", keyterms: ["Pump P-101", "HX-204"] }));
  assert.equal(url.pathname, "/v2/listen");
  assert.equal(url.searchParams.get("model"), "flux-general-en");
  assert.equal(url.searchParams.get("encoding"), "linear16");
  assert.equal(url.searchParams.get("sample_rate"), "16000");
  assert.equal(url.searchParams.get("eot_threshold"), FLUX_SETTINGS.eot_threshold);
  assert.equal(url.searchParams.get("eot_timeout_ms"), FLUX_SETTINGS.eot_timeout_ms);
  assert.deepEqual(url.searchParams.getAll("keyterm"), ["Pump P-101", "HX-204"]);
  for (const banned of ["language", "smart_format", "interim_results"]) assert.equal(url.searchParams.has(banned), false);
});

test("the shipped end-of-turn settings are inside Deepgram's allowed ranges", () => {
  const t = Number(FLUX_SETTINGS.eot_threshold);
  const ms = Number(FLUX_SETTINGS.eot_timeout_ms);
  assert.ok(t >= 0.5 && t <= 1.0);
  assert.ok(ms >= 500 && ms <= 60000);
});

test("a turn builds up and ends once", () => {
  let state = { transcript: "" };
  const events = [
    { event: "StartOfTurn", turn_index: 0, transcript: "Pump" },
    { event: "Update", turn_index: 0, transcript: "Pump P-101" },
    { event: "Update", turn_index: 0, transcript: "Pump P-101 condition leaking" },
  ];
  for (const e of events) {
    const r = applyFlux(state, e);
    assert.equal(r.ended, null);
    state = r.state;
  }
  assert.equal(state.transcript, "Pump P-101 condition leaking");

  const end = applyFlux(state, { event: "EndOfTurn", turn_index: 0, transcript: "Pump P-101 condition leaking severity high.", trigger: "model" });
  assert.equal(end.ended, "Pump P-101 condition leaking severity high.");
  assert.equal(end.state.transcript, "");
});

test("TurnResumed keeps the turn open, and an empty end of turn is ignored", () => {
  const resumed = applyFlux({ transcript: "" }, { event: "TurnResumed", transcript: "Pump P-101 and" });
  assert.equal(resumed.ended, null);
  assert.equal(resumed.state.transcript, "Pump P-101 and");
  assert.equal(applyFlux({ transcript: "" }, { event: "EndOfTurn", transcript: "  " }).ended, null);
});

test("messages without an event (Connected, ConfigureSuccess) change nothing", () => {
  const state = { transcript: "keep me" };
  const r = applyFlux(state, { type: "Connected", request_id: "x" });
  assert.equal(r.state, state);
  assert.equal(r.ended, null);
});
