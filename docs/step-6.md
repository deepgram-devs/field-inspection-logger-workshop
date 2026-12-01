# Step 6: Nova-3 vs Flux

We are building a web page that listens to you talk and writes your inspection report for you.

**Step 6 of 7.** Done: steps 1 to 5. Now: step 6, Nova-3 vs Flux. Still to come: step 7.

## So far you have

You stop talking and the inspection record files itself.

## In this step you will

- Play a recording of eight inspections through the page.
- Get a score for how well Flux or Nova-3 heard them.

**Nova-3 and Flux, in plain words.** Nova-3 writes down everything you say. It does not decide when an inspection is over. With your microphone, Nova-3 adds no rows, and you click **Clear** between records. With the clip, the page starts a new record at any long pause. Flux notices on its own when you finish a turn, which is one stretch of talking. Each finished turn becomes a row in the table. This step plays the same recording to either one, so you can compare them.

The **sample clip** is a recording that comes with the kit. You do not need your microphone for this step, so the **Microphone** menu does not matter here. Words you do not know are in the [glossary](glossary.md).

![The Sample clip panel with the Noisy clip chosen. Under Play sample clip, the score says Flux, noisy clip. Equipment tags found: 7 of 8. Fields right: 84%. Records heard: 8 of 8.](images/step-6-done.png)
*An example score. Your numbers will differ from the example, and from run to run.*

## Switch to this step

Skip this part if the label at the top of the page already says **Step 6: Nova-3 vs Flux**.

**Codespace or your own computer.**

1. Click in the app terminal, the terminal where the app is running.
2. Press Ctrl+C to stop the app. On a Mac, that is Control, not Cmd.
3. Type this command and press Enter:

   ```
   npm run step 6
   ```

   You will see "You are on step 6: Nova-3 vs Flux."
4. Type `npm start` and press Enter. You will see "Inspection logger running at http://localhost:3000".

