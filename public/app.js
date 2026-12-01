import { setupMicMenu } from "./mic.js";
import { openStream } from "./stream.js";
import { emptyTranscript, applyNova, applyFlux, fullText } from "./transcript.js";
import { parseKeyterms, checkKeyterms } from "./keyterms.js";
import { parseWav } from "./wav.js";
import { playClip } from "./clip.js";
import { finalPiece, groupFinals, scoreRecords, summarize } from "/src/score.js";
import { extractRecord, buildTagVocabulary, emptyRecord, isComplete, FIELDS } from "./extract.js";

const status = document.querySelector("#status");
const talk = document.querySelector("#talk");
const micSelect = document.querySelector("#mic");
const micMenu = setupMicMenu(micSelect, document.querySelector("#mic-note"));
const words = document.querySelector("#words");
const keytermBox = document.querySelector("#keyterms");
const apply = document.querySelector("#apply");
const meter = document.querySelector("#meter");
const recordBox = document.querySelector("#record");
const clear = document.querySelector("#clear");
const engineSelect = document.querySelector("#engine");
const doneTable = document.querySelector("#done tbody");
const noneNote = document.querySelector("#none");
const play = document.querySelector("#play");
const clipSelect = document.querySelector("#clip");
const aloud = document.querySelector("#aloud");
const progress = document.querySelector("#progress");
const scoreBox = document.querySelector("#score");
const save = document.querySelector("#save");
const savedNote = document.querySelector("#saved");

let transcript = emptyTranscript();
let turn = { transcript: "" }; // Flux: the words of the turn in progress
let completed = []; // records that have been finished
let savedCount = 0; // how many of them are already on disk
let stream = null;
let stopSource = null; // stops whatever is feeding audio: the microphone or the sample clip
let novaPieces = []; // Nova-3: finished pieces of speech with their word times, used to score the clip
let clipRun = null; // set while a sample clip is playing: { name, engine, abort, speaker }

function currentText() {
  return engineSelect.value === "flux" ? turn.transcript : fullText(transcript);
}

function showWords() {
  if (engineSelect.value === "flux") {
    words.textContent = turn.transcript;
    return;
  }
  words.replaceChildren(
    document.createTextNode(transcript.finals.join(" ")),
    Object.assign(document.createElement("span"), { className: "interim", textContent: " " + transcript.interim }),
  );
}

const vocabulary = () => buildTagVocabulary(parseKeyterms(keytermBox.value));

// The record is rebuilt from all the words every time the words change.
function showRecord() {
  const record = currentText() ? extractRecord(currentText(), vocabulary()) : emptyRecord();
  recordBox.replaceChildren(
    ...FIELDS.flatMap((field) => [
      Object.assign(document.createElement("dt"), { textContent: field }),
      Object.assign(document.createElement("dd"), {
        textContent: record[field] || "(waiting)",
        className: record[field] ? "" : "missing",
      }),
    ]),
  );
}

// Each finished inspection is one row. Rows missing a field are highlighted so the inspector can say it again.
function showCompleted() {
  noneNote.hidden = completed.length > 0;
  savedCount = Math.min(savedCount, completed.length);
  save.disabled = completed.length === savedCount;
  save.textContent = completed.length > savedCount ? `Save ${completed.length - savedCount} record${completed.length - savedCount === 1 ? "" : "s"}` : "Save records";
  doneTable.replaceChildren(
    ...completed.map((record) => {
      const row = document.createElement("tr");
      if (!isComplete(record)) row.className = "review";
      for (const field of FIELDS) row.append(Object.assign(document.createElement("td"), { textContent: record[field] || "(missing)" }));
      return row;
    }),
  );
}

function showMeter() {
  const check = checkKeyterms(parseKeyterms(keytermBox.value));
  meter.textContent = check.message;
  meter.className = check.ok ? "meter" : "meter bad";
  return check;
}

function setStatus(text, kind) {
  status.textContent = text;
  status.className = `status ${kind}`;
}

// source(onChunk) starts feeding 80 ms audio chunks to onChunk and returns a function that stops it.
async function start(source) {
  talk.disabled = play.disabled = true;
  engineSelect.disabled = micSelect.disabled = true;
  transcript = emptyTranscript();
  turn = { transcript: "" };
  novaPieces = [];
  scoreBox.hidden = true;
  showWords();
  showRecord();
  const check = showMeter();
  if (!check.ok) {
    setStatus(check.message, "bad");
    talk.disabled = play.disabled = false;
    engineSelect.disabled = micSelect.disabled = false;
    return;
  }
  try {
    const opened = openStream({
      engine: engineSelect.value,
      keyterms: parseKeyterms(keytermBox.value),
      onMessage(message) {
        if (message.type === "ProxyError") return setStatus(message.message, "bad");
        if (message.type === "ConfigureSuccess") return setStatus(`Keyterms updated (${message.keyterms?.length ?? 0} active)`, "ok");
        if (message.type === "ConfigureFailure") return setStatus(`Keyterms not updated: ${message.description}`, "bad");
        if (message.type === "Error") return setStatus(`Deepgram error: ${message.description ?? "unknown"}`, "bad");
        if (engineSelect.value === "flux") {
          const result = applyFlux(turn, message);
          turn = result.state;
          // Hands-free: when Flux says the turn is over, the record is finished. Save it and start fresh.
          if (result.ended) {
            completed.push(extractRecord(result.ended, vocabulary()));
            showCompleted();
          }
        } else {
          transcript = applyNova(transcript, message);
          const piece = finalPiece(message);
          if (piece) novaPieces.push(piece);
        }
        showWords();
        showRecord();
      },
      onClose() {
        // The stream closed by itself, for example when the app restarted. A late close from an older
        // stream, after a quick Stop then Start, is ignored.
        if (stream !== opened) return;
        stop();
        if (!status.classList.contains("bad")) setStatus("Ready", "ok");
      },
    });
    stream = opened;
    await opened.ready;
    stopSource = await source((chunk) => opened.sendAudio(chunk));
    if (stream !== opened) {
      // The stream closed while the audio was starting. Turn it off again. The close already reset the page.
      stopSource();
      stopSource = null;
      clipRun = null;
    } else {
      if (!clipRun) talk.textContent = "Stop";
      talk.classList.toggle("live", !clipRun);
      apply.disabled = false;
      setStatus(clipRun ? "Playing the sample clip" : "Listening", "ok");
    }
  } catch (err) {
    setStatus(err.message, "bad");
    stop();
  }
  talk.disabled = false;
  play.disabled = false;
}

