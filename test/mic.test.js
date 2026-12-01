import { test } from "node:test";
import assert from "node:assert/strict";

// public/mic.js must export startMic. The helpers below are for the optional Microphone menu:
// until mic.js exports them, their tests are skipped, so step 2 can be finished without the menu.
let mic = {};
let missing = null;
try {
  mic = await import("../public/mic.js");
} catch (err) {
  missing = err;
}
const skipConstraints = !mic.micConstraints && "optional: public/mic.js has no micConstraints (Microphone menu)";
const skipOptions = !mic.micOptions && "optional: public/mic.js has no micOptions (Microphone menu)";
const skipSaved = !mic.findSavedMic && "optional: public/mic.js has no findSavedMic (Microphone menu)";
const skipDefault = !mic.shouldTryDefault && "optional: public/mic.js has no shouldTryDefault (Microphone menu)";

test("public/mic.js exports startMic", () => {
  assert.equal(missing, null, `public/mic.js could not be loaded: ${missing?.message}`);
  assert.equal(typeof mic.startMic, "function");
});

test("no device ID asks for the default microphone", { skip: skipConstraints }, () => {
  assert.deepEqual(mic.micConstraints(), { audio: { channelCount: 1 } });
  assert.deepEqual(mic.micConstraints(""), { audio: { channelCount: 1 } });
});

test("a device ID asks for exactly that microphone", { skip: skipConstraints }, () => {
  assert.deepEqual(mic.micConstraints("abc123"), { audio: { channelCount: 1, deviceId: { exact: "abc123" } } });
});

test("before permission only the default shows", { skip: skipOptions }, () => {
  assert.deepEqual(mic.micOptions([]), [{ value: "", label: "Default microphone" }]);
  const hidden = [
    { kind: "audioinput", deviceId: "", label: "" },
    { kind: "videoinput", deviceId: "", label: "" },
  ];
  assert.deepEqual(mic.micOptions(hidden), [{ value: "", label: "Default microphone" }]);
});

test("after permission the microphones are listed by name, default first", { skip: skipOptions }, () => {
  const devices = [
    { kind: "audioinput", deviceId: "default", label: "Default - Laptop Microphone" },
    { kind: "audioinput", deviceId: "communications", label: "Communications - Headset" },
    { kind: "audioinput", deviceId: "a1", label: "Laptop Microphone" },
    { kind: "audiooutput", deviceId: "o1", label: "Laptop Speakers" },
    { kind: "videoinput", deviceId: "v1", label: "Camera" },
    { kind: "audioinput", deviceId: "a2", label: "Headset" },
  ];
  assert.deepEqual(mic.micOptions(devices), [
    { value: "", label: "Default microphone" },
    { value: "a1", label: "Laptop Microphone" },
    { value: "a2", label: "Headset" },
  ]);
});

test("blank names become Microphone 1, Microphone 2", { skip: skipOptions }, () => {
  const devices = [
    { kind: "audioinput", deviceId: "a1", label: "" },
    { kind: "audioinput", deviceId: "a2", label: "" },
  ];
  assert.deepEqual(mic.micOptions(devices), [
    { value: "", label: "Default microphone" },
    { value: "a1", label: "Microphone 1" },
    { value: "a2", label: "Microphone 2" },
  ]);
});

test("the microphone picked last time stays in the menu until the list has it", { skip: skipOptions }, () => {
  const devices = [{ kind: "audioinput", deviceId: "a1", label: "Laptop Microphone" }];
  assert.deepEqual(mic.micOptions(devices, "a1"), [
    { value: "", label: "Default microphone" },
    { value: "a1", label: "Laptop Microphone" },
  ]);
  assert.deepEqual(mic.micOptions(devices, "gone"), [
    { value: "", label: "Default microphone" },
    { value: "gone", label: "Microphone you used last time" },
    { value: "a1", label: "Laptop Microphone" },
  ]);
  assert.deepEqual(mic.micOptions([], ""), [{ value: "", label: "Default microphone" }]);
});

test("the saved microphone is found by ID, or by name when the ID changed", { skip: skipSaved }, () => {
  const devices = [
    { kind: "audioinput", deviceId: "new-id", label: "Headset" },
    { kind: "audioinput", deviceId: "a2", label: "Laptop Microphone" },
  ];
  assert.equal(mic.findSavedMic(devices, null), "");
  assert.equal(mic.findSavedMic(devices, { id: "a2", label: "Laptop Microphone" }), "a2");
  assert.equal(mic.findSavedMic(devices, { id: "old-id", label: "Headset" }), "new-id");
  assert.equal(mic.findSavedMic(devices, { id: "gone", label: "Unplugged" }), "gone");
  assert.equal(mic.findSavedMic([], { id: "gone", label: "Headset" }), "gone");
});

test("only a missing picked microphone falls back to the default", { skip: skipDefault }, () => {
  const named = (name) => Object.assign(new Error(name), { name });
  assert.equal(mic.shouldTryDefault(named("OverconstrainedError"), "a1"), true);
  assert.equal(mic.shouldTryDefault(named("NotFoundError"), "a1"), true);
  assert.equal(mic.shouldTryDefault(named("NotFoundError"), ""), false);
  assert.equal(mic.shouldTryDefault(named("NotAllowedError"), "a1"), false);
  assert.equal(mic.shouldTryDefault(named("NotReadableError"), "a1"), false);
  assert.equal(mic.shouldTryDefault(undefined, "a1"), false);
});
