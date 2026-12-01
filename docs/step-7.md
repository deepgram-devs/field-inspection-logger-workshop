# Step 7: Save the record

We are building a web page that listens to you talk and writes your inspection report for you.

**Step 7 of 7.** Done: steps 1 to 6. Now: step 7, Save the record. Still to come: none, this is the last step.

## So far you have

A recording plays through the page and gets a score.

## In this step you will

- Save the finished inspection records with one button.
- Open the two files the app writes.

The app writes the same inspection records to two files. Both files go in the `inspections` folder inside the project folder, and both are named for today's date. The **JSON** file keeps each value next to its name, which suits programs. The **CSV** file has one line per inspection record with commas between the values. Excel, Numbers and Google Sheets can all open it. As in step 5, Flux files each inspection record for you. Words you do not know are in the [glossary](glossary.md).

![The Completed inspections table with two rows, P-102 and HX-204, a grey Save records button, and the message Saved 2 records. Open inspections/2026-12-01.json and inspections/2026-12-01.csv in this folder.](images/step-7-done.png)
*An example after saving two records. The button turns grey until a new record is finished.*

## Switch to this step

Skip this part if the label at the top of the page already says **Step 7: Save the record**.

This step changes the server, so restarting the app matters.

**Codespace or your own computer.**

1. Click in the app terminal, the terminal where the app is running.
2. Press Ctrl+C to stop the app. On a Mac, that is Control, not Cmd.
3. Type this command and press Enter:

   ```
   npm run step 7
   ```

   You will see "You are on step 7: Save the record."
4. Type `npm start` and press Enter. You will see "Inspection logger running at http://localhost:3000".

