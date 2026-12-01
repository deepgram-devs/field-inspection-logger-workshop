# AGENTS.md

Instructions for a coding agent that pairs with a workshop attendee in this repo.

## The project

This is a web page that listens to a field inspector, shows the words, fills in an inspection record (equipment ID, condition, severity, note) and saves the day's records to files. A small Node server serves the page and passes audio to Deepgram speech-to-text over a WebSocket, adding the API key on the way so the browser never sees it. The workshop builds it one step at a time, and each `step-N` branch holds the finished code and tests for that step. Each step has its own page, `docs/step-1.md` to `docs/step-7.md`, with a **Do it** part and a **You're done when** line (the manual check), and an optional **Why it works (optional)** part (the ideas and the files to read). The attendee's guide to working with you is `docs/coding-agent.md`. Restart steps and fixes are in `docs/troubleshooting.md`, and plain definitions are in `docs/glossary.md`. Many attendees are not developers. Use plain words, define any technical term the first time you use it, and spell out every command they must type.

## The workshop

The attendee is in a live, time-boxed, hosted workshop to learn and keep pace with the host and the room, so you work on the one step they name, teach as you go, and stop at the end of it.

## How to work with the attendee

Follow this every time.

1. **One step only.** Work on the step the attendee named. Never start the next step, even if you finish early.
2. **Explain first.** Before any code, say in plain words what the step adds and the ideas behind it, using the ideas in the Why it works (optional) part of `docs/step-N.md`. Then ask one short question to check they follow. Wait for the answer.
3. **Small pieces.** Work through the "Guided pieces" for the step, in order. For each piece: say what it is for, write it or show it, run the test that covers it, and wait for the attendee to say go before the next piece. If an earlier piece already made a later piece's test pass, say so out loud, still show that piece, and still wait. Never merge two pieces into one write on your own.
   **Stubs first.** A test file imports every name it needs, so the whole file crashes until each name exists. Before piece 1, tell the attendee you are adding empty stub functions that throw "not written yet", add them, and run the tests once so they see the failures. Each piece then turns more tests green. To run one test: `node --test --test-name-pattern="spoken digits" test/extract.test.js`.
