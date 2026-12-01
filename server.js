import { lookup } from "node:dns/promises";
import { createApp } from "./src/app.js";
import { allowListProblems } from "./src/access.js";

if (typeof process.loadEnvFile !== "function") {
  console.error(`This app needs Node 20.12 or newer, and this computer has ${process.version}. Install a newer Node from nodejs.org, then run npm start again.`);
  process.exit(1);
}

try {
  process.loadEnvFile(".env"); // reads DEEPGRAM_API_KEY from the .env file
} catch {
  // No .env file yet. The page will say so.
}

// The app cannot start. Say what is wrong in one line and stop, so nothing pretends to be running.
function cannotStart(message) {
  console.error(message);
  process.exit(1);
}

// PORT and HOST are optional. When one is set, it must be usable, or the app stops with a plain message.
const portText = process.env.PORT ?? "3000";
const port = Number(portText);
if (!/^\d+$/.test(portText.trim()) || port < 1 || port > 65535) {
  cannotStart(`PORT must be a number from 1 to 65535. You have PORT=${portText}. Remove it or fix it in .env.`);
}
// 127.0.0.1 means only this computer can open the app, so no one else on your network can use your key.
// Inside Docker, compose.yaml sets HOST to 0.0.0.0 and still shares the port with this computer only.
const host = process.env.HOST || "127.0.0.1";
try {
  await lookup(host);
} catch {
  cannotStart(`HOST must be an address of this computer, such as 127.0.0.1. You have HOST=${host}, which cannot be found. Remove it or fix it in .env.`);
}

// A line in ALLOWED_ORIGINS or ALLOWED_HOSTS that can never work gets one warning, so a typo is easy to spot.
for (const problem of allowListProblems(process.env)) console.warn(`Warning: ${problem}`);

// Before the app is listening, any error means it could not start. After that, one bad request must not
// stop the app for everyone, so print one line and keep serving.
let listening = false;
const startError = (err) => {
  const text = err?.message ?? String(err);
  // Port in use keeps the wording docs/troubleshooting.md shows: "Error: listen EADDRINUSE: address already in use".
  cannotStart(err?.code === "EADDRINUSE" ? `Error: ${text}` : `Error: the app could not start: ${text}. Check PORT and HOST in .env.`);
};
process.on("uncaughtException", (err) => {
  if (!listening) return startError(err);
  console.error(`Something went wrong, and the app kept running: ${err?.message ?? err}`);
});
process.on("unhandledRejection", (err) => {
  if (!listening) return startError(err);
  console.error(`Something went wrong, and the app kept running: ${err?.message ?? err}`);
});

const app = createApp();
app.on("error", (err) => {
  if (!listening) return startError(err);
  console.error(`Something went wrong, and the app kept running: ${err.message}`);
});
app.listen(port, host, () => {
  listening = true;
  console.log(`Inspection logger running at http://localhost:${port}`);
});