Closed the app terminal? Open a new terminal and run `cd field-inspection-logger-workshop` (a Codespace terminal is already in the project folder). Then do steps 3 and 4 above. See [Your windows](../README.md#your-windows).

**Docker.** The app restarts by itself, so you do not stop or start it.

1. Click in your second terminal.
2. Type this command and press Enter:

   ```
   docker compose run --rm app npm run step 7
   ```

   You will see "You are on step 7: Save the record."
3. Wait about 10 seconds.

**If the page looks stuck after you switch.** The status may stay on grey "Checking your Deepgram key...", or show a strange red message. Restart the app, then reload the page:

- **Codespace or your own computer.** In the app terminal, press Ctrl+C. Type `npm start` and press Enter.
- **Docker.** In your second terminal, type `docker compose restart app` and press Enter.

If you see an error and no "You are on step" line, see [The step command shows an error](troubleshooting.md#the-step-command-shows-an-error).

**Coding agent.** Building this step yourself? Follow [Build it with your coding agent](coding-agent.md) instead.

## Do it

1. Go to the browser tab with the page and reload it. The label at the top says **Step 7: Save the record**.
2. Check that the **Mode** menu says **Hands-free (Flux)**. Click **Start talking**. Say two inspections, as in step 5, and wait after each one. Click **Stop**. You will see two rows in **Completed inspections**, and the button below them says **Save 2 records**.
3. Click **Save 2 records**. You will see "Saved 2 records. Open inspections/2026-12-01.json and inspections/2026-12-01.csv in this folder." Your file names have today's date. The button goes back to **Save records** and turns grey, because nothing is waiting to be saved.
4. Open the `inspections` folder. It is inside the project folder. You will see two files, one ending in `.json` and one ending in `.csv`.

   **Codespace.** In the file list on the left, click the `inspections` folder. If you do not see it, click the refresh arrow at the top of the file list.

   **Mac.** The app terminal is busy, so open a second terminal: click the Terminal window and press Cmd+N. Then run these two lines, one at a time. Finder opens the folder.

   ```
   cd field-inspection-logger-workshop
   open inspections
   ```

   **Windows.** Open a second PowerShell window: click the Start menu, type `PowerShell`, and click **Windows PowerShell**. Then run these two lines, one at a time. File Explorer opens the folder.

   ```
   cd field-inspection-logger-workshop
   explorer inspections
   ```

   **Docker.** Use the second terminal you already have, which is in the project folder. Run `open inspections` on a Mac or `explorer inspections` on Windows.

5. Open the `.csv` file in a spreadsheet app. You will see one row per inspection record, with the columns `id`, `condition`, `severity`, `note` and `saved_at`.

   - **Excel.** Double-click the `.csv` file. Or open Excel, click **File**, then **Open**, and choose the file.
   - **Numbers on a Mac.** Open Numbers, click **File**, then **Open**, and choose the file.
   - **Google Sheets.** Open a new sheet at https://sheets.google.com. Click **File**, then **Import**, then **Upload**, and choose the file. Menu names can change over time.
   - **Codespace.** The file is in the Codespace. Right-click the `.csv` file in the file list and choose the download option. Then open it as above.

The sample clip works too. Choose **Hands-free (Flux)**, click **Play sample clip**, and wait for it to end. It fills the table with more rows, so the button says a higher number, such as **Save 8 records**. In Docker or a Codespace, the date in the file names follows UTC. A save late in the day in the US can carry the next day's date.

In **Manual (Nova-3)** mode no inspection record is ever finished while you talk, so use **Hands-free (Flux)**. After a save, the button goes grey again until a new inspection record is finished. Saving again the same day adds the new records to the same two files. Reloading the page or playing the clip empties the table, so save the rows you want to keep first.

## You're done when

The page says "Saved" with the two file names, and the `.csv` file opens in your spreadsheet app.

## If something looks wrong

- **The Save button stays grey.** No inspection record is finished yet. Use **Hands-free (Flux)** or the sample clip, and wait for a row in the table.
- **The page says "Could not save" with "Not found" or "JSON".** The app is still running the code from the step before. Restart the app, as shown under **Switch to this step**. Reload the page, get a new record, then save. See [Save fails after switching steps](troubleshooting.md#save-fails-after-switching-steps).

Anything else: see [If something breaks](troubleshooting.md). To ask for help, follow [Asking for help](troubleshooting.md#asking-for-help). Never paste your key.

## Why it works (optional)

You can skip this part. The workshop works the same without it.

**The goal.** Keep the day's inspection records in files.

**The ideas.**

- **The page asks, the server writes.** A web page is not allowed to create files on your computer. So the page sends the records to the server, and the server writes the files. The page sends them to `/api/save`. That address is an **endpoint**: a server address that does one job.
- **JSON and CSV.** Both write the same records as text. JSON keeps each record with its field names, which suits programs. CSV is one line per record with commas between the values, which any spreadsheet app can open.
- **Saving again adds to the same files.** The files are named for today's date. Each save adds the records that are new since your last save.

**What the files look like.** Here is the start of the files from one run of the noisy sample clip with Flux. Nova-3 or the clean clip gives different text. A field Deepgram missed shows `(missing)` on the page and is empty in the file. `saved_at` is the time of the save, in UTC.

`inspections/2026-12-01.json`:

```json
[
  {
    "id": "P-102",
    "condition": "leaking",
    "severity": "medium",
    "note": "seal weeping at the dry vent.",
    "saved_at": "2026-12-01T15:21:10.020Z"
  },
  {
    "id": "HX-204",
    "condition": "fouled",
    "severity": "",
    "note": "Heat exchanger HX 204. Condition foul.",
    "saved_at": "2026-12-01T15:21:10.020Z"
  }
]
```

`inspections/2026-12-01.csv`:

```
id,condition,severity,note,saved_at
P-102,leaking,medium,seal weeping at the dry vent.,2026-12-01T15:21:10.020Z
HX-204,fouled,,Heat exchanger HX 204. Condition foul.,2026-12-01T15:21:10.020Z
,,low,"severity low, no tube side pressure drop is rising.",2026-12-01T15:21:10.020Z
```

The third CSV line has quotes around the note because the note contains a comma. The `inspections` folder is on the kit's list of private files, so it is never uploaded.

**Files to read.** Reading these files is optional, and editing them is fine here.

- `src/save.js` has `saveInspections`. It reads today's files if they exist, adds the new records, and writes both files again. `csvCell` wraps a value in quotes when it has a comma, a quote or a line break, so a spreadsheet keeps it in one cell. A value that starts with `=`, `+`, `-` or `@` also gets an apostrophe in front, such as `'-2`. The spreadsheet then shows it as text and never runs it as a formula. The `.json` file keeps the value as it was.
- `src/app.js` handles `/api/save`. It accepts records only as JSON and only from the app's own page, so another website you visit cannot write to your files.
- `public/app.js` sends the records that are not saved yet when you click the button.

**See exactly what a step changed.** You can compare a step with the one before it. In the terminal, in the project folder, run this to compare step 6 with step 7:

```
git diff origin/step-6 origin/step-7
```

**Docker:**

```
docker compose run --rm app git diff origin/step-6 origin/step-7
```

Lines starting with `+` were added in that step, and lines starting with `-` were removed. Press Q to leave the list. Each step is stored as a **branch**, a named version of the code. That is why the names end in `step-6` and `step-7`. The `origin/` in front means the copy that came from GitHub, so the command works even for steps you have not visited. Change the numbers to compare other steps.

---

Previous: [Step 6: Nova-3 vs Flux](step-6.md)

Next: build the steps yourself with [Build it with your coding agent](coding-agent.md)

Back to the [README](../README.md)