4. **They write one piece.** In every step, the attendee writes the piece marked "Attendee writes". Give them the test that checks it and a hint, then review what they wrote. Point out problems and let them fix them. Do not rewrite it for them.
5. **No dumps.** Do not paste a whole file unless asked. Do not copy from the `step-N` branch unless the attendee asks for the reference answer.
6. **Finish and stop.** When `npm test` passes, remind the attendee to restart the app, walk them through the manual check below (the Do it part and the You're done when line of `docs/step-N.md`), say in two sentences what they now know, and stop.
7. **"Just build it."** If the attendee asks you to go faster, you may write several pieces at once, but still explain each piece in one or two sentences.

## Hard rules

- The only dependency is `ws`. Do not add packages. Browser code is plain ES modules served as files. No build step, no frameworks, no TypeScript.
- The Deepgram API key lives only in `.env` on the server. It must never reach the browser, logs, tests or commits.
- Do not remove or loosen the checks in `src/access.js`. If the app refuses the attendee's own page, they add `ALLOWED_ORIGINS` or `ALLOWED_HOSTS` to `.env` themselves, as `docs/troubleshooting.md` shows.
- Never read, print, open, edit or create `.env`. Never ask the attendee to paste the key into the chat. If something needs the key, ask the attendee to run it in their own terminal.
- Do not edit or delete anything that came from the target step: the files in `test/`, and in step 6 the files in `public/sample/`. The tests are the contract. If a test looks wrong, tell the attendee instead of changing it.
- Keep the existing file layout, names and style: small files, short comments in plain English, `export function`, double quotes, two-space indent.
- Page text is American English, plain and short. Keep the large text (`:root { font-size: 20px; }`). Update the label in `<span id="step">` in `public/index.html` to the step's exact label from the table below.
- Read the target step's test files before writing code. They fix the file paths, export names, function signatures and message shapes.

## Commands

```
npm run agent N                    # attendee's setup for building step N (2 to 7): switches to step N-1, brings in step N's tests (and public/sample/ for step 6); run again, it saves the work to a git stash and starts the step over
npm run step N                     # switches to the finished step N (1 to 7); saves uncommitted work to a git stash first and says so
npm install                        # once per fresh clone; some tests need the ws package
node --test --test-timeout=10000   # use this while building
npm test                           # node --test; the final check, no key or microphone needed
npm start                          # serves http://localhost:3000; reads .env once at start
```

The attendee never types git commands. Do not run `git switch`, `git checkout`, `git stash` or `git reset` yourself. Use `npm run step N` or `npm run agent N`, and only when the attendee asks for it.

**Docker.** Some attendees run the kit with Docker instead of a local Node. `docker compose up --watch` serves http://localhost:3000 and restarts the app when files change. Every other command runs in a second terminal with `docker compose run --rm app` in front, such as `docker compose run --rm app node --test --test-timeout=10000` or `docker compose run --rm app npm run step 3`. If the attendee says they use Docker, use that form for every `npm` and `node` command. The app restarts by itself when `server.js` or `src/` changes. If the page still runs old code, restarting means `docker compose restart app` in a second terminal. To stop it, Ctrl+C in the `docker compose up --watch` terminal, then `docker compose down`. Docker setup is in `docs/setup-docker.md`.

While a step is half built, plain `npm test` can hang forever: a proxy test that fails or waits on a reply that never comes leaves a server open. It happened at the start of steps 2, 3 and 5, and can happen on any step. For every step, use `node --test --test-timeout=10000` until the step is finished, or run one file at a time. Plain `npm test` is for the final check.

After any change under `src/` or `server.js`, the attendee must stop the app (Ctrl+C) and run `npm start` again (in Docker, `docker compose restart app` in a second terminal). After any change under `public/`, reloading the browser tab is enough. Node 20.12 or newer is required.

| Step | Label in `<span id="step">` |
|---|---|
| 1 | Step 1: Server and key check |
| 2 | Step 2: Live words |
| 3 | Step 3: Keyterms |
| 4 | Step 4: Fill the record |
| 5 | Step 5: Hands-free |
| 6 | Step 6: Nova-3 vs Flux |
| 7 | Step 7: Save the record |

## Step 1: Server and key check

**Mission.** Nothing to build. Run the app, confirm Deepgram accepts the key, and read how the server works.

**Done when.** `test/health.test.js`, `test/access.test.js` and `test/robust.test.js` pass, and the page status line turns green and says **Ready** (`/api/health` returns `{"ready":true}`).

**Files.** `server.js`, `src/app.js` (`checkKey`, `createApp`), `src/access.js`, `public/index.html`, `public/app.js`, `public/style.css`.

**Who may use the app.** `server.js` listens on 127.0.0.1 unless `HOST` is set (Docker sets `HOST=0.0.0.0` inside the container). `src/access.js` exports `allowedHost(req, env)` and `allowedOrigin(req, env)`, and every later step uses them. `allowedHost`: the `Host` name must be `localhost`, `127.0.0.1` or `[::1]` (any port), the Codespace address `<CODESPACE_NAME>-<port>.<GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN>` when `CODESPACES=true` and both of those are set, or a name in the comma-separated `ALLOWED_HOSTS`. This blocks DNS rebinding. `createApp` answers 403 to any other `Host` on every route, before anything else. `allowedOrigin`: no `Origin` is allowed (tests, scripts). Otherwise the `Origin` must match the `Host`, or be `localhost`, `127.0.0.1` or `[::1]` on the app's own port, or be exactly `https://<CODESPACE_NAME>-<port>.<domain>` in a Codespace, or be listed in the comma-separated `ALLOWED_ORIGINS`. The port is the one the server listens on (`req.socket.localPort`). `X-Forwarded-Host` is never trusted.

**Strange requests never stop the app.** Any website can make the browser send requests to the app. In `createApp`, a request target that does not start with `/`, or starts with `//` (such as `//`, `///x` or `http://x`), gets a 400 before anything else, and the handler is wrapped (`safely`) so any error in a request answers 500 and the app keeps running. `test/robust.test.js` sends `//`, `///x`, `http://x`, `http://[`, bad percent-encoding and a 20,000-character path, expects a 4xx each time, and checks that `/` still answers 200. **How `server.js` starts and stops** (checked by `test/startup.test.js`, which runs `node server.js` with bad settings). Before it listens, it checks `PORT` and `HOST`. A `PORT` that is not a whole number from 1 to 65535 (such as `abc`, `70000`, an empty value or `3OO1`) prints exactly `PORT must be a number from 1 to 65535. You have PORT=<value>. Remove it or fix it in .env.` and exits with code 1. A `HOST` that cannot be looked up prints `HOST must be an address of this computer, such as 127.0.0.1. You have HOST=<value>, which cannot be found. Remove it or fix it in .env.` and exits 1. Any other error before the app is listening also exits 1, with `Error: listen EADDRINUSE: ...` when the port is taken and `Error: the app could not start: <reason>. Check PORT and HOST in .env.` otherwise (such as `HOST=192.0.2.9`). Only after it is listening does an `uncaughtException` or `unhandledRejection` print one line that starts with `Something went wrong, and the app kept running:` and keep serving. Nothing may print `running at` or `kept running` when the start failed.

**Warnings about `ALLOWED_*`.** `server.js` prints `Warning: ` and then each sentence from `allowListProblems(env)` in `src/access.js`. `test/access.test.js` matches these sentences, `ALLOWED_ORIGINS` entries first, then `ALLOWED_HOSTS`, in the order they appear: `ALLOWED_ORIGINS has "<entry>", which does nothing. Write the whole address, starting with https:// or http://, such as https://my-name.example.com`; `ALLOWED_ORIGINS has an empty entry, which does nothing. Remove the extra comma.` (same for `ALLOWED_HOSTS`); for an entry with a `*`, `<NAME> has "<entry>", which does nothing. A * does not work here.` plus the same advice; and `ALLOWED_HOSTS has "<entry>", which does nothing. Write only the name, such as lab-pc, without https:// or a /.` An `ALLOWED_HOSTS` entry counts as usable exactly when `allowedHost` can match it: a plain name or `name:port` (`my_host`, `lab-pc.`, `[::1]` and `lab-pc:3000` are fine; `https://lab-pc`, `a/b` and `*` are not). A name with a port allows only that port. `src/access.js` also exports `REFUSED_PAGE`, the message the page shows when the app refuses its address. The tests match it: it starts with "The app refused this page's address. This can happen in a Codespace or behind a tunnel." and names "The app refuses your own page" in docs/troubleshooting.md. An `ALLOWED_ORIGINS` entry without a scheme lets nothing in.

**What `test/access.test.js` checks, word for word.** Both functions take `(req, env)`, with `env` defaulting to `process.env`, and only read `req.headers.host`, `req.headers.origin` and `req.socket.localPort` (the tests pass `{ headers, socket: { localPort } }`). Host names are compared in lower case, and one dot at the end is dropped, so `LocalHost:3000` and `localhost.:3000` are allowed while `localhost..:3000`, `attacker.example.:3000`, `localhost.attacker.example`, `127.0.0.1.nip.io:3000`, an empty Host and a missing Host are refused. The Codespace rule needs `CODESPACES` to be exactly `true`, matches only the app's own port, and accepts only `https://` for the Origin. `ALLOWED_HOSTS` and `ALLOWED_ORIGINS` are comma-separated, with spaces around the commas ignored. An `ALLOWED_HOSTS` entry matches the name (`lab-pc` allows `lab-pc:3000`). An `ALLOWED_ORIGINS` entry is compared as an origin, so `https://my-tunnel.example/` allows `https://my-tunnel.example` but not `https://my-tunnel.example:8443`. Over HTTP, `/`, `/api/health` and `/app.js` answer 403 to a refused Host and 200 otherwise.

**Deepgram facts.** The key check is `GET https://api.deepgram.com/v1/projects` with the header `Authorization: Token <key>`. A 401 means the key is wrong. 200, or 403 for a key with narrow scope, means Deepgram knows the key.

**Guided pieces.**
1. `server.js`: the Node version check and `process.loadEnvFile(".env")`. Covered by: manual start.
2. `src/app.js` `checkKey`: the three outcomes. Covered by: `health.test.js`.
3. `src/app.js` `createApp`: `/api/health` and static files. Covered by: `health.test.js`.
4. `src/access.js` and the `Host` check at the top of `createApp`. Covered by: `access.test.js`.
5. The crash guard in `src/app.js` and `server.js`. Covered by: `robust.test.js`.
- **Attendee writes:** nothing in code. They run `npm test` and `npm start` themselves and explain back what a 401 from Deepgram means for the page.

## Step 2: Live words

**Mission.** A Start talking button streams the microphone through our server to Deepgram Nova-3, and the words appear while the person is still talking: grey interim guesses, then dark final text.

**Done when.** `test/pcm.test.js`, `test/proxy.test.js`, `test/proxy-origin.test.js`, `test/proxy-limits.test.js`, `test/transcript.test.js`, `test/mic.test.js`, `test/health.test.js` and `test/access.test.js` pass. Manual check: press **Start talking**, say "Pump one oh one is leaking near the north valve.", and see grey words settle into dark text. Nova-3 writes the numbers as digits, so the page reads "Pump 101 is leaking near the north valve."

**Files.** New: `src/deepgram.js`, `src/proxy.js`, `public/pcm.js`, `public/mic.js`, `public/worklet.js`, `public/stream.js`, `public/transcript.js`. Changed: `src/app.js` (call `attachProxy(server, { env })`), `public/app.js`, `public/index.html`, `public/style.css`.

**Contract from the tests.** `buildUrl({ engine, base })` in `src/deepgram.js` throws for an unknown engine. `public/pcm.js` exports `toInt16(sample)` (clamps to -1..1 and scales to -32768..32767) and `class Downsampler`: `new Downsampler(inputRate)` (such as 48000, 44100 or 16000), and `push(float32Block)` takes any length of samples and returns an array of finished 80 ms chunks, each an `Int16Array` of 1280 samples at 16,000 per second, keeping leftovers for the next call. `createApp({ env })` uses `env.DEEPGRAM_WS_BASE` as the Deepgram address when set (the tests point it at a fake Deepgram). The browser connects to `/stream?engine=nova3`. Audio the browser sends before Deepgram's socket is open must be held and sent once it opens.

**Origin rule and limits.** Any web page the attendee visits could open `/stream` and use their key, so the proxy checks `allowedHost` and `allowedOrigin` from `src/access.js` (see step 1) in `verifyClient`, before the stream opens. Deepgram is never called for a refused request, and the server prints one line that starts with `Refused a stream` and names the `Origin` and `Host`, at most once per page address per minute (`proxy-origin.test.js` checks two lines for five tries from one page and one from another). Another site's name in the `Host` header (DNS rebinding) gets HTTP 403. A page whose `Origin` is refused (another site, `null`, the same computer on another port) is let in only to be told why, since a browser cannot read an HTTP status: the proxy sends `{"type":"ProxyError","message":REFUSED_PAGE}` and closes with code 1008. That socket gets an `error` listener that ignores everything, is cut off after one second if the page does not answer the close, and never counts toward the 10-stream limit (`proxy-limits.test.js` opens 5 refused sockets, then still expects 10 streams to open and the 11th to get 429). `test/proxy-origin.test.js` checks the 1008, that the message matches "The app refused this page's address" and mentions troubleshooting, and that a stream that is allowed stays open. The limits: messages up to 64 KB (`maxPayload`, a bigger one closes the stream with code 1009), at most 1 MB of audio held while Deepgram is still connecting (then the `ProxyError` message must contain "too long", and the stream closes; the reference says "Deepgram took too long to connect. Stop, then start again."), and at most 10 streams open at once (the 11th is refused with HTTP 429). From step 3, only the first 100 `keyterm` parameters are passed on. The connection to Deepgram gives up after 10 seconds (`handshakeTimeout`). An unknown engine gives the `ProxyError` message `Unknown engine.`, without repeating the name the browser sent. The tests read a `Host` or limit refusal from the HTTP status of the upgrade (403 or 429), so refuse those in `verifyClient`. Only an `Origin` refusal opens the socket, to send the reason. They listen on `127.0.0.1` with a random port and set the `Host` and `Origin` headers themselves, and the Codespace and `ALLOWED_*` cases pass those variables in the `env` given to `createApp`.

**Page text.** When the stream cannot open, the status reads "Could not open the stream. If you just switched steps, restart the app." When the app refuses the page's address, the status shows that `ProxyError` message in red. After **Stop**, the status returns to **Ready**. If the stream closes by itself, for example when the app restarts, the status also returns to **Ready**, unless it already shows an error. A late close from an older stream, after a quick Stop and Start, must not stop the new one. If the stream closes while the microphone is still starting (the browser's permission prompt can take a while), turn the microphone off again as soon as it starts and leave the page as the close left it, with **Start talking** and **Ready** or the error. Audio from the microphone goes only to the stream it was started for, so a closed stream just drops it. No test can check this, so check it in the browser. The step label comes from `public/index.html`, so it changes on reload even when the server still runs the old step.

