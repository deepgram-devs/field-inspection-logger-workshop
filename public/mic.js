import { Downsampler } from "./pcm.js";

// Starts the microphone. Calls onChunk with 80 ms of audio (an Int16Array) again and again.
// deviceId is optional: leave it out for the browser's default microphone.
// Returns a function that stops everything.
export async function startMic(onChunk, deviceId) {
  const media = await navigator.mediaDevices.getUserMedia(micConstraints(deviceId));
  let context, source, tap;
  try {
    context = new AudioContext();
    await context.audioWorklet.addModule("worklet.js");
    source = context.createMediaStreamSource(media);
    tap = new AudioWorkletNode(context, "mic-tap");
  } catch (err) {
    // The audio could not start. Turn the microphone off again so it does not stay on.
    media.getTracks().forEach((track) => track.stop());
    context?.close();
    throw err;
  }
  const downsampler = new Downsampler(context.sampleRate);
  tap.port.onmessage = (event) => {
    for (const chunk of downsampler.push(event.data)) onChunk(chunk);
  };
  source.connect(tap);

  return () => {
    tap.disconnect();
    source.disconnect();
    media.getTracks().forEach((track) => track.stop());
    context.close();
  };
}

// ---- Optional: the Microphone menu ----

// What to ask the browser for. No device ID means the browser's default microphone.
export function micConstraints(deviceId) {
  const audio = { channelCount: 1 };
  if (deviceId) audio.deviceId = { exact: deviceId };
  return { audio };
}

// The microphones in the browser's device list. Before permission, browsers hide their IDs and names.
// "default" and "communications" are other names for a microphone that is listed anyway.
function inputs(devices) {
  return devices.filter(
    (device) => device.kind === "audioinput" && device.deviceId && device.deviceId !== "default" && device.deviceId !== "communications",
  );
}

// Turns the browser's device list into menu entries, { value, label }. The first is always the default.
// Before microphone permission, only the default shows. A device with a blank name gets a number.
// savedId is the microphone picked last time: if it is not in the list yet, it gets its own entry so the
// menu shows what Start talking will use.
export function micOptions(devices, savedId = "") {
  const found = inputs(devices);
  const options = [{ value: "", label: "Default microphone" }];
  found.forEach((device, i) => options.push({ value: device.deviceId, label: device.label || `Microphone ${i + 1}` }));
  if (savedId && !found.some((device) => device.deviceId === savedId)) {
    options.splice(1, 0, { value: savedId, label: "Microphone you used last time" });
  }
  return options;
}

// Finds the saved microphone, { id, label }, in the device list and returns the ID to use ("" for the
// default). A browser can give a device a new ID, for example after site data is cleared, so a device
// with the same name counts too.
export function findSavedMic(devices, saved) {
  if (!saved?.id) return "";
  const found = inputs(devices);
  if (found.some((device) => device.deviceId === saved.id)) return saved.id;
  const sameName = saved.label && found.find((device) => device.label === saved.label);
  return sameName ? sameName.deviceId : saved.id;
}

// True when starting the picked microphone failed because that device is gone, so the default
// microphone is worth a try. Any other error, or no picked microphone, is shown as it is.
export function shouldTryDefault(err, savedId) {
  return Boolean(savedId) && (err?.name === "OverconstrainedError" || err?.name === "NotFoundError");
}

const SAVED = "microphone";
const GONE = "The microphone you picked is not connected, so the page is using the default microphone.";

// The page works without saved settings, for example in a private window, so these never throw.
function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED));
    return typeof saved?.id === "string" ? saved : null;
  } catch {
    return null;
  }
}
function writeSaved(saved) {
  try {
    if (saved?.id) localStorage.setItem(SAVED, JSON.stringify(saved));
    else localStorage.removeItem(SAVED);
  } catch {
    // Nothing to do: the choice just is not remembered.
  }
}

// Fills the Microphone menu (a <select>) and keeps it up to date. note is where a message goes when
// the picked microphone has gone away. Returns { start(onChunk), refresh() }.
export function setupMicMenu(select, note) {
  let saved = readSaved(); // { id, label } or null for the default
  let devices = [];
  let latest = 0; // only the newest refresh fills the menu

  async function refresh() {
    const mine = ++latest;
    let list = [];
    try {
      list = await navigator.mediaDevices.enumerateDevices();
    } catch {
      // No device list: the default microphone still works.
    }
    if (mine !== latest) return;
    devices = list;
    const id = findSavedMic(devices, saved);
    if (saved && id !== saved.id) {
      saved = { ...saved, id };
      writeSaved(saved);
    }
    const options = micOptions(devices, id);
    select.replaceChildren(...options.map((option) => new Option(option.label, option.value)));
    select.value = id;
  }

  select.addEventListener("change", () => {
    const device = inputs(devices).find((d) => d.deviceId === select.value);
    saved = select.value ? { id: select.value, label: device?.label || "" } : null;
    writeSaved(saved);
    note.textContent = "";
  });
  navigator.mediaDevices?.addEventListener?.("devicechange", refresh);
  refresh();

  return {
    refresh,
    // Starts the picked microphone. If it has gone away, starts the default one and says so.
    async start(onChunk) {
      note.textContent = "";
      try {
        return await startMic(onChunk, saved?.id);
      } catch (err) {
        if (!shouldTryDefault(err, saved?.id)) throw err;
        // If the default fails too, this throws its error and the saved pick is kept.
        const stop = await startMic(onChunk);
        saved = null;
        writeSaved(null);
        note.textContent = GONE;
        return stop;
      } finally {
        // After permission, the browser shares the device names.
        refresh();
      }
    },
  };
}
