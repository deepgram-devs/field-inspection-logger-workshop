# Step 1: Server and key check

We are building a web page that listens to you talk and writes your inspection report for you.

**Step 1 of 7.** Done: none yet. Now: step 1, Server and key check. Still to come: steps 2 to 7.

## So far you have

You have the kit set up and the app running, from your setup page.

## In this step you will

- Open the page in your browser.
- See Deepgram accept your API key.

**Deepgram** is a service that turns speech into written words (speech-to-text). Your **API key** is a secret code like a password that lets the app use your Deepgram account. The **label** at the top of the page names the step you are on. The **status line** is the colored bar near the top of the page that says what the page is doing. The **terminal** is the window where you type commands. Words you do not know are in the [glossary](glossary.md).

![The page with the label Step 1: Server and key check and a green status line that says Ready.](images/step-1-done.png)
*The page when Deepgram accepts your key.*

## Switch to this step

If you came here from your setup page, you are already on step 1 and the app is running. Skip to **Do it**. Use this part to come back to step 1 later.

**Codespace or your own computer.**

1. Click in the app terminal, the terminal where the app is running.
2. Press Ctrl+C to stop the app. On a Mac, that is Control, not Cmd.
3. Type this command and press Enter:

   ```
   npm run step 1
   ```

   You will see "You are on step 1: Server and key check."
4. Type `npm start` and press Enter. You will see "Inspection logger running at http://localhost:3000".

Closed the app terminal? Open a new terminal and run `cd field-inspection-logger-workshop` (a Codespace terminal is already in the project folder). Then do steps 3 and 4 above. See [Your windows](../README.md#your-windows).

**Docker.** The app restarts by itself, so you do not stop or start it.

1. Click in your second terminal.
2. Type this command and press Enter:

   ```
   docker compose run --rm app npm run step 1
   ```

   You will see "You are on step 1: Server and key check."
3. Wait about 10 seconds.

**If the page looks stuck after you switch.** The status may stay on grey "Checking your Deepgram key...", or show a strange red message. Restart the app, then reload the page:

- **Codespace or your own computer.** In the app terminal, press Ctrl+C. Type `npm start` and press Enter.
- **Docker.** In your second terminal, type `docker compose restart app` and press Enter.

If you see an error and no "You are on step" line, see [The step command shows an error](troubleshooting.md#the-step-command-shows-an-error).

## Do it

1. Go to the browser tab with the page and reload it. The label at the top says **Step 1: Server and key check**.
2. Look at the status line. You will see "Checking your Deepgram key..." in grey.
3. Wait a moment. You will see the status line turn green and say **Ready**.

There is nothing to click in this step. On a slow or blocked network, the grey line can stay for several seconds, often about 8 before it changes.

## You're done when

The status line says **Ready** in green.

## If something looks wrong

The status line turns red and says what is wrong.

![The page with the label Step 1: Server and key check and a red status line that says No key found. Put DEEPGRAM_API_KEY in the .env file.](images/step-1-red.png)
*The red status line when the app finds no key. A rejected key looks the same, with different words.*

- **"No key found. Put DEEPGRAM_API_KEY in the .env file."** Put your key in the file named `.env` and save it. Then restart the app (in the app terminal, press Ctrl+C, then run `npm start`; with Docker, run `docker compose restart app` in your second terminal). Reload the page. The usual mistakes are in [key typos](troubleshooting.md#key-typos).
- **"Deepgram rejected the key. Check for a typo or an extra space."** Copy the key again from the Deepgram console. Paste it right after the `=` in `.env`, and save. Then restart the app and reload the page. See [key problems](troubleshooting.md#key-problems).

The page checks the key only when it loads. That is why you reload the page after each fix.

Anything else: see [If something breaks](troubleshooting.md). To ask for help, follow [Asking for help](troubleshooting.md#asking-for-help). Never paste your key.

## Why it works (optional)

You can skip this part. The workshop works the same without it.

**The goal.** A small server starts, and it asks Deepgram whether your key is good.

**The ideas.**

- The app has two halves. The **server** is the part that runs in the terminal. The **page** is the part that runs in your browser. The page asks the server questions at addresses such as `/api/health`.
- The key stays on the server. It never reaches the browser.
- **Ready** means Deepgram recognized your key. It does not check what the key is allowed to do. A key made with limited permissions can still show **Ready** here.

**Files to read.** Reading these files is optional, and you can open them in any editor.

- `server.js` starts the app. It reads `.env`, then listens on port 3000. It also stops with a clear message if your Node is older than 20.12.
- `src/app.js` has `checkKey`. Look for how it asks Deepgram whether your key is good and answers the page at `/api/health`.

---

Previous: your setup page ([Codespace](setup-codespace.md), [your own computer](setup-own-computer.md) or [Docker](setup-docker.md))

Next: [Step 2: Live words](step-2.md)

Back to the [README](../README.md)