**Microphone menu (optional).** The reference page has a **Microphone** menu just before **Start talking**, and a `<p id="mic-note" role="status">` just after it. It is optional extra behavior beyond the tests: do not build it in piece 6 unless the attendee asks for it after the step is done. `test/mic.test.js` requires only that `public/mic.js` exports `startMic(onChunk)`. Its tests for the four menu helpers skip with an "optional" note until `mic.js` exports them: `micConstraints(deviceId)` returns `{ audio: { channelCount: 1 } }`, plus `deviceId: { exact: id }` when an ID is given, and `micOptions(devices, savedId)` returns `{ value, label }` entries, **Default microphone** (value `""`) first, then each `audioinput` with a non-empty `deviceId` other than `default` and `communications`, a blank label becoming `Microphone N`, and a `savedId` missing from the list gets the entry `Microphone you used last time` right after the default. `findSavedMic(devices, saved)` takes the saved `{ id, label }` and returns the ID to use: the saved ID if listed, else the ID of a device with the same label (browsers can change IDs), else the saved ID (`""` when nothing is saved). `shouldTryDefault(err, savedId)` is true only for `OverconstrainedError` or `NotFoundError` with a saved ID. In the reference, `startMic(onChunk, deviceId)` takes the ID as an optional second argument, and `setupMicMenu(select, note)` fills the menu, saves the pick as `{ id, label }` under the `localStorage` key `microphone` (inside try/catch), refreshes on `devicechange` and after each start, and falls back to the default microphone with a note when the picked one is gone, forgetting the pick only once the default has started (if the default fails too, the error shows and the pick is kept). The docs tell attendees whose page has no menu (they built step 2 themselves or with you) to use the browser and Zoom settings instead, so never present the menu as required. From step 3 on the menu is already on the page: keep it, and keep it locked while a stream or clip runs, like the Mode menu from step 5.

