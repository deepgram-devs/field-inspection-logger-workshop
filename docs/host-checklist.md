# Host checklist

**What you will do on this page.** You will prepare and run the workshop on Zoom, one step at a time. This page is for the host. Attendees do not need it.

## Before the session

- Read the [README](../README.md) and the step pages, so you know what each step shows.
- Know the setup pages: [Codespace](setup-codespace.md), [your own computer](setup-own-computer.md) and [Docker](setup-docker.md). The kit works the same way in each.
- Start one Codespace and one Docker copy yourself, and get to the green **Ready** in each. The first Docker start can take a minute or more.
- Ask each attendee to make a Deepgram API key in the Deepgram console before the day, and to check that their account has credit.
- Ask attendees to bring headphones. Send them [Your microphone during the Zoom workshop](microphone-and-zoom.md).
- Pin the kit's GitHub link in the Zoom chat: https://github.com/deepgram-devs/field-inspection-logger-workshop
- Keep [If something breaks](troubleshooting.md) open in a browser tab.

## At the start

Run a two-minute microphone check.

1. Ask everyone to join muted and stay muted.
2. Ask everyone to open the page and wait for the green **Ready**.
3. Ask them to type Ready in the Zoom chat when it shows.
4. At step 2, ask everyone to click **Start talking** and say one sentence.
5. Ask anyone whose words do not appear to read [Your microphone during the Zoom workshop](microphone-and-zoom.md).

Remind people never to paste their key in the Zoom chat.

Share these links in the Zoom chat:

- The event page: https://workshops.deepgram.com/events/levelup-lab-2026-12-10
- The web guide, with the same steps as the kit: https://workshops.deepgram.com/events/field-inspection-logger

## During each step

**What to say.** Name the step and its label, such as **Step 3: Keyterms**. Point to its page. Near its top, a progress line shows people which steps are done and which are still to come. Walk through its **Do it** part. Attendees can skip the **Why it works (optional)** part.

**Check before you move on.** Point to **You're done when** before moving on. Each step page has that section right after **Do it**. It holds one line that people can see on their page, such as a green **Ready**. That line is the shared checkpoint for the room. Ask people to type done in the Zoom chat when their page matches it. Anyone who is not there yet can catch up with the step command for the next step.

**Moving to the step.** Everyone runs the step command for the step you are on, such as `npm run step 3`. Docker users run `docker compose run --rm app npm run step 3`. Then they restart the app and reload the page. Docker restarts the app by itself, so Docker users only reload. Check that the label at the top matches.

**Common stalls.** Each has a fix in [If something breaks](troubleshooting.md).

- "Deepgram rejected the key" or "No key found": see [Key problems](troubleshooting.md#key-problems).
- The red line or the label still shows the old step: see [Restart the app](troubleshooting.md#restart-the-app).
- `command not found: npm` from a Docker user: they copied the plain command. Point them to the Docker form.
- A blocked microphone, or words they did not say: see [Microphone and page problems](troubleshooting.md#microphone-and-page-problems).
- Port 3000 is already in use: see [Port 3000 is already in use](troubleshooting.md#port-3000-is-already-in-use).
- Flux splits one record into two rows at step 5: ask them to say the record in one steady breath.

**When someone falls behind.** They run the step command for the step you are on, even if their own step is not working. That moves them to the finished code for that step. If they had changed any files, the step command sets the changes aside, so nothing is lost.

**When a microphone will not work.** From step 6, the sample clip needs no microphone. Before that, they can follow your demo and try again after the break.

## Zoom tips

- Ask people to stay muted while they test the page, and to unmute only when you ask.
- For the sample clip at step 6, share the browser tab with sound turned on, and tick **Play out loud** on the page.
- Wear headphones yourself, so your own page does not write down the attendees' voices.
- Ask for the red text from the page and the last 10 lines of the terminal when someone asks for help in the chat.

## At the end

- Remind everyone that the kit stays on GitHub. They can run any step again later.
- At step 7, show where **Save** writes the day's records: a JSON file and a CSV file in the `inspections` folder of the project. Any spreadsheet app can open the CSV file.
- Codespace users: GitHub stops an idle Codespace by itself. They can reopen it at https://github.com/codespaces.
- Tell people where to ask questions after the session.