Closed the app terminal? Open a new terminal and run `cd field-inspection-logger-workshop` (a Codespace terminal is already in the project folder). Then do steps 3 and 4 above. See [Your windows](../README.md#your-windows).

**Docker.** The app restarts by itself, so you do not stop or start it.

1. Click in your second terminal.
2. Type this command and press Enter:

   ```
   docker compose run --rm app npm run step 6
   ```

   You will see "You are on step 6: Nova-3 vs Flux."
3. Wait about 10 seconds.

**If the page looks stuck after you switch.** The status may stay on grey "Checking your Deepgram key...", or show a strange red message. Restart the app, then reload the page:

- **Codespace or your own computer.** In the app terminal, press Ctrl+C. Type `npm start` and press Enter.
- **Docker.** In your second terminal, type `docker compose restart app` and press Enter.

If you see an error and no "You are on step" line, see [The step command shows an error](troubleshooting.md#the-step-command-shows-an-error).

**Coding agent.** Building this step yourself? Follow [Build it with your coding agent](coding-agent.md) instead.

## Do it

1. Go to the browser tab with the page and reload it. The label at the top says **Step 6: Nova-3 vs Flux**. You will see a new **Sample clip** panel.
2. Find the **Mode** menu near the top of the page, next to the **Microphone** menu and the **Start talking** button. In the **Mode** menu, choose **Hands-free (Flux)**. In the **Clip** menu, choose **Noisy (steady hiss, like a plant floor)**. You will see both menus show your choices.
3. Click **Play sample clip**. You will see "Playing" with a percentage. The words appear under **What Deepgram hears**, the panel below the **Keyterms** box, as if you were talking. With Flux, rows appear in **Completed inspections** at the bottom of the page.
4. Wait for the clip to end. It takes about a minute and a half. You will see a score under the button.

The score in the picture reads like this:

- **Equipment tags found: 7 of 8.** The page found seven of the eight equipment IDs.
- **Fields right: 84%.** Of all the IDs, conditions, severities and notes, 84% came out right.
- **Records heard: 8 of 8.** The page made one record per inspection. More than 8 means it split one or heard noise. Fewer means some were merged or missed.

Your numbers will differ from the example, and from run to run. Higher is better.

Try **Manual (Nova-3)** or **Clean (quiet room)** and compare. Playing a clip empties the **Completed inspections** table first. Clicking **Start talking** while the clip plays stops the clip, and no score appears. To let the Zoom room hear the clip, tick **Play out loud (so a Zoom share with sound carries it)**. Then share the browser tab in Zoom with sound turned on.

## You're done when

A score appears under **Play sample clip**.

## If something looks wrong

- **The clip ended but no score shows yet.** Wait for "Finishing the last record..." to clear. The score appears a couple of seconds after the clip ends.
- **Every ID in the table is empty.** The **Keyterms** box is empty. Reload the page to bring back the starting list. Reloading also throws away any edits you made to the list.

Anything else: see [If something breaks](troubleshooting.md). To ask for help, follow [Asking for help](troubleshooting.md#asking-for-help). Never paste your key.

## Why it works (optional)

You can skip this part. The workshop works the same without it.

**The goal.** Measure how well each model hears the same recording.

**Reading the score.** The example score above shows the format. The comparison further down holds measured runs, such as a Flux, noisy, keyterms on run at 69%.

- A tag counts as found when any heard record has that ID.
- ID, condition and severity are right when they match the answer sheet.
- A note is right when at least 80% of its words came through.
- "Fields right" is the share of all 32 answers (8 records with 4 fields each).
- "Records heard: 9 of 8" usually means Flux cut an inspection in two, or heard noise as an extra turn. Flux can also run two inspections into one row, so read the **Completed inspections** table too.

**The ideas.**

- **A recording makes a fair test.** The page sends the recording to Deepgram in 80 millisecond slices at normal speed. That is exactly the way it sends your microphone. Every run hears the same audio, so you can compare settings.
- **Signal to noise.** How much louder the speech is than the background, measured in decibels (dB). The noisy clip has pink noise, a steady hiss, mixed in at 10 dB signal to noise.
- **Nova-3 and Flux split records differently.** Flux decides when each turn ends, so with Flux a row appears each time a turn ends. Nova-3 has no turns. Instead, the page starts a new record at any silence longer than 1.9 seconds. With Nova-3, the rows appear when the clip finishes.

**Files to read.** Reading these files is optional, and editing them is fine here.

- `src/score.js`. Read the comments above `groupFinals`, `matchRecords` and `scoreRecords`.
- `src/deepgram.js`. `FLUX_SETTINGS` is now `eot_threshold` 0.9 and `eot_timeout_ms` 1500. Some records in the clip have a 1.2 second pause inside them, and at 0.8 Flux ended those records at the pause.

The clips are `public/sample/clean.wav` and `public/sample/noisy.wav`. A WAV file is an audio file. The right answers are in `public/sample/expected.json`. `public/wav.js` and `public/clip.js` read the file and send it in slices. You can skip those.

**Keyterms on and off.** On the page, the **Keyterms** box does two jobs. It tells Deepgram what to listen for. It also teaches the rules from step 4 what a tag looks like. If you empty the box, IDs can no longer be found at all. To compare only Deepgram's listening, run the comparison below. It turns keyterms off for Deepgram but still uses the list to read tags.

**Compare every combination at once.** Running this is optional. It needs your key in `.env` and takes about a minute and a half. It opens 8 connections to Deepgram at the same time. An account with a low limit on connections at once may refuse some of them. In the terminal, run:

```
node scripts/score.js
```

**Docker:**

```
docker compose run --rm app node scripts/score.js
```

Here are the results of two real runs, laid out the way the script prints them. Where the runs gave different numbers, the row shows the range:

```
engine  clip   keyterms  records      tags found   field accuracy  id          condition   severity    note
------  -----  --------  -----------  -----------  --------------  ----------  ----------  ----------  ---------
Nova-3  clean  off       8 of 8       7 of 8       94%             88%         100%        100%        88%
Nova-3  clean  on        8 of 8       8 of 8       97%             100%        100%        100%        88%
Nova-3  noisy  off       7 to 8 of 8  6 of 8       81 to 91%       75%         88 to 100%  88 to 100%  75 to 88%
Nova-3  noisy  on        7 to 8 of 8  7 to 8 of 8  84 to 97%       88 to 100%  88 to 100%  88 to 100%  75 to 88%
Flux    clean  off       10 of 8      7 of 8       84%             88%         100%        75%         75%
Flux    clean  on        10 of 8      8 of 8       88%             100%        100%        75%         75%
Flux    noisy  off       9 of 8       5 of 8       50%             50%         50%         63%         38%
Flux    noisy  on        9 of 8       7 of 8       69%             88%         75%         63%         50%
```

In both runs, keyterms helped both models find more tags on both clips. Flux on the noisy clip was the weakest row. Scores vary from run to run, and the noisy clip varies most. The Nova-3 noisy rows moved by ten points or more between runs. Expect the same pattern, with your own numbers.

**Rebuilding the clips (after the workshop).** The clips are already in `public/sample/`, so nobody needs to make them. `scripts/make-clip.js` builds them with Deepgram text-to-speech. Then it uses the free tool ffmpeg to mix in the pink noise at 10 dB. It needs your key and ffmpeg installed on your own computer, so it has no Docker form. In the terminal, run:

```
node scripts/make-clip.js
```

---

Previous: [Step 5: Hands-free](step-5.md)

Next: [Step 7: Save the record](step-7.md)

Back to the [README](../README.md)