**Deepgram facts.**
- Address: `wss://api.deepgram.com/v1/listen?model=nova-3&encoding=linear16&sample_rate=16000&channels=1&interim_results=true&smart_format=true`.
- Auth on the server side of the proxy: header `Authorization: Token <key>`.
- Audio: raw 16-bit little-endian PCM, mono, 16,000 samples per second, sent as binary messages. The page sends 80 ms chunks (1280 samples, 2560 bytes). Browsers record at 44,100 or 48,000, so `public/pcm.js` downsamples.
- Replies: `{"type":"Results","is_final":...,"channel":{"alternatives":[{"transcript":"..."}]}}`. Other types such as `Metadata` arrive too and are ignored.
- To end a stream the page sends `{"type":"CloseStream"}`.
- Nova-3 closes an idle socket after about 12 seconds with no audio and no text message (code 1011). `{"type":"KeepAlive"}` every few seconds keeps it open. The step-2 branch sends one every 4 seconds. A running mic sends audio all the time, silence included.

**Guided pieces.**
1. `src/deepgram.js` `buildUrl`. Covered by: `proxy.test.js` "nova-3 address".
2. `src/proxy.js` `attachProxy`, wired into `src/app.js`. Covered by: `proxy.test.js` "proxy adds the key".
3. The Origin rule (with `src/access.js`) and the limits in `src/proxy.js`. Covered by: `proxy-origin.test.js` and `proxy-limits.test.js`.
4. `public/pcm.js` `toInt16` and `Downsampler`. Covered by: `pcm.test.js`.
5. `public/transcript.js` `emptyTranscript` and `applyNova`. Covered by: `transcript.test.js`.
6. `public/worklet.js`, `mic.js`, `stream.js`, `app.js`, `index.html`, `style.css`. Covered by: `mic.test.js` "public/mic.js exports startMic" and the manual check. The Microphone menu is not part of this piece (see above).
- **Attendee writes:** `applyNova` (piece 5): keep final text, replace the interim guess.

