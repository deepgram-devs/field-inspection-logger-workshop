# Field inspection logger workshop

In this workshop you build a web page that listens to you talk and writes your inspection report for you.

![The finished page. The Inspection record shows P-101, corroded, high and seal weeping at the flange. The Completed inspections table has two rows, and a message says Saved 2 records with the names of a JSON file and a CSV file.](docs/images/finished-app.png)
*The page you will have at the end of the workshop, after saving two records.*

The page uses **Deepgram**, a service that turns speech into written words (speech-to-text). This is the kit for the [LevelUp Build Lab](https://workshops.deepgram.com/events/levelup-lab-2026-12-10) on December 10, 2026, 7:00 to 9:00 AM PT, on Zoom. The host will say which step to be on. Setup takes about 15 minutes, so do it before the workshop if you can. You do not need to be a developer. Every command is written out for you to copy. Words you do not know are in the [glossary](docs/glossary.md).

The same steps are also on the web as a [guide](https://workshops.deepgram.com/events/field-inspection-logger). It is the same content, so read whichever is easier. The commands run in this kit.

## What you will have at the end

- A page that writes down your words as you talk.
- A record that fills in by itself: equipment ID, condition, severity and a note.
- Two files of the day's inspections you can open in a spreadsheet.

## What you need

**A Deepgram API key.** An **API key** is a secret code like a password that lets the app use your Deepgram account. To get one:

1. Go to the [Deepgram console](https://console.deepgram.com). Sign up, or sign in.
2. Open **API Keys**. Click **Create a New API Key**, and give it any name.
3. Copy the key right away. Keep it somewhere private, such as a note on your computer. The console shows it only once. If you lose it, make a new one. Never paste the key into the Zoom chat.

**A computer with a microphone,** a current Chrome, Edge or Firefox browser, and headphones. Without headphones, the page also writes down the Zoom audio. Your computer must let the browser use the microphone. [Your microphone during the Zoom workshop](docs/microphone-and-zoom.md#let-the-computer-allow-your-browser) shows how on a Mac and on Windows.

## Pick how to run it

Each way ends with the same page and the same steps. Not sure? Pick the Codespace. A **terminal** is a window where you type commands.

| Way | Good for you if | Setup page |
|---|---|---|
| GitHub Codespace | You would rather not install anything, or your work laptop is locked down. Everything runs in your browser. You need a free GitHub account. | [Set up in a Codespace](docs/setup-codespace.md) |
| Your own computer | You have git and Node, or can install them. Both are free and both are required. | [Set up on your own computer](docs/setup-own-computer.md) |
| Docker | Docker Desktop and git are already on your computer. git is required. You do not install Node. | [Set up with Docker](docs/setup-docker.md) |

**Work computer blocks installs?** If git, Node or Docker will not install or start, use the Codespace or a personal computer, or ask your IT team. A ZIP download of the kit does not work with the step command.

## Your windows

- **The app terminal.** The terminal where the app is running. It stays busy while the app runs.
- **A second terminal.** Another terminal window, for other commands. Your setup page shows how to open one.
- **The browser tab with the page.** Where you click, talk and read the status.

## The steps

| Step | After this step |
|---|---|
| [Step 1: Server and key check](docs/step-1.md) | The page says **Ready** in green. Deepgram accepts your key. |
| [Step 2: Live words](docs/step-2.md) | You talk and your words appear on the page. |
| [Step 3: Keyterms](docs/step-3.md) | The page listens harder for your equipment names. |
| [Step 4: Fill the record](docs/step-4.md) | The page fills in an inspection record from what you say. |
| [Step 5: Hands-free](docs/step-5.md) | You stop talking and the record files itself. |
| [Step 6: Nova-3 vs Flux](docs/step-6.md) | A recording plays through the page and gets a score. |
| [Step 7: Save the record](docs/step-7.md) | A button saves the day's records to files. |

## Where to start

Open your setup page from the table above. It ends on step 1. Then follow the host, one step page at a time. Fell behind? Switch to the step the host is on, and you get the finished code for that step. You can skip each page's **Why it works (optional)** part.

## If something goes wrong

Start with [If something breaks](docs/troubleshooting.md). It covers the page not opening, a rejected key, a blocked microphone and the page showing the old step. It also covers [the app not starting](docs/troubleshooting.md#the-app-will-not-start) and [the app refusing your own page](docs/troubleshooting.md#the-app-refuses-your-own-page). Still stuck? Ask in the Zoom chat. Copy the red text from the page and the last 10 lines of the app terminal. Never paste your key.

## More

- [Glossary](docs/glossary.md): plain meanings for the words used in this kit.
- [Build it with your coding agent](docs/coding-agent.md): build each step with an AI coding tool, such as Claude Code, Cursor or Copilot.
- [Your microphone during the Zoom workshop](docs/microphone-and-zoom.md): headphones, muting, and picking the right microphone.
- [Host checklist](docs/host-checklist.md): for the person running the workshop.
