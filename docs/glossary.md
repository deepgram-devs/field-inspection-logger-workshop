# Glossary

**What you will do on this page.** Look up a word you do not know. Each word has a plain meaning, and the words are in alphabetical order.

**API key.** A secret code, like a password, that lets this app use Deepgram on your account. You make one in the Deepgram console. It lives in the `.env` file and stays on the server.

**App.** The field inspection logger you run in this workshop. It has two parts: the server in the terminal and the page in your browser.

**Branch.** A named version of the code. Each step of this workshop is stored as a branch, such as `step-3`. The step command moves you between them.

**Clone.** To download a full copy of a repo with git, the step that gets you the kit. `git clone` makes a new folder on your computer that holds the kit.

**Codespace.** A computer that GitHub runs for you in the cloud. You use it through your web browser, so nothing is installed on your own computer.

**Container.** A sealed box that holds an app and everything it needs to run, so it works the same on any computer.

**CSV.** "Comma-separated values." A text file with one line per record and commas between the values. Any spreadsheet app can open it.

**Ctrl+C.** Holding the Control key and pressing C. In a terminal, it stops the program that is running there, such as the app. On a Mac, this is the Control key, not Cmd.

**Deepgram.** A service that turns speech into written words (speech-to-text). The app sends your voice to Deepgram and shows the words it sends back.

**Default microphone.** The microphone the browser uses unless you choose another. The page uses it unless you pick another one in its **Microphone** menu, which the finished kit has from step 2. You can change the default in the browser's settings or the computer's sound settings.

**Docker.** A program that runs apps inside containers. Docker Desktop is the version for Mac and Windows.

**End of turn.** The moment Flux decides you have finished speaking. In this app, each end of turn files one record.

**Endpoint.** An address on a server that does one job, such as `/api/health`, which reports whether your key works, or `/api/save`, which saves records.

**`.env`.** The settings file in the project folder that holds your Deepgram key. Only you see it. The kit never uploads it, and the step command never changes it.

**Flux.** A Deepgram model that also notices when you have finished talking. The page uses it from step 5, in **Hands-free (Flux)** mode.

**Folder.** A place that holds files, the same thing you see in Finder on a Mac or File Explorer on Windows. Some tools call it a directory.

**git.** A free program that keeps every version of a project's files. It downloads the kit, and the step command uses it to move between steps. You type `git clone` once, on your setup page, to get the kit. After that, the step command runs git for you. The optional parts of some pages show other git commands, such as `git diff`.

**Hidden file.** A file whose name starts with a dot, such as `.env`. Finder on a Mac does not show these unless you press Cmd+Shift+period.

**Image.** In Docker, the saved recipe for a container: everything the app needs, packed and ready. Docker builds it the first time you run the kit, which is why the first start is slow.

**Inspection record.** One inspection report: the equipment ID, its condition, the severity and a note. The page fills one in from what you say, in the **Inspection record** panel. A step page may call it a record for short.

**Inspection report.** What an inspector writes down about one piece of equipment. In this kit, each report is an inspection record.

**Interim and final results.** Deepgram first sends a fast first guess at your words that can change as you keep talking (interim, shown grey). Then it sends a settled version (final, shown dark).

**JSON.** A way of writing data as text that keeps each value next to its name, such as `"severity": "high"`. Programs read it easily.

**Keyterm.** A word or short phrase you ask Deepgram to listen harder for, such as an equipment tag like `Heat exchanger HX-204`.

**Kit.** All the workshop's files in one place: the app, its tests, these pages and the sample clips. You get it from GitHub on your setup page.

**Label (at the top of the page).** The text at the top of the page that names the step, such as **Step 3: Keyterms**. After you switch steps and reload, it names the new step.

**Library.** A ready-made piece of code that an app borrows. This app uses one, called `ws`, and `npm install` downloads it.

**localhost.** The name a computer uses for itself. http://localhost:3000 means "the app on this computer, on port 3000."

**Log.** The lines a program prints in the terminal while it runs. In Docker, each line of the app's log starts with `app-1`.

**Mode.** The menu on the page that picks how the page listens. **Hands-free (Flux)** files each record when you stop talking. **Manual (Nova-3)** works like step 4. It fills in the record while you talk and adds no rows to the table. The finished kit has it from step 5.

**Model.** The trained program that turns sound into words. Nova-3 and Flux are two Deepgram models.

**Node.** The program that runs this app's server. On your own computer, this kit needs version 20.12 or newer. You do not need it with Docker or a Codespace.

**Nova-3.** The Deepgram model that writes down your words while you talk. Steps 2 to 4 use it, and later steps call it **Manual (Nova-3)**.

**npm.** A tool that comes with Node. It downloads the libraries an app needs and runs short named commands, such as `npm start` and `npm run step 3`.

**Page.** The part of the app that runs in your browser: the buttons, the words and the record you see.

**Port.** A numbered door on a computer that one program listens on. This app listens on port 3000.

**Progress line.** A line near the top of each step page, such as **Step 3 of 7.** It says which steps are done and which are still to come.

**Project folder.** The folder called `field-inspection-logger-workshop` that holds the kit. Run every command from inside it.

**Proxy.** A go-between. Our server passes audio from the page to Deepgram and words back, and adds your key on the way so the browser never sees it.

**Record.** One inspection report: the equipment ID, its condition, the severity and a note. Short for inspection record.

**Reload.** Loading the page again in your browser. Click the round arrow next to the address bar, or press Ctrl+R (Cmd+R on a Mac).

**Repo.** Short for repository. The place that holds a project's files and their history. The workshop's repo is on GitHub.

**Restart.** Stopping the app and starting it again, so it reads `.env` and its server files fresh. Each setup page shows how.

**Run (a command).** Typing a command in the terminal and pressing Enter. Each setup page shows how to open a terminal and paste a command.

**Sample clip.** A recording of eight spoken inspections that comes with the kit, in a clean version and a noisy version. From step 6 on, you can play it in place of your microphone.

**Score.** From step 6, the result the page shows after the sample clip ends. It says how many equipment tags Deepgram heard right and how many fields came out right.

**Server.** The part of the app that runs in the terminal. It serves the page, holds your key, and talks to Deepgram.

**Speech-to-text.** Technology that turns spoken words into written text. Deepgram provides it in this workshop.

**Stash.** Where git sets your changed files aside. When the step command switches steps, it saves any changes you made in a stash first, so nothing is lost.

**Status line.** The line under the page's title that says what the app is doing. It says **Ready** in green when all is well, **Listening** while you talk, and a red message when something is wrong.

**Step command.** `npm run step` followed by a step number, such as `npm run step 3`. It moves the kit to that finished step. With Docker, it is `docker compose run --rm app npm run step 3`.

**Stream.** Sending audio a little at a time while it is happening, instead of waiting for a finished recording. Deepgram sends words back the same way.

**sudo.** A Linux and Mac command that runs another command with full control of the computer. It asks for your password. Only the Linux fix in troubleshooting uses it.

**Terminal.** A window where you type commands and press Enter. On a Mac, the app is called Terminal. On Windows, this workshop uses PowerShell, a different program that does the same job. In a Codespace, it is the panel at the bottom of the screen.

**Test.** A small program that checks the code does what it should. `npm test` runs them all and prints `fail 0` when everything passes.

**Token.** A small piece of a word. Deepgram limits a keyterm list to about 500 tokens.

**Turn.** One stretch of speech by one person, from when they start talking until they stop.

**WebSocket.** A connection between two programs that stays open, so both sides can send messages at any time. This app uses them to stream audio from the page, through our server, to Deepgram, and to send the words back.

Back to the [README](../README.md).