## Step 3: Keyterms

**Mission.** A Keyterms box lists words Deepgram should listen harder for. The list goes on the address at connect time, and **Apply to this stream** swaps in a new list mid-stream with a Configure message.

**Done when.** `test/keyterms.test.js` and `test/proxy.test.js` pass, with the earlier tests. Manual check: press **Start talking**, add a line such as `Pump P-205`, press **Apply to this stream**, and the status line says **Keyterms updated** with the number of active terms.

**Files.** New: `public/keyterms.js`, `public/keyterms.txt`. Changed: `src/deepgram.js`, `src/proxy.js`, `public/stream.js`, `public/app.js`, `public/index.html`, `public/style.css`.

**Contract from the tests.** `parseKeyterms(text)` drops blank lines, `#` lines and repeats (case-insensitive), and trims. `checkKeyterms(terms)` returns `{ ok, tokens, message }`, and the message mentions "tokens" when over the token limit. `estimateTokens(terms)` is exported. `public/keyterms.txt` must exist with more than 5 terms inside the limits. Each keyterm is its own `keyterm=` parameter, built with `URLSearchParams` (spaces become `+`). The proxy reads repeated `keyterm` parameters from the browser's `/stream` URL, passes on at most the first 100, and passes text messages through unchanged.

**Keep these lines in `public/keyterms.txt`.** The step 4 and step 6 tests read this file and need these tags: `Pump P-101`, `Pump P-102`, `Heat exchanger HX-204`, `Compressor K-301`, `Relief valve PSV-12B`, `Tank TK-45`, `Boiler B-7`, `Cooling tower CT-2`. The attendee may add their own lines.

**Deepgram facts.**
- `keyterm` is a query parameter that can repeat: `...&keyterm=Pump+P-101&keyterm=HX-204`.
- Mid-stream: send the text message `{"type":"Configure","keyterms":["...","..."]}`. The new list replaces the old one. Deepgram replies `{"type":"ConfigureSuccess",...,"keyterms":[...]}` echoing the active list. Verified on Nova-3 and Flux.
- The page also handles `ConfigureFailure` and shows its `description`.
- This repo checks the list against 100 terms and about 500 tokens, estimating one token per three characters. Deepgram counts differently, so a list the meter accepts can still be refused: `ConfigureFailure` mid-stream, or HTTP 400 at connect. Keep lists well under the limit, at about 400 tokens or less. The meter reads like "16 terms, about 71 of 500 tokens." and says "1 term" for one.

