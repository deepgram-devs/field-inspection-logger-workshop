# If something breaks

**What you will do on this page.** You will find the words you see on the page or in the terminal, and follow the fix. Words you do not know are in the [glossary](glossary.md).

## Start here

Find what you see in the left column. Then follow the link. Not sure what is wrong? Start with [Restart the app](#restart-the-app).

| What you see | Where to go |
|---|---|
| The browser says the page cannot be reached, or "This site can't be reached" | [The page does not open](#the-page-does-not-open) |
| The status line is red and says "No key found. Put DEEPGRAM_API_KEY in the .env file." | [No key found](#no-key-found) |
| The status line is red and says "Deepgram rejected the key. Check for a typo or an extra space." | [Key typos](#key-typos) |
| The status line is red and says "Could not reach api.deepgram.com. Check the network." | [Deepgram cannot be reached](#deepgram-cannot-be-reached) |
| **Start talking** or **Play sample clip** stays grey, and the status line is red | [The buttons stay grey](#the-buttons-stay-grey) |
| You want to check your key without the page | [Check the key from the address bar](#check-the-key-from-the-address-bar) |
| Right after a step switch, the page looks stuck, shows "Unknown engine." or "Could not open the stream. If you just switched steps, restart the app." | [The page shows the old step](#the-page-shows-the-old-step) |
| You ran a step command and nothing seems to happen | [Nothing happens after a step command](#nothing-happens-after-a-step-command) |
| A step command prints an error and no "You are on step" line | [The step command shows an error](#the-step-command-shows-an-error) |
| `command not found: npm` or "npm is not recognized" | [Command not found](#command-not-found) |
| On Windows, an error that running scripts is disabled on this system, about `npm.ps1` | [Scripts are disabled on Windows](#scripts-are-disabled-on-windows) |
| `no configuration file provided: not found` | [No configuration file](#no-configuration-file) |
| The terminal seems frozen | [The terminal seems frozen](#the-terminal-seems-frozen) |
| `Error: listen EADDRINUSE: address already in use` | [Port 3000 is already in use](#port-3000-is-already-in-use) |
| The app stops right away with a line about `PORT` or `HOST` | [The app will not start](#the-app-will-not-start) |
| Docker is not running, or the log says `exited with code 143 (restarting)` | [Docker problems](#docker-problems) |
| The saved file has the next day's date | [The saved file has the next day's date](#the-saved-file-has-the-next-days-date) |
| The status line turns red right after you click **Start talking** | [The microphone is blocked](#the-microphone-is-blocked) |
| The status says **Listening**, but no words appear | [No words appear](#no-words-appear) |
| "Keyterms not updated:" or "Deepgram connection failed: Unexpected server response: 400" | [Keyterm problems](#keyterm-problems) |
| The status line says "Deepgram error:" and a message | [The status says "Deepgram error"](#the-status-says-deepgram-error) |
| The equipment ID in the **Inspection record** stays `(waiting)` or is wrong | [The record has the wrong equipment ID](#the-record-has-the-wrong-equipment-id) |
| "This address is not allowed." or "The app refused this page's address." | [The app refuses your own page](#the-app-refuses-your-own-page) |
| A row in **Completed inspections** is yellow with `(missing)`, or one inspection became two rows | [Flux ends a turn too late or too early](#flux-ends-a-turn-too-late-or-too-early) |
| The Save button stays grey | [The Save button stays grey](#the-save-button-stays-grey) |
| "Could not save:" and a message | [Save fails after switching steps](#save-fails-after-switching-steps) |
| Something else | [Asking for help](#asking-for-help) |

## Asking for help

Ask in the Zoom chat. Copy these into your message:

- the red text from the status line on the page, if there is any
- the last 10 lines of the app terminal, where the app runs
- which way you run the kit: Codespace, your own computer, or Docker

Never paste your key, and never paste the contents of `.env`. You can also run the step command for the step the host is on and carry on from there.

## Restart the app

The app reads `.env` and its server files only when it starts. The page checks the key only when it loads, so reload it after a restart.

**Codespace or your own computer.**

1. Click in the app terminal.
2. Press Ctrl+C to stop the app. On a Mac, that is the Control key, not Cmd.
3. Run `npm start`. Wait for `Inspection logger running at http://localhost:3000`.
4. Reload the browser tab with the page.

**Docker.** After a step switch, the app restarts by itself. Wait about 10 seconds, then reload the page. If the page still looks wrong, or you changed `.env`:

1. In your second terminal, run `docker compose restart app`.
2. Reload the page.

### The page shows the old step

The label at the top changes as soon as you reload, even before the app restarts. So the label does not tell you whether the restart happened. If the app still runs the old step, you may see:

- the red message "Could not open the stream. If you just switched steps, restart the app."
- the red message "Unknown engine."
- a status stuck on grey "Checking your Deepgram key...", with every button grey
- keyterms that seem ignored, or a Save that fails

**A simple rule.** Right after a step switch, if the page looks stuck, shows a strange message, or nothing works, [restart the app](#restart-the-app).

If the label still names the old step, reload with Ctrl+Shift+R (Cmd+Shift+R on a Mac). Still old? Run the step command again, such as `npm run step 4` (Docker: `docker compose run --rm app npm run step 4`). Read the line that starts with `You are on step`. Then restart the app.

## Key problems

### No key found

1. Check that `.env` is in the project folder. If it is missing, run `cp .env.example .env`. Run it only when the file is missing, because it replaces whatever is in `.env`.
2. Open `.env`, as your setup page shows: [Codespace](setup-codespace.md), [your own computer](setup-own-computer.md) or [Docker](setup-docker.md). Paste your key right after `DEEPGRAM_API_KEY=`.
3. Save the file.
4. [Restart the app](#restart-the-app) and reload the page.

### Key typos

"Deepgram rejected the key." means the key in `.env` is not right. Check for these, fix the line, save, then [restart the app](#restart-the-app):

- The line says `DEEPGRAM_API_KEY=` twice, such as `DEEPGRAM_API_KEY=DEEPGRAM_API_KEY=abc123`, or has an extra word in front, such as `export DEEPGRAM_API_KEY=abc123`. The line must start with `DEEPGRAM_API_KEY=` and then go straight into the key.
- Part of the key is missing because it was not fully selected when you copied it. The console shows a key only once. If you cannot copy it again, make a new key in the Deepgram console under **API Keys**.
- There is a space, a line break or quote marks around or inside the key.
- The line starts with `#`. That turns the line into a comment the app ignores. Delete the `#`.
- The key went into `.env.example` instead of `.env`.
- The file is called `.env.txt`. Notepad and TextEdit can add `.txt` when you use Save As. Use the commands on your setup page to make and open the file, and save with Ctrl+S or Cmd+S.
- The file was not saved, or the app was not restarted after saving.

### Deepgram cannot be reached

"Could not reach api.deepgram.com." means the app cannot get to Deepgram.

1. Check your internet connection.
2. A work network or VPN may block Deepgram. Try another network, or ask your IT team.
3. [Restart the app](#restart-the-app) and reload the page.

### The buttons stay grey

**Start talking** and **Play sample clip** stay grey until the status says **Ready**. If the status line is red, it says why. Fix the key first, as in [step 1](step-1.md).

If the status stays on grey "Checking your Deepgram key..." right after a step switch, the key is fine. [Restart the app](#restart-the-app).

### Check the key from the address bar

Add `/api/health` to the end of the page's address. On your own computer or in Docker, that is http://localhost:3000/api/health. The page shows `{"ready":true}`. If the key is not accepted, it shows `{"ready":false,"reason":"..."}` with the same words as the red status line. **Ready** means Deepgram recognizes the key. It does not check what the key is allowed to do.

## Terminal problems

### The page does not open

Most often the app is not running.

1. Find the app terminal and look at its last lines.
2. If you can type there, the app has stopped. In the project folder, run `npm start`. With Docker, run `docker compose up --watch`.
3. Wait for `Inspection logger running at http://localhost:3000`.
4. Reload the browser tab with the page.

If the app terminal is gone, open a new terminal and run `cd field-inspection-logger-workshop` first. In a Codespace, open the page from the **Ports** tab, as your [setup page](setup-codespace.md) shows. The page opens only in a browser on the same computer as the app.

### Nothing happens after a step command

The step command prints its lines in a few seconds. It can take longer when it says "Getting step-N from GitHub...". If nothing appears, check where you typed:

- **In the app terminal while the app runs.** Press Ctrl+C there first (Control, not Cmd, on a Mac). Then run the step command again.
- **In the browser.** Click in the terminal and type the command there.
- **With Docker, in the app terminal.** Use your second terminal.

### The step command shows an error

When it works, it prints "You are on step N: <label>." and some advice about restarting. When it fails, it prints one line about what went wrong. The usual ones:

- "Git is not installed on this computer, so the step script cannot switch steps." Install git as your setup page shows, or use Docker or a Codespace.
- "Could not find step-N, here or on GitHub. Check your internet connection and run this again."
- "Give one step number from 1 to 7". Check the number you typed.
- "This folder is not a git repository". The kit was downloaded as a ZIP. Get it with `git clone`, as your setup page shows.

For any other line, copy it into the Zoom chat. See [Asking for help](#asking-for-help).

**The step command says it saved your changes.** That is expected when you had changed any files. It set them aside before switching, so nothing is lost, and the new step starts clean. Your `.env` and your saved inspections are never touched. It also prints how to get the changes back. If you want them back, ask in the Zoom chat.

### Command not found

`command not found: npm`, or "npm is not recognized".

- **Docker.** You copied the plain command. Every step page also shows the Docker form, which starts with `docker compose run --rm app`. Use that one.
- **Not Docker.** Node is not installed. See [Set up on your own computer](setup-own-computer.md).
- **The terminal says the app needs Node 20.12 or newer.** Your Node is too old. Install a current version from nodejs.org, or use a Codespace or Docker. Run `node -v` to see your version.

### Scripts are disabled on Windows

PowerShell shows an error about `npm.ps1` and running scripts being disabled on this system.

1. Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.
2. Type `Y` if it asks.
3. Run your command again.

### No configuration file

`no configuration file provided: not found` means the terminal is not in the project folder. Run `cd field-inspection-logger-workshop`, then try again.

### The terminal seems frozen

It may be running the app. A terminal that runs the app stays busy until you stop it. Open a second terminal for other commands. Your setup page shows how.

### Port 3000 is already in use

The terminal prints a line that starts with `Error: listen EADDRINUSE: address already in use`, and the app stops. Or Docker says the port is already allocated. A **port** is a numbered door that one program listens on. Another program is already using port 3000, often a second copy of this app.

1. Find the other terminal window that runs the app. A Docker copy can run while you also ran `npm start`.
2. Press Ctrl+C there. With Docker, then run `docker compose down`.
3. Can't find it? Run the app on port 3001: `PORT=3001 npm start` on a Mac or in a Codespace, or `$env:PORT=3001; npm start` on Windows. Then open http://localhost:3001.

If the terminal says `PORT must be a number from 1 to 65535`, the number has a typo, such as the letter O in place of a zero. Type it again.

### The app will not start

The app stops right away and prints one of these lines. `<value>` or `<reason>` shows what it found.

- `PORT must be a number from 1 to 65535. You have PORT=<value>. Remove it or fix it in .env.`
- `HOST must be an address of this computer, such as 127.0.0.1. You have HOST=<value>, which cannot be found. Remove it or fix it in .env.`
- `Error: the app could not start: <reason>. Check PORT and HOST in .env.`

You do not need a `PORT` or `HOST` line for the workshop.

1. Open `.env`. Your setup page shows how.
2. Find the line that starts with `PORT=` or `HOST=`. Delete it, or correct the value.
3. Save the file and start the app again.

A line that starts with `Error: listen EADDRINUSE` is a different problem: see [Port 3000 is already in use](#port-3000-is-already-in-use).

## Docker problems

- **Docker is not installed or not running.** `docker: command not found` or "not recognized" means Docker Desktop is not installed. "cannot connect to the Docker daemon" (the part of Docker that runs containers) or "error during connect" means it is not running. Open Docker Desktop and wait until the bottom left says **Engine running**.
- **Docker Desktop asks you to sign in or accept terms.** Do that the first time it opens. Then wait for **Engine running**.
- **`docker compose up --watch` shows little for a minute.** The first start downloads and prepares everything. You will see lines starting with `app-1`. Wait for `Inspection logger running at http://localhost:3000`. Later starts are quick.
- **The log says `exited with code 143 (restarting)`.** That is normal after a step switch. Wait a few seconds, then reload the page.
- **`--watch` is not recognized.** Your Docker Desktop is too old. Update it. Until then, start with `docker compose up`, and after each step switch run `docker compose restart app` in a second terminal.
- **How to stop the app.** Click in the app terminal and press Ctrl+C. Then run `docker compose down`.

**On Linux, Docker leaves files you cannot edit.** This applies only to Linux. Docker runs as root, the all-powerful account on Linux, so some files end up owned by root. Your editor or git then says "Permission denied". In the project folder, run this. `sudo` runs a command as root and asks for your password.

```
sudo chown -R $USER: .
```

### The saved file has the next day's date

In Docker or a Codespace, the date in the file names follows a clock on UTC. A save in a US evening can land in the next day's file.

## Microphone and page problems

### The microphone is blocked

The status line turns red right after you click **Start talking**. The red text is the browser's own reason, such as "Permission denied" or "Not supported". It may not mention the microphone.

1. Click the icon to the left of the address bar. Allow the microphone for this page, then reload.
2. Let the computer allow your browser, as below.
3. Still failing? From step 6 on, play the sample clip. It needs no microphone.

#### The microphone on a Mac

Open **System Settings**, then **Privacy & Security**, then **Microphone**. Switch on your browser. If the Mac asks you to quit and reopen the browser, do that.

#### The microphone on Windows

1. Open Settings: click the Start menu, then **Settings**.
2. Search for "Microphone privacy settings" and open it.
3. Switch on microphone access, and access for desktop apps. The names differ between Windows 10 and 11.
4. Reload the page and click **Start talking**. When the browser asks, allow it for this site. Chrome offers choices such as **Allow while visiting the site** or **Allow this time**.

More help is in [Your microphone during the Zoom workshop](microphone-and-zoom.md).

### No words appear

1. Click **Stop**.
2. Check that the page's **Microphone** menu, if your page has one, shows the microphone you expect. [Check which microphone each app uses](microphone-and-zoom.md#check-which-microphone-each-app-uses) shows how.
3. Check that the microphone is not muted.
4. Click **Start talking** and say a full sentence.
5. Read the status line for a message from Deepgram.

### Other microphone messages

- **The microphone is in use by another app.** The red reason is something like "Could not start audio source". Close other apps that use the microphone, except Zoom, then reload. See [What the page shows when the microphone fails](microphone-and-zoom.md#what-the-page-shows-when-the-microphone-fails).
- **"The microphone you picked is not connected, so the page is using the default microphone."** The microphone chosen in the **Microphone** menu is unplugged or off. Plug it back in, click **Stop**, and pick it again.
- **"Cannot read properties of undefined (reading 'getUserMedia')".** The browser allows the microphone only on a safe address. Open the app at http://localhost:3000, not an IP address or a computer name.
- **Words appear that you did not say.** The microphone hears the Zoom call. Use headphones.
- **Words are garbled or missing with a Bluetooth headset.** See [Bluetooth headsets](microphone-and-zoom.md#bluetooth-headsets).
- **The page does not open on another device, such as your phone.** That is on purpose. The app answers only on the computer it runs on, so no one else on your network can use your key.

### The Save button stays grey

The Save button works only when a finished inspection record is waiting. Until then it reads **Save records** and stays grey.

1. Choose **Hands-free (Flux)**, or play the sample clip.
2. Wait for a row in **Completed inspections**. The button then reads **Save 1 record** or a higher number.

After a save, it goes grey again until a new record is finished.

### Keyterm problems

- **The status line is red and mentions a limit.** It says "N terms is over the limit of 100." or "About N tokens is over the limit of 500." A **token** is a small piece of a word. Remove some lines from the **Keyterms** box. The stream keeps the old list. The page's token count is a rough guess and can be lower than Deepgram's, so stay at about 400 tokens or less.
- **"Keyterms not updated:" followed by a reason.** Read it. If it mentions a limit, shorten the list first. Clicking **Stop** then **Start talking** sends the same list again, and Deepgram refuses it with "Deepgram connection failed: Unexpected server response: 400". For any other reason, click **Stop**, then **Start talking**, to use the list from the box.
- **"Deepgram connection failed: Unexpected server response: 400" when you click Start talking.** Deepgram refused the list, most often because it is too long. Remove some lines and click **Start talking** again.
- **A term seems ignored.** Check that its line does not start with `#`, and does not repeat another line in any capitalization.
- **Your starting list seems ignored right after a step switch.** [Restart the app](#restart-the-app).

### The record has the wrong equipment ID

The page learns tag names from the **Keyterms** box. A tag whose letters are already in the list, such as `P-103`, needs no line of its own, because `Pump P-101` already teaches the letter `P`.

1. **The ID stays `(waiting)`.** Look in the **Keyterms** box for a line with your tag's letters. If there is none, type the tag on a new line, as written on the equipment, such as `Valve V-9`.
2. While you talk, click **Apply to this stream**, so Deepgram listens for it too.
3. If you emptied the box in step 3, reload the page to get the list back.
4. **The ID is wrong or flickers.** Deepgram may have heard the digits differently, such as `P-1` for `P-101`. Say the tag slowly: the letter, then each digit, such as "P, one, zero, one".

### The status says "Deepgram error"

The status line says "Deepgram error:" and then a message. Deepgram sent an error while you talked or while the clip played. Read the message. A bad key shows up earlier: the page says "Deepgram rejected the key" as soon as it loads, and the buttons stay grey.

### Save fails after switching steps

The page says "Could not save" with a message about "Not found" not being valid JSON. That is how Chrome words it. Other browsers word it differently, so look for "Not found" or "JSON". The app is still running the code from the step before.

1. [Restart the app](#restart-the-app) and reload the page. Reloading empties the table, so the rows from before are gone.
2. Get a new record with Flux or the sample clip, then click the Save button.

**"Could not save" with another message.** Read it. It comes from the server. The app terminal may show more.

### The app refuses your own page

The app answers only pages it knows are yours, so that no other website can use your key. It knows `localhost` and `127.0.0.1`, `[::1]` when you start the app with `HOST=::1`, and, in a Codespace, the Codespace's own address. A tunnel or another computer's name can be refused.

When it refuses, **Start talking** turns the status red with: "The app refused this page's address. This can happen in a Codespace or behind a tunnel. See "The app refuses your own page" in docs/troubleshooting.md." On step 7, Save says the same. The app terminal shows a line that starts with `Refused a stream`. Restarting does not fix it.

**Before you change anything, read this.** The two settings below let another address use the app. Anything you add there can use your Deepgram key and spend your credit. Add only an address that you own and trust, such as your own Codespace. Never add an address that someone else gives you, even in the workshop chat. Never use a public tunnel, because anyone on the internet could then reach the app. Ask the host before you use either setting.

**The page says "This address is not allowed."** The app does not know the name in the address bar. With the host's OK, add a line to `.env` with that name, without `https://` and without the port. For example, for a computer called `lab-pc`:

```
ALLOWED_HOSTS=lab-pc
```

**Start talking or Save says the app refused this page's address.** With the host's OK, copy the address from the browser's address bar. Keep the part from `https://` up to the end of the name and port, and stop at the next `/`. Add it to `.env` on a new line. For example:

```
ALLOWED_ORIGINS=https://my-codespace-3000.app.github.dev
```

The address must start with `https://` or `http://`. A value without it, such as `my-codespace-3000.app.github.dev`, is ignored. A `*` does not work either. When the app starts, it prints a line that starts with `Warning:` for each value it cannot use. To list more than one, put commas between them. Save the file, [restart the app](#restart-the-app), and reload the page.

### Flux ends a turn too late or too early

This fix means editing the file `src/deepgram.js`, which sets how patient Flux is. You can ask the host to do it.

1. Open the file. **Codespace:** click `src`, then `deepgram.js`, in the file list. **Mac:** in a terminal in the project folder, run `open -e src/deepgram.js`. **Windows:** run `notepad src\deepgram.js` there.
2. Find the line that starts with `export const FLUX_SETTINGS`. In step 5 it looks like `{ eot_threshold: "0.8", eot_timeout_ms: "3000" }`. In step 6 and step 7 it looks like `{ eot_threshold: "0.9", eot_timeout_ms: "1500" }`.
3. **Flux never ends a turn.** Lower a number, keeping the quotes. In step 5, try `eot_threshold` 0.7, or `eot_timeout_ms` 2000. In step 6 and step 7, try 0.8, or 1000. Background noise can make Flux slower to decide.
4. **Flux ends a turn in the middle of a record.** Raise a number. In step 5, try `eot_threshold` 0.9. In step 6 and step 7, try 0.95. Raising `eot_timeout_ms` helps too.
5. Keep `eot_threshold` between 0.5 and 1.0 and `eot_timeout_ms` between 500 and 60000. Otherwise Deepgram refuses the connection and the page says `Deepgram connection failed: Unexpected server response: 400`.
6. Save, then [restart the app](#restart-the-app). In Docker, the app restarts by itself when you save this file.

Back to the [README](../README.md).
