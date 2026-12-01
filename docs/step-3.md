# Step 3: Keyterms

We are building a web page that listens to you talk and writes your inspection report for you.

**Step 3 of 7.** Done: steps 1 and 2. Now: step 3, Keyterms. Still to come: steps 4 to 7.

## So far you have

You talk and your words appear on the page.

## In this step you will

- Give Deepgram, a service that turns speech into written words (speech-to-text), a list of your equipment names, called keyterms.
- Change that list while you talk.

A **keyterm** is a word or short phrase you ask Deepgram to listen harder for. Here is an example. Your site has a heat exchanger with the tag HX-204. You put the line `Heat exchanger HX-204` in the list. When you say that tag, Deepgram now has a better chance of writing it the way you want. Words you do not know are in the [glossary](glossary.md).

![The page while listening, with the status Keyterms updated (17 active). The Keyterms box shows the start of the list, such as Pump P-101 and Heat exchanger HX-204, and the line 17 terms, about 75 of 500 tokens.](images/step-3-done.png)
*An example after you add `Pump P-205` and click Apply to this stream. The starting list has 16 terms, so the new line makes 17. It sits below the part of the box you can see.*

## Switch to this step

Skip this part if the label at the top of the page already says **Step 3: Keyterms**.

**Codespace or your own computer.**

1. Click in the app terminal, the terminal where the app is running.
2. Press Ctrl+C to stop the app. On a Mac, that is Control, not Cmd.
3. Type this command and press Enter:

   ```
   npm run step 3
   ```

   You will see "You are on step 3: Keyterms."
4. Type `npm start` and press Enter. You will see "Inspection logger running at http://localhost:3000".

Closed the app terminal? Open a new terminal and run `cd field-inspection-logger-workshop` (a Codespace terminal is already in the project folder). Then do steps 3 and 4 above. See [Your windows](../README.md#your-windows).

**Docker.** The app restarts by itself, so you do not stop or start it.

1. Click in your second terminal.
2. Type this command and press Enter:

   ```
   docker compose run --rm app npm run step 3
   ```

   You will see "You are on step 3: Keyterms."
3. Wait about 10 seconds.

**If the page looks stuck after you switch.** The status may stay on grey "Checking your Deepgram key...", or show a strange red message. Restart the app, then reload the page:

- **Codespace or your own computer.** In the app terminal, press Ctrl+C. Type `npm start` and press Enter.
- **Docker.** In your second terminal, type `docker compose restart app` and press Enter.

If you see an error and no "You are on step" line, see [The step command shows an error](troubleshooting.md#the-step-command-shows-an-error).

**Coding agent.** Building this step yourself? Follow [Build it with your coding agent](coding-agent.md) instead.

## Do it

1. Go to the browser tab with the page and reload it. The label at the top says **Step 3: Keyterms**. You will see the **Keyterms** box under **Start talking**, already filled with equipment tags. Scroll inside the box to see them all.
2. Click **Start talking**. Say: "Heat exchanger H X two oh four shows corrosion under insulation." Click **Stop**. You will see how the tag came out under **What Deepgram hears**, such as `HX-204` or `H X 204`. Note how it is written.
3. Click in the **Keyterms** box. Press Ctrl+A (Cmd+A on a Mac). Press Delete. Click **Start talking**. Say the same sentence again. Click **Stop**. You will see the second version. Compare it with the first.
4. Reload the page. You will see the starting list back in the **Keyterms** box.
5. Click **Start talking**. In the **Keyterms** box, type `Pump P-205` on a new line at the end. Click **Apply to this stream**. You will see "Keyterms updated (N active)" in the status line. N is the number of terms in use.

Your two versions may look alike. That is fine, and nothing broke. The goal is to see where the list lives and how to change it while you talk. Keyterms raise the chance a tag comes out right. They do not promise it, because your voice, microphone and room play a part too. An empty **Keyterms** box is fine as well. Deepgram then listens with no keyterms. To change the list, use the **Keyterms** box on the page. Reloading the page always puts the starting list back. Click **Stop** when you have finished.

## You're done when

While you are listening, the status line says "Keyterms updated (N active)", with the number of terms in use.

## If something looks wrong

- **Apply to this stream is grey.** It works only while you are listening. Click **Start talking** first.
- **The status says "Keyterms not updated:" or "Deepgram connection failed: Unexpected server response: 400".** The list is most likely too long. Click **Stop**. Delete the lines for tags you do not need, such as the last few. Click **Start talking** again. See [Keyterm problems](troubleshooting.md#keyterm-problems).

Anything else: see [If something breaks](troubleshooting.md). To ask for help, follow [Asking for help](troubleshooting.md#asking-for-help). Never paste your key.

## Why it works (optional)

You can skip this part. The workshop works the same without it.

**The goal.** Tell Deepgram about unusual words, both when the connection opens and while it is open.

**The ideas.**

- **Why keyterms help.** Deepgram handles ordinary English well. A tag like "HX-204" is unusual. A keyterm such as `Heat exchanger HX-204` raises the chance it comes out spelled the way you want.
- **At connect time.** When you click **Start talking**, every line in the **Keyterms** box goes onto the Deepgram address as `keyterm=...`.
- **While you talk, with a Configure message.** While you are listening, **Apply to this stream** sends Deepgram a small message, `{"type":"Configure","keyterms":[...]}`, over the open connection. Deepgram keeps the connection open and replies that it accepted the new list, naming the terms in it. The new list replaces the old one. A live test got this reply on Nova-3, the Deepgram model that writes down your words while you talk. It got the same reply on Flux, a Deepgram model that also notices when you have finished talking. Flux arrives in step 5. That test did not measure whether the new list changes the words you get back.
- **The tag is not an ID yet.** Do not expect `HX-204` in this step. Nova-3 may write "HX two zero four" or "HX-two zero four". Step 4 turns that into the ID.

**Files to read.** Reading these files is optional. Here, editing one is fine too.

- `public/keyterms.txt` is the starting list, one term per line. It opens with a few comment lines that start with `#`, which are ignored. Then come equipment tags and some damage words. This is a good file to edit with your own tags. The page reads it when it loads, so reload the page after you save it. Keep the tags that are already there, because later steps use them.
- `public/keyterms.js` has `parseKeyterms`, which drops blank lines, `#` lines and repeats. It also has `checkKeyterms`, which checks the list against 100 terms and about 500 tokens. A **token** is a small piece of a word. The line next to **Apply to this stream** shows how much of that you are using, such as `16 terms, about 71 of 500 tokens.` It counts one token for every three letters, which is only a rough guess.
- `public/app.js` sends the Configure message when you click **Apply to this stream**.

---

Previous: [Step 2: Live words](step-2.md)

Next: [Step 4: Fill the record](step-4.md)

Back to the [README](../README.md)