function stop() {
  stopSource?.();
  stream?.close();
  stopSource = stream = clipRun = null;
  talk.textContent = "Start talking";
  talk.classList.remove("live");
  play.textContent = "Play sample clip";
  progress.textContent = "";
  apply.disabled = true;
  engineSelect.disabled = micSelect.disabled = false;
}

talk.addEventListener("click", () => {
  if (!stream) return start((onChunk) => micMenu.start(onChunk));
  stop();
  setStatus("Ready", "ok");
});

// ---- Sample clip ----

// Sends the records that are not saved yet to the server, which writes them to inspections/<date>.json and .csv.
save.addEventListener("click", async () => {
  const fresh = completed.slice(savedCount);
  save.disabled = true;
  try {
    const res = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ records: fresh }) });
    const result = await res.json();
    if (!result.ok) throw new Error(result.error);
    savedCount += fresh.length;
    savedNote.textContent = `Saved ${fresh.length} record${fresh.length === 1 ? "" : "s"}. Open ${result.files.join(" and ")} in this folder.`;
  } catch (err) {
    savedNote.textContent = `Could not save: ${err.message}`;
  }
  showCompleted();
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Plays the clip out loud through the speakers, so a screen share with sound carries it.
function speak(samples) {
  const context = new AudioContext();
  const buffer = context.createBuffer(1, samples.length, 16000);
  buffer.copyToChannel(Float32Array.from(samples, (s) => s / 0x8000), 0);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
  return () => context.close();
}

// The clip is fed to the stream in 80 ms chunks, the same way the microphone feeds it.
function clipSource(name) {
  return async (onChunk) => {
    const [bytes, expected] = await Promise.all([
      fetch(`sample/${name}.wav`).then((r) => r.arrayBuffer()),
      fetch("sample/expected.json").then((r) => r.json()),
    ]);
    const { samples } = parseWav(bytes);
    const controller = new AbortController();
    const stopSpeaker = aloud.checked ? speak(samples) : null;
    clipRun = { name, engine: engineSelect.value, expected };
    playClip(samples, onChunk, { signal: controller.signal, onProgress: (p) => (progress.textContent = `Playing ${Math.round(p * 100)}%`) }).then((finished) => {
      if (finished) finishClip(clipRun);
    });
    return () => (controller.abort(), stopSpeaker?.());
  };
}

// The clip is over. Give the engine a moment to finish the last turn, then score what it heard.
async function finishClip(run) {
  progress.textContent = "Finishing the last record...";
  if (run.engine === "nova3") stream?.send({ type: "Finalize" });
  await wait(2000);
  if (clipRun !== run) return; // stopped in the meantime
  let records;
  if (run.engine === "flux") {
    records = [...completed];
    if (turn.transcript.trim()) records.push(extractRecord(turn.transcript, vocabulary())); // a turn that never closed still counts
  } else {
    records = groupFinals(novaPieces).map((text) => extractRecord(text, vocabulary()));
    completed = records;
    showCompleted();
  }
  const summary = summarize(scoreRecords(records, run.expected));
  const name = run.engine === "flux" ? "Flux" : "Nova-3";
  scoreBox.replaceChildren(
    Object.assign(document.createElement("strong"), { textContent: `${name}, ${run.name} clip` }),
    document.createTextNode(`Equipment tags found: ${summary.tags}. Fields right: ${summary.fieldAccuracy}. `),
    document.createTextNode(`(ID ${summary.byField.id}, condition ${summary.byField.condition}, severity ${summary.byField.severity}, note ${summary.byField.note}.) `),
    document.createTextNode(`Records heard: ${records.length} of ${run.expected.length}.`),
  );
  scoreBox.hidden = false;
  stop();
  setStatus("Clip finished", "ok");
}

play.addEventListener("click", () => {
  if (stream) {
    stop();
    return setStatus("Ready", "ok");
  }
  completed = [];
  showCompleted();
  play.textContent = "Stop clip";
  start(clipSource(clipSelect.value)).then(() => {
    if (!stream) play.textContent = "Play sample clip";
  });
});

// Change the list while the stream is running. The new list replaces the old one.
apply.addEventListener("click", () => {
  const check = showMeter();
  if (!check.ok) return setStatus(check.message, "bad");
  stream?.send({ type: "Configure", keyterms: parseKeyterms(keytermBox.value) });
});
keytermBox.addEventListener("input", showMeter);
clear.addEventListener("click", () => {
  transcript = emptyTranscript();
  turn = { transcript: "" };
  showWords();
  showRecord();
});
engineSelect.addEventListener("change", () => {
  if (stream) stop();
  showWords();
  showRecord();
});

keytermBox.value = await fetch("keyterms.txt").then((r) => r.text());
showMeter();
showRecord();
showCompleted();

const health = await fetch("/api/health").then((r) => r.json());
if (health.ready) {
  setStatus("Ready", "ok");
  talk.disabled = false;
  play.disabled = false;
} else {
  setStatus(health.reason, "bad");
}
