import { setupMicMenu } from "./mic.js";
import { openStream } from "./stream.js";
import { emptyTranscript, applyNova, applyFlux, fullText } from "./transcript.js";
import { parseKeyterms, checkKeyterms } from "./keyterms.js";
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

let transcript = emptyTranscript();
let turn = { transcript: "" }; // Flux: the words of the turn in progress
let completed = []; // records that have been finished
let stream = null;
let stopMic = null;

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

async function start() {
  talk.disabled = true;
  engineSelect.disabled = micSelect.disabled = true;
  transcript = emptyTranscript();
  turn = { transcript: "" };
  showWords();
  showRecord();
  const check = showMeter();
  if (!check.ok) {
    setStatus(check.message, "bad");
    talk.disabled = false;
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
    stopMic = await micMenu.start((chunk) => opened.sendAudio(chunk));
    if (stream !== opened) {
      // The stream closed while the audio was starting. Turn it off again. The close already reset the page.
      stopMic();
      stopMic = null;
    } else {
      talk.textContent = "Stop";
      talk.classList.add("live");
      apply.disabled = false;
      setStatus("Listening", "ok");
    }
  } catch (err) {
    setStatus(err.message, "bad");
    stop();
  }
  talk.disabled = false;
}

function stop() {
  stopMic?.();
  stream?.close();
  stopMic = stream = null;
  talk.textContent = "Start talking";
  talk.classList.remove("live");
  apply.disabled = true;
  engineSelect.disabled = micSelect.disabled = false;
}

talk.addEventListener("click", () => {
  if (!stream) return start();
  stop();
  setStatus("Ready", "ok");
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
} else {
  setStatus(health.reason, "bad");
}