**Guided pieces.**
1. `public/keyterms.js` `parseKeyterms`. Covered by: `keyterms.test.js` "drops comments".
2. `estimateTokens` and `checkKeyterms`. Covered by: `keyterms.test.js` "too many terms".
3. `public/keyterms.txt`. Covered by: `keyterms.test.js` "shipped list".
4. `src/deepgram.js` `buildUrl` with `keyterms`. Covered by: `keyterms.test.js` "keyterm= setting".
5. `src/proxy.js` reads `keyterm` from the browser URL. Covered by: `proxy.test.js` "Configure works mid-stream".
6. `public/stream.js`, `public/app.js` (meter, Apply button, Configure replies), `index.html`, `style.css`. Covered by: the manual check.
- **Attendee writes:** `parseKeyterms` (piece 1), and their own extra tags in `keyterms.txt`.

## Step 4: Fill the record

**Mission.** Plain rules read the words and fill a record: equipment ID, condition, severity and note. There is no second AI model. The keyterm list teaches the rules what a tag looks like.

**Done when.** `test/extract.test.js` passes, with the earlier tests. Manual check: say "Pump P-101. Condition corroded. Severity high. Note seal weeping at the flange." and the Inspection record panel shows `P-101`, `corroded`, `high`, `seal weeping at the flange.`

**Files.** New: `public/extract.js`. Changed: `public/transcript.js` (`fullText`), `public/app.js` (`showRecord`, Clear), `public/index.html`, `public/style.css`. No server change, so a tab reload is enough.

**Contract from the tests.** Exports `extractRecord(text, vocabulary)` returning `{ id, condition, severity, note }`, `buildTagVocabulary(keyterms)` returning `prefixes` (a Set) and `words` (a Map from name to prefix, such as "heat exchanger" to "HX"), `spokenDigits(text)` and `isComplete(record)`. The page also uses `FIELDS` and `emptyRecord`, which no test checks, so check them in the browser. Everything after the word "note" is the note. Condition and severity are read only from before it. With no "note", the note is the whole text. A tag whose prefix is not in the list is never guessed. The tests check an unknown prefix. The reference learns prefixes, so `P-999` is found once any line uses `P`. Only a letter spoken after the number, such as the B in `PSV-12B`, needs the whole tag in the list. `spokenDigits` runs before the note is cut, so the note holds digits: "Pump one oh one is leaking, high severity" gives the note "Pump 101 is leaking, high severity".

**Deepgram facts.** None new. With `smart_format=true`, Nova-3 writes numbers as digits, and the tests cover the ways tags really come back: "P 101", "HX 204", "B-seven", "h x two zero four", "PSV one two b".

**Guided pieces.**
1. `spokenDigits`. Covered by: "spoken digits become numbers".
2. `buildTagVocabulary`. Covered by: "the vocabulary is learned".
3. The `CONDITIONS` and `SEVERITIES` lists of labels and regular expressions. No test can pass on these alone. Check them with a quick script, then the tests after piece 5 cover them: "the scripted phrase", "free speech".
4. `extractRecord` with the note split. Covered by: "not read from the note", and "missing pieces" once piece 5 exists.
5. Finding the ID, one test at a time with `--test-name-pattern`, from "smart formatting variations" to "a lone letter after a number". This is the longest piece. Take it slowly and do not merge its sub-steps, even when an earlier piece already made one pass.
6. `fullText`, `showRecord`, Clear. Covered by: the manual check.
- **Attendee writes:** the `SEVERITIES` list (piece 3): four labels, each with a regular expression. "major" must count as high. Warn them that a bare `/low/i` also matches "follow up", so use word boundaries such as `\blow\b`, and test a phrase like "follow up, severity high".

## Step 5: Hands-free

**Mission.** A Mode menu adds Flux. Flux decides when the speaker has finished a turn, and each `EndOfTurn` files one record into a Completed inspections table with no button press.

**Done when.** `test/flux.test.js` and `test/proxy.test.js` pass, with the earlier tests. Manual check: Mode **Hands-free (Flux)**, press **Start talking**, say a full record and stop talking. The words and record panels clear and a row appears in Completed inspections. A row missing ID, condition or severity is yellow.

**Files.** Changed: `src/deepgram.js` (`FLUX_SETTINGS`, flux branch of `buildUrl`), `src/proxy.js` (remove KeepAlive; the reference also shows "Deepgram rejected the key." on a 401), `public/transcript.js` (`applyFlux`), `public/app.js`, `public/index.html`, `public/style.css`.

**Contract from the tests.** `FLUX_SETTINGS` is exported, with string values. `model` must be the first query parameter: the proxy test matches `/v2/listen?model=flux-general-en`. `applyFlux(state, message)` returns `{ state: { transcript }, ended }`, where `ended` is the finished text or `null`. It reads `message.event`. A message with no `event` leaves the state unchanged.

