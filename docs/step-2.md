# Step 2: Live words

We are building a web page that listens to you talk and writes your inspection report for you.

**Step 2 of 7.** Done: step 1. Now: step 2, Live words. Still to come: steps 3 to 7.

## So far you have

Your page says **Ready**, so Deepgram accepts your key.

## In this step you will

- Talk into your microphone.
- Watch your words appear while you are still talking.

**Deepgram** is a service that turns speech into written words (speech-to-text). This step uses **Nova-3**, the Deepgram model that writes down your words while you talk. The **status line** is the colored bar near the top of the page that says what the page is doing. Words you do not know are in the [glossary](glossary.md).

![The page while listening. The status says Listening and the red button says Stop. Under What Deepgram hears, the words Pump P-101. Condition corroded. are dark, and Severity high. Note seal are grey.](images/step-2-done.png)
*An example while you talk: settled words are dark, and the newest words are grey until they settle.*

## Switch to this step

Skip this part if the label at the top of the page already says **Step 2: Live words**.

**Codespace or your own computer.**

1. Click in the app terminal, the terminal where the app is running.
2. Press Ctrl+C to stop the app. On a Mac, that is Control, not Cmd.
3. Type this command and press Enter:

   ```
   npm run step 2
   ```

   You will see "You are on step 2: Live words."
4. Type `npm start` and press Enter. You will see "Inspection logger running at http://localhost:3000".

Closed the app terminal? Open a new terminal and run `cd field-inspection-logger-workshop` (a Codespace terminal is already in the project folder). Then do steps 3 and 4 above. See [Your windows](../README.md#your-windows).

**Docker.** The app restarts by itself, so you do not stop or start it.

1. Click in your second terminal.
2. Type this command and press Enter:

   ```
   docker compose run --rm app npm run step 2
   ```

   You will see "You are on step 2: Live words."
3. Wait about 10 seconds.

**If the page looks stuck after you switch.** The status may stay on grey "Checking your Deepgram key...", or show a strange red message. Restart the app, then reload the page:

- **Codespace or your own computer.** In the app terminal, press Ctrl+C. Type `npm start` and press Enter.
- **Docker.** In your second terminal, type `docker compose restart app` and press Enter.

If you see an error and no "You are on step" line, see [The step command shows an error](troubleshooting.md#the-step-command-shows-an-error).

**Coding agent.** Building this step yourself? Follow [Build it with your coding agent](coding-agent.md) instead.

## Do it

1. Go to the browser tab with the page and reload it. The label at the top says **Step 2: Live words**.
2. Put on headphones. You will see nothing change on the page. Headphones keep the Zoom audio out of your words.
3. Click **Start talking**. When the browser asks to use the microphone, allow it for this site. Chrome offers choices such as **Allow while visiting the site** or **Allow this time**. You will see the button turn red and say **Stop**, and the status say **Listening**.
4. Say: "Pump one oh one is leaking near the north valve." You will see grey words under **What Deepgram hears** turn dark: "Pump 101 is leaking near the north valve."
5. Click **Stop**. You will see **Start talking** and **Ready** again. Your words stay on the page.

The **Start talking** button stays grey until the status says **Ready**, then turns blue. Deepgram writes numbers as digits, so "one oh one" becomes 101. Your words stay on the page until you click **Start talking** again.

## You're done when

Your sentence shows in dark text under **What Deepgram hears**.

## If something looks wrong

- **The status line turns red right after you click.** The browser is blocking the microphone. Click the icon to the left of the address bar, and allow the microphone for this page. On a Mac, also open **System Settings**, then **Privacy & Security**, then **Microphone**, and switch on your browser. Then reload the page. See [microphone and page problems](troubleshooting.md#microphone-and-page-problems).
- **The status says Listening, but no words appear.** Click **Stop**. Choose another microphone in the **Microphone** menu, then try again. See [the page's Microphone menu](microphone-and-zoom.md#the-pages-microphone-menu).

Anything else: see [If something breaks](troubleshooting.md). To ask for help, follow [Asking for help](troubleshooting.md#asking-for-help). Never paste your key.

## Why it works (optional)

You can skip this part. The workshop works the same without it.

**How the pieces fit.** Your voice travels from the page, through the app's server, to Deepgram. The words come back the same way.

```
 Your browser tab           The app's server              Deepgram
 (the page)                 (runs in the app terminal)    (in the cloud)

 microphone sound  ------>  adds your key  ------------>  turns sound
                                                          into words
 shows the words   <------  passes the words back  <----
```

The key stays on the server, so the page never sees it.

**The goal.** Send your voice to Deepgram while you talk, and show its words as they come back.

**The ideas.**

- **Sending sound while you talk.** The page sends your voice to Deepgram in small slices, 80 milliseconds each, while you talk. Deepgram sends words back while you are still talking. Nothing waits for a finished recording. This kind of connection is called a **stream**.
- **WebSocket and proxy.** A WebSocket is a connection that stays open, so both sides can send messages at any time. The page opens one to our server, and our server opens one to Deepgram. That middle step is called a proxy. It adds your key on the server, so the key never reaches the page.
- **Nova-3, and interim and final results.** A **model** is the trained program that turns sound into words. Nova-3 first sends a fast first guess that can change as more sound arrives (interim). Then it sends a settled version of that stretch of speech (final). On the page, interim words are grey and final words are dark. The settled text can still have small mistakes, such as a lowercase letter or a missing period.
- **Grey words that stay grey.** If you click **Stop** in the middle of a sentence, the last grey words stay grey. Deepgram had not settled them yet when the connection closed, so no dark version arrives.

**Files to read.** Reading these files is optional, and you can open them in any editor.

- `src/deepgram.js` has `buildUrl`, which builds the Deepgram address. Look for `model: "nova-3"`, `interim_results: "true"` and `smart_format: "true"` (punctuation, capital letters, and numbers written as digits). `buildUrl` turns these into the address, such as `model=nova-3`.
- `src/proxy.js` has `attachProxy`. It passes audio from the page to Deepgram and words back, and adds your key on the way.
- `public/transcript.js` has `applyNova`, which keeps final words and swaps in the newest interim guess.

The microphone files (`public/mic.js`, `public/worklet.js`, `public/pcm.js`) turn your browser's audio into the 16,000-samples-per-second format the app asks Deepgram for. In `public/pcm.js`, `new Downsampler(48000)` makes a converter for a microphone that records 48,000 samples per second. Each `push(samples)` hands back the finished 80 millisecond pieces, 1,280 samples each, ready to send. You can skip them.

The **Microphone** menu is an extra, and the step works without it. In `public/mic.js`, `micOptions` turns the browser's list of devices into the menu entries, with **Default microphone** first. `micConstraints` asks the browser for exactly the microphone you picked. `setupMicMenu` fills the menu and remembers your pick.

---

Previous: [Step 1: Server and key check](step-1.md)

Next: [Step 3: Keyterms](step-3.md)

Back to the [README](../README.md)
