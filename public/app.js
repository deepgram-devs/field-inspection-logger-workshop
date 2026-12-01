import { setupMicMenu } from "./mic.js";
import { openStream } from "./stream.js";
import { emptyTranscript, applyNova } from "./transcript.js";

const status = document.querySelector("#status");
const talk = document.querySelector("#talk");
const micSelect = document.querySelector("#mic");
const micMenu = setupMicMenu(micSelect, document.querySelector("#mic-note"));
const words = document.querySelector("#words");

let transcript = emptyTranscript();
let stream = null;
let stopMic = null;

function showWords() {
  words.replaceChildren(
    document.createTextNode(transcript.finals.join(" ")),
    Object.assign(document.createElement("span"), { className: "interim", textContent: " " + transcript.interim }),
  );
}

function setStatus(text, kind) {
  status.textContent = text;
  status.className = `status ${kind}`;
}

async function start() {
  talk.disabled = micSelect.disabled = true;
  transcript = emptyTranscript();
  showWords();
  try {
    const opened = openStream({
      engine: "nova3",
      onMessage(message) {
        if (message.type === "ProxyError") return setStatus(message.message, "bad");
        transcript = applyNova(transcript, message);
        showWords();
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
  micSelect.disabled = false;
}

talk.addEventListener("click", () => {
  if (!stream) return start();
  stop();
  setStatus("Ready", "ok");
});

const health = await fetch("/api/health").then((r) => r.json());
if (health.ready) {
  setStatus("Ready", "ok");
  talk.disabled = false;
} else {
  setStatus(health.reason, "bad");
}