**Deepgram facts.**
- Address: `wss://api.deepgram.com/v2/listen?model=flux-general-en&encoding=linear16&sample_rate=16000&eot_threshold=...&eot_timeout_ms=...` plus repeated `keyterm`. No `language`, `smart_format` or `interim_results`.
- `eot_threshold` must be 0.5 to 1.0 inclusive, and `eot_timeout_ms` 500 to 60000 inclusive. Outside that, the handshake fails with HTTP 400. The step-5 branch uses 0.8 and 3000.
- Turn events in `event`: `StartOfTurn`, `Update`, `TurnResumed`, `EagerEndOfTurn` carry the words so far in `transcript`. `EndOfTurn` carries the finished turn.
- Flux accepts only these client text messages: `CloseStream`, `ForceEndTurn`, `Configure`. **Never send KeepAlive on a Flux socket.** Flux answers with an `Error` (`UNPARSABLE_CLIENT_MESSAGE`) and closes it. The tests do not catch this, so check `src/proxy.js` by hand. Flux stayed open 20 seconds with no audio and no KeepAlive.
- `Configure` with `keyterms` works on Flux too, and `ConfigureSuccess` also reports the thresholds.

**Guided pieces.**
1. `FLUX_SETTINGS` and the flux branch of `buildUrl`. Covered by: `flux.test.js` "flux address", "allowed ranges".
2. `src/proxy.js`: stop sending KeepAlive. Covered by: the manual check (a Flux socket that dies after a few seconds means KeepAlive is still going).
3. `applyFlux`. Covered by: `flux.test.js` "a turn builds up", "TurnResumed", "messages without an event".
4. The Mode menu and Completed inspections table in `app.js` and `index.html`. Covered by: `proxy.test.js` "flux sessions" plus the manual check.
- **Attendee writes:** the two `FLUX_SETTINGS` values (piece 1). Ask them to explain what raising each one does before they pick.

## Step 6: Nova-3 vs Flux

**Mission.** A Sample clip panel plays a recording of eight inspections (clean or noisy) through the same stream as the microphone, with Nova-3 or Flux, and shows a score against the right answers.

**Done when.** `test/clip.test.js`, `test/score.test.js` and `test/wav.test.js` pass, with the earlier tests. Manual check: choose a Mode and a Clip, press **Play sample clip**, wait about a minute and a half, and a score appears, such as "Equipment tags found: 7 of 8. Fields right: 69%."

**Files.** New: `public/wav.js`, `public/clip.js`, `src/score.js`. Changed: `src/app.js` (serve `/src/score.js` to the page, since it lives outside `public/`), `src/deepgram.js` (`FLUX_SETTINGS` becomes 0.9 and 1500, and `buildUrl` takes an optional `flux` settings object), `public/app.js`, `public/index.html`, `public/style.css`. The `public/sample/` files come from the branch. `scripts/score.js` and `scripts/make-clip.js` are optional and untested. Skip them.

**Contract from the tests.** `parseWav(bytes)` returns `{ sampleRate, channels, samples }` (Int16Array), finds chunks by walking them (no fixed 44-byte header), uses the rest of the file when the data size is a placeholder, and refuses non-16-bit with a message containing "16-bit" and non-WAV with "not a WAV". `encodeWav(samples, rate)` writes a 44-byte header. `toChunks` and `playClip(samples, onChunk, { clock, signal, onProgress, trailingSilenceMs })` in `public/clip.js`: 80 ms chunks, 2 seconds of trailing silence by default, each chunk on its own due time, resolves `false` when aborted. `src/score.js` exports `groupFinals` (new record after a silence over 1.9 seconds), `finalPiece`, `noteOverlap`, `matchRecords`, `scoreRecords` and `summarize`.

**Deepgram facts.**
- Nova-3 final `Results` carry word times in `channel.alternatives[0].words[]` with `start` and `end` in seconds. `finalPiece` uses the first and last word.
- At the end of the clip, the reference sends `{"type":"Finalize"}` on Nova-3 and waits 2 seconds before scoring.
- Deepgram errors arrive as `{"type":"Error","code":"...","description":"..."}`. Show the description.
- The clip has 1.2 second pauses inside some records. At `eot_threshold` 0.8, Flux ended those records at the pause, which is why this step moves to 0.9 and 1500.

**Guided pieces.**
1. `public/wav.js`. Covered by: `wav.test.js`.
2. `public/clip.js`. Covered by: `clip.test.js`.
3. `src/score.js`, one function at a time. Covered by: `score.test.js`.
4. `src/app.js` route for `/src/score.js`, and the new `FLUX_SETTINGS`. Covered by: the manual check.
5. The Sample clip panel in `app.js` and `index.html`. Covered by: the manual check.
- **Attendee writes:** `noteOverlap` in `src/score.js` (piece 3). Then, as an experiment, they set `eot_threshold` back to 0.8, restart, play the clean clip with Flux, and compare "Records heard" with the 0.9 run.

