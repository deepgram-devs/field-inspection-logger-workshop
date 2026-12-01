# Step 4: Fill the record

We are building a web page that listens to you talk and writes your inspection report for you.

**Step 4 of 7.** Done: steps 1 to 3. Now: step 4, Fill the record. Still to come: steps 5 to 7.

## So far you have

The page listens harder for your equipment names.

## In this step you will

- Say an inspection out loud.
- Watch the page fill in the inspection record: equipment ID, condition, severity and a note.

An **inspection record** is one inspection report: the equipment ID, its condition, the severity and a note. Deepgram writes down what you say. Then a small set of plain rules on the page reads those words and fills in the record. The same words always give the same inspection record. Words you do not know are in the [glossary](glossary.md).

![Under What Deepgram hears, the sentence Pump P-101. Condition corroded. Severity high. Note seal weeping at the flange. The Inspection record below shows Id P-101, Condition corroded, Severity high and Note seal weeping at the flange.](images/step-4-done.png)
*The inspection record filled in from one spoken sentence.*

## Switch to this step

Skip this part if the label at the top of the page already says **Step 4: Fill the record**.

**Codespace or your own computer.**

1. Click in the app terminal, the terminal where the app is running.
2. Press Ctrl+C to stop the app. On a Mac, that is Control, not Cmd.
3. Type this command and press Enter:

   ```
   npm run step 4
   ```

   You will see "You are on step 4: Fill the record."
4. Type `npm start` and press Enter. You will see "Inspection logger running at http://localhost:3000".

Closed the app terminal? Open a new terminal and run `cd field-inspection-logger-workshop` (a Codespace terminal is already in the project folder). Then do steps 3 and 4 above. See [Your windows](../README.md#your-windows).

**Docker.** The app restarts by itself, so you do not stop or start it.

1. Click in your second terminal.
2. Type this command and press Enter:

   ```
   docker compose run --rm app npm run step 4
   ```

   You will see "You are on step 4: Fill the record."
3. Wait about 10 seconds. Reloading the page is enough this time.

**If the page looks stuck after you switch.** The status may stay on grey "Checking your Deepgram key...", or show a strange red message. Restart the app, then reload the page:

- **Codespace or your own computer.** In the app terminal, press Ctrl+C. Type `npm start` and press Enter.
- **Docker.** In your second terminal, type `docker compose restart app` and press Enter.

If you see an error and no "You are on step" line, see [The step command shows an error](troubleshooting.md#the-step-command-shows-an-error).

**Coding agent.** Building this step yourself? Follow [Build it with your coding agent](coding-agent.md) instead.

## Do it

1. Go to the browser tab with the page and reload it. The label at the top says **Step 4: Fill the record**. You will see a new **Inspection record** panel. Every field shows `(waiting)`.
2. Click **Start talking**. Say: "Pump P-101. Condition corroded. Severity high. Note seal weeping at the flange." Read "Pump P-101" as you would read it aloud: "pump, P, one oh one". You will see the **Inspection record** show `P-101`, `corroded`, `high` and `seal weeping at the flange.` Fields not found yet show `(waiting)`.
3. Click **Clear**. You will see the words clear and every record field go back to `(waiting)`. The page keeps listening.
4. Say: "Pump one oh one is leaking, high severity." You will see `P-101`, `leaking` and `high`. The note holds the whole sentence, `Pump 101 is leaking, high severity.`, because you did not say "note".
5. Click **Stop**. You will see **Start talking** and **Ready** again.

The inspection record is rebuilt every time the words change, so it can change while you talk. It settles when the words settle.

**If it hears the wrong digits.** Say the tag more slowly: the letter, then each digit, such as "P, one, zero, one". Then check **What Deepgram hears**.

The page holds one inspection record at a time. Click **Clear** between records, or the second one piles into the first one's note. Step 5 does this for you. Nothing is saved yet.

## You're done when

The **Inspection record** shows `P-101`, `corroded`, `high` and `seal weeping at the flange.`

## If something looks wrong

- **The ID stays `(waiting)`.** The page knows a tag only if its letters start a tag in the **Keyterms** box, such as `P` in `Pump P-101`. Look in the box for a line with your tag's letters. If there is none, type the tag on a new line, such as `Valve V-9`. Click **Apply to this stream**, then say the inspection again. If you emptied the box in step 3, reload the page. See [The record has the wrong equipment ID](troubleshooting.md#the-record-has-the-wrong-equipment-id).
- **The condition or severity is empty.** Use one of the words the page knows. Conditions: corroded, leaking, cracked, vibrating, worn, loose, overheating, damaged, fouled or normal. Severities: critical, high, medium or low. Saying "condition" and "severity" before them helps.

Anything else: see [If something breaks](troubleshooting.md). To ask for help, follow [Asking for help](troubleshooting.md#asking-for-help). Never paste your key.

## Why it works (optional)

You can skip this part. The workshop works the same without it.

**The goal.** Turn the words into a filled-in inspection record, using plain rules.

**The ideas.**

- **Plain rules read the words.** Deepgram turns your voice into words. Then a small file of rules looks for a tag, a condition word and a severity word. There is no second AI model, so the same words always give the same inspection record. That is also why the rules can be tested without a microphone.
- **The keyterm list teaches the rules what a tag looks like.** A **keyterm** is a word or short phrase you ask Deepgram to listen harder for. From the line `Pump P-101`, the rules learn that `P` starts a tag and that "pump" means `P`. So "pump one oh one" becomes `P-101`. `Pump P-103` works too, with no line of its own. A tag whose letters match no line in the list, such as `V-9`, is left out.

**Files to read.** Open `public/extract.js`. Reading it is optional, and editing it is fine here.

- `spokenDigits` turns "one oh one" into "101".
- `buildTagVocabulary` learns tag prefixes and names from the keyterm list.
- `CONDITIONS` and `SEVERITIES` are lists of labels and patterns. A pattern like `/corrod|corrosion|rust/i` is a **regular expression**, a short description of text to look for. This is where to add your own words.
- `extractRecord` puts it together. Everything after the word "note" becomes the note. Condition and severity are read only from before it.

In `public/app.js`, `showRecord` calls `extractRecord` each time new words arrive.

**See the rules work with no microphone.** `test/extract.test.js` checks the rules. A **test** is a small program that checks the code does what it should. Use a second terminal and run `cd field-inspection-logger-workshop` first (not needed in a Codespace). Or use the app terminal after you press Ctrl+C. Then run:

```
npm test
```

**Docker:**

```
docker compose run --rm app npm test
```

A line that says `fail 0` near the end means everything passed.

---

Previous: [Step 3: Keyterms](step-3.md)

Next: [Step 5: Hands-free](step-5.md)

Back to the [README](../README.md)
