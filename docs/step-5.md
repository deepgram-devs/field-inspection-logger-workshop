# Step 5: Hands-free

We are building a web page that listens to you talk and writes your inspection report for you.

**Step 5 of 7.** Done: steps 1 to 4. Now: step 5, Hands-free. Still to come: steps 6 and 7.

## So far you have

The page fills in an inspection record from what you say.

## In this step you will

- Switch the page to Flux.
- Say whole inspections without touching a button.
- See each finished inspection record land in a table.

Until now, Nova-3 did the listening. **Flux** is a Deepgram model that also notices when you have finished talking. A **turn** is one stretch of talking by one person, from when you start until you stop. When Flux decides your turn is over, the page files the inspection record by itself. Words you do not know are in the [glossary](glossary.md).

![The page while listening in Hands-free (Flux) mode, with a red Stop button and greyed Mode and Microphone menus. The Inspection record shows (waiting), and the Completed inspections table has two rows, P-101 and P-102, neither yellow.](images/step-5-done.png)
*What you are aiming for: two full rows. While **Stop** shows, the **Mode** and **Microphone** menus are greyed. They come back when you click **Stop**.*

## Switch to this step

Skip this part if the label at the top of the page already says **Step 5: Hands-free**.

**Codespace or your own computer.**

1. Click in the app terminal, the terminal where the app is running.
2. Press Ctrl+C to stop the app. On a Mac, that is Control, not Cmd.
3. Type this command and press Enter:

   ```
   npm run step 5
   ```

   You will see "You are on step 5: Hands-free."
4. Type `npm start` and press Enter. You will see "Inspection logger running at http://localhost:3000".

Closed the app terminal? Open a new terminal and run `cd field-inspection-logger-workshop` (a Codespace terminal is already in the project folder). Then do steps 3 and 4 above. See [Your windows](../README.md#your-windows).

**Docker.** The app restarts by itself, so you do not stop or start it.

1. Click in your second terminal.
2. Type this command and press Enter:

   ```
   docker compose run --rm app npm run step 5
   ```

   You will see "You are on step 5: Hands-free."
3. Wait about 10 seconds.

**If the page looks stuck after you switch.** The status may stay on grey "Checking your Deepgram key...", or show a strange red message. Restart the app, then reload the page:

- **Codespace or your own computer.** In the app terminal, press Ctrl+C. Type `npm start` and press Enter.
- **Docker.** In your second terminal, type `docker compose restart app` and press Enter.

If you see an error and no "You are on step" line, see [The step command shows an error](troubleshooting.md#the-step-command-shows-an-error).

**Coding agent.** Building this step yourself? Follow [Build it with your coding agent](coding-agent.md) instead.

## Do it

1. Go to the browser tab with the page and reload it. The label at the top says **Step 5: Hands-free**.
2. Check that the **Mode** menu, next to the **Microphone** menu, says **Hands-free (Flux)**. Then click **Start talking**. You will see the button say **Stop** and the status say **Listening**. The **Mode** and **Microphone** menus turn grey while you listen.
3. Say: "Pump P-101. Condition corroded. Severity high. Note seal weeping at the flange." Then stop talking and wait a few seconds. You will see the words under **What Deepgram hears** clear, and every **Inspection record** field go back to `(waiting)`. A new row appears in **Completed inspections**.
4. Say: "Pump one oh two. Condition leaking. Severity medium. Note seal weeping at the drive end." Then wait. You will see a second row.
5. Click **Stop**. You will see **Start talking** and **Ready** again. Both rows stay in the table.

You do not click anything between inspections. Flux writes numbers as words, such as "Pump one zero two". The inspection record still turns them into digits. **Clear** empties the words and record panels, and the rows stay. Rows stay in the table until you reload the page. In the **Mode** menu, **Manual (Nova-3)** brings back the step 4 behavior, and it adds no rows.

## You're done when

**Completed inspections** has two rows, `P-101` and `P-102`, and neither row is yellow.

## If something looks wrong

- **A row is yellow with `(missing)` in a cell, or one inspection became two rows.** Flux ended your turn at a pause. Say the whole inspection in one steady breath, with background noise down. The host can make Flux more patient: see [Flux ends a turn too late or too early](troubleshooting.md#flux-ends-a-turn-too-late-or-too-early).
- **The Mode menu does nothing.** It is locked while the page is listening. Click **Stop** first.

Anything else: see [If something breaks](troubleshooting.md). To ask for help, follow [Asking for help](troubleshooting.md#asking-for-help). Never paste your key.

## Why it works (optional)

You can skip this part. The workshop works the same without it.

**The goal.** Let Flux decide when an inspection record is finished.

**The ideas.**

- **Flux.** A Deepgram speech-to-text model built for conversation. Nova-3 sends back words. Flux sends back words and also decides when the speaker has finished.
- **Turn and end of turn.** Flux sends messages while a turn goes on (`StartOfTurn`, `Update`, `TurnResumed`). It sends `EndOfTurn` when it decides you are done. The page treats each `EndOfTurn` as one finished inspection record.
- **Stopping in the middle.** If you click **Stop** in the middle of an inspection, Flux never sends `EndOfTurn` for it. That unfinished record is not added to the table.
- **Patience settings.** `eot_threshold` ("end of turn threshold") is how sure Flux must be that you are done. A higher value waits longer and cuts you off less. Deepgram accepts 0.5 to 1.0. `eot_timeout_ms` ends the turn after that many milliseconds of silence, however sure Flux is. Deepgram accepts 500 to 60000.

**Files to read.** Reading these files is optional. Editing the settings is fine here, and [Flux ends a turn too late or too early](troubleshooting.md#flux-ends-a-turn-too-late-or-too-early) shows how.

- `src/deepgram.js`. Find `FLUX_SETTINGS` and the `if (engine === "flux")` block in `buildUrl`. Flux lives at `/v2/listen` with the model `flux-general-en`. Nova-3 is at `/v1/listen`.
- `public/transcript.js`. Find `applyFlux`. It keeps the words of the turn in progress. On `EndOfTurn` it hands back the finished words.

In step 5, `FLUX_SETTINGS` is `eot_threshold` 0.8 and `eot_timeout_ms` 3000. Step 6 changes them to 0.9 and 1500, and step 7 keeps those values.

---

Previous: [Step 4: Fill the record](step-4.md)

Next: [Step 6: Nova-3 vs Flux](step-6.md)

Back to the [README](../README.md)