## Step 7: Save the record

**Mission.** A Save button sends finished records to the server, which writes them to `inspections/<date>.json` and `inspections/<date>.csv`. Saving again the same day adds to the same files.

**Done when.** `test/save.test.js` and `test/save-security.test.js` pass, with the earlier tests. Manual check: use Hands-free (Flux) or the sample clip until a row appears, press the Save button (it reads **Save 1 record**, **Save 2 records** and so on, and **Save records** when nothing is waiting), and the page names the two files in `inspections/`.

**Files.** New: `src/save.js`. Changed: `src/app.js` (`/api/save`, a JSON body reader, and `createApp` options `inspectionsDir` and `now`), `public/app.js`, `public/index.html`. `inspections/` is already in `.gitignore`.

**Contract from the tests.** `src/save.js` exports `csvCell`, `toCsv`, `dayName` and `saveInspections(records, { dir, now })`, which returns `{ files, added, total }`. CSV lines end with `\r\n` and start with the header `id,condition,severity,note,saved_at`. A cell with a comma, quote or line break is quoted, with quotes doubled. A cell that starts with `=`, `+`, `-`, `@`, a tab or a carriage return could run as a formula in a spreadsheet, so it is always quoted with an apostrophe in front inside the quotes: `-2` becomes `"'-2"`, `=1+1` becomes `"'=1+1"`, and quotes inside are still doubled, so `=HYPERLINK("x")` becomes `"'=HYPERLINK(""x"")"`. Only the first character counts: `a=b` and `P-101` stay as they are. The JSON file keeps the value as it was. `dayName` uses the local date. In `createApp({ now })`, `now` is a function that returns a Date. In `saveInspections(records, { dir, now })`, `now` is a Date, so the server calls `now()` before passing it. Saved records keep only the four fields plus `saved_at` (ISO time). `POST /api/save` with `{ records: [...] }` replies 200 `{ ok, files, added, total }`. An empty or missing list and bad JSON give 400, another method 405, and a body over 1 MB gives 413. Only the app's own page may save: a request that fails `allowedOrigin(req, env)` from `src/access.js` gets 403 with `error` set to `REFUSED_PAGE` (the same rule and message as `/stream`; the test matches "The app refused this page's address" and "docs/troubleshooting.md"), and a `Content-Type` other than `application/json` gets 415. `application/json; charset=utf-8` is accepted; `text/plain`, `application/x-www-form-urlencoded` and `application/jsonp` are not. A refused save writes no files. In a Codespace, the Codespace page may save even when the `Host` arrives as `localhost`. The `Host` check from step 1 runs first, as on every route. `cleanRecord` also drops invisible format characters (Unicode category Cf, such as a zero-width space) before it trims. When today's JSON file cannot be read, the error names it as `inspections/<date>.json`, never the full path on the computer.

**Deepgram facts.** None. This step is all server and files.

**Guided pieces.**
1. `COLUMNS` and `csvCell`. Covered by: "a plain cell is left alone", and the formula tests in `save-security.test.js`.
2. `toCsv` and `dayName`. Covered by: "the CSV has a header row", "the day name".
3. `saveInspections`. Covered by: "saving writes a JSON file".
4. `/api/save` in `src/app.js`. Covered by: the three `POST /api/save` tests in `save.test.js`, and the `Content-Type`, Origin, `Host` and Codespace tests in `save-security.test.js`.
5. The Save button in `public/app.js` and `index.html`. It must send only the records that are not saved yet, so keep a count of how many were already saved and send `completed.slice(savedCount)`. If it sends everything each time, saving twice duplicates rows, and no test catches that. After a save, show "Saved N records. Open <files>". Covered by: the manual check.
- **Attendee writes:** the `COLUMNS` list and `csvCell` (piece 1).

## If you are stuck

- Run one file at a time: `node --test --test-timeout=10000 test/extract.test.js`.
- Read the failing assertion again. The tests are the contract, and the expected values are spelled out in them.
- The reference answer is `git diff origin/step-<N-1> origin/step-<N>` (in Docker, `docker compose run --rm app git diff origin/step-<N-1> origin/step-<N>`). The `origin/` names work in a fresh clone, before the attendee has visited those steps. Only look at it when the attendee asks, and explain what you show.
- If the server seems to run old code, the attendee needs to restart it: Ctrl+C, then `npm start` (in Docker, `docker compose restart app` in a second terminal).
- If the attempt is going nowhere, you may suggest restarting the step. The attendee decides. With their yes, run `npm run step <N>` to jump to the finished step, or `npm run agent <N>` to start the build again from the step before, which also works when the attendee is already on that step. Either one saves the current work to a git stash first and says so. Tell the attendee their work was saved, and that `.env` was not touched.
