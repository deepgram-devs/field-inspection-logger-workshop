# Set up in a Codespace

**What you will do on this page.** You will get the kit, add your key, and start the app. At the end, the page in your browser says **Ready** in green, and you are on step 1.

A **Codespace** is a computer that GitHub runs for you in the cloud. You use it in your web browser, so nothing is installed on your own computer. You need a free GitHub account. The **kit** is the set of files for this workshop: the app's code, these pages, and the commands that move you between steps.

The app uses Deepgram, a service that turns speech into written words (speech-to-text). It needs your API key, a secret code like a password that lets the app use your Deepgram account. Words you do not know are in the [glossary](glossary.md).

## Open your Codespace

### Create the Codespace

1. Sign in to [GitHub](https://github.com). Making an account is free.
2. Open the workshop's page on GitHub: https://github.com/deepgram-devs/field-inspection-logger-workshop. You should see a list of files and folders, with a short description of the workshop below it.
3. Find the green **Code** button. It sits just above the list of files, on the right. Click it. You should see a small box open under the button.
4. In that box, click the **Codespaces** tab.
5. Click the green **Create codespace on main** button. **main** is the name of the kit's main version. You should see a new browser tab open.
6. Wait. The new tab shows that it is setting up your Codespace. This can take a minute or two.

You should see an editor fill the tab. A list of files is on the left. A large empty area is in the middle. A panel with a terminal is at the bottom. The Codespace already holds a copy of the kit, so you do not need to download anything.

### The terminal

A **terminal** is a window where you type a command and press Enter. The computer runs the command and prints its answer in the same window. Every command on this page goes in the terminal. Copy it from the grey box, paste it into the terminal, and press Enter.

In a Codespace, the terminal is the panel at the bottom of the screen. It ends with a line where you can type. If you do not see it, open the menu with the three lines at the top left. Choose **Terminal**, then choose **New Terminal**.

To paste, press Ctrl+V (Cmd+V on a Mac). Your browser may ask once whether the page can use the clipboard. Click **Allow**.

### The project folder

A **folder** is a place that holds files. The kit lives in one folder called `field-inspection-logger-workshop`. We call it the **project folder**. A terminal is always "in" one folder at a time.

In a Codespace, a new terminal already starts in the project folder. So you can skip the `cd` command that the other setup pages use. `cd` is short for "change directory", an old word for folder.

If a command ever says it cannot find a file, the terminal is in the wrong folder. To move back into the project folder, run:

```
cd /workspaces/field-inspection-logger-workshop
```

## Get the kit ready

### Go to step 1

**npm** is a tool that runs the kit's commands. It comes with Node, the program that runs the app, and a Codespace already has both. The kit holds every step of the workshop. The **step command**, `npm run step` and a number, moves the kit to one step. In the terminal, run:

```
npm run step 1
```

You should see "You are on step 1: Server and key check." Some advice about restarting follows. You can ignore it for now, because the app is not running yet.

### Install the library the app uses

A **library** is a ready-made piece of code that an app borrows. This app uses one. To install it, run:

```
npm install
```

You should see a few lines appear. Wait until the last line is a new empty line where you can type again.

## Add your key

### Put your key in `.env`

The app reads your key from a settings file called `.env` in the project folder. You make it by copying the example file, `.env.example`. Do this only once. If you run the copy command again later, it replaces your key with an empty line.

**Make the file.** In the terminal, run:

```
cp .env.example .env
```

**Open the file.** Look in the file list on the left. Names that start with a dot, such as `.env` and `.env.example`, are usually near the top. Click `.env`. You should see it open in the editor in the middle of the screen. If you do not see `.env`, click the refresh arrow at the top of the file list.

**Add the key.** The file has a line that reads `DEEPGRAM_API_KEY=`. Paste your own key right after the equals sign, on the same line. Use no spaces and no quotes. With a made-up key of `abc123`, the line looks like this:

```
DEEPGRAM_API_KEY=abc123
```

Your real key is much longer than `abc123`.

**Save the file.** Press Ctrl+S (Cmd+S on a Mac).

Put your key only in `.env`. Never put it in `.env.example`, because that file is shared with everyone.

## Start the app and open the page

### Start the app

To start the app, run:

```
npm start
```

You should see `Inspection logger running at http://localhost:3000`. This terminal is now the app terminal. Leave it open. The app keeps running there, and the terminal stays busy.

### Open the page

A **port** is a numbered door that one program listens on. The app listens on port 3000.

A box may pop up in the bottom right corner. It says the app is available on port 3000, and it has an **Open in Browser** button. Click it. You should see the page open in a new browser tab. This is the browser tab with the page.

If you miss the box, click the **Ports** tab. It sits next to the **Terminal** tab, at the top of the bottom panel. Find port 3000 in the list. Click the globe icon next to its address.

The address of the page is not `localhost`. It is a long address that GitHub made for your Codespace. That is expected.

### See the green Ready

- The **label** at the top right of the page names the step. It says **Step 1: Server and key check**.
- The **status line** is the colored bar under the title. It says what the app is doing. It says "Checking your Deepgram key..." in grey for a moment. Then it turns green and says **Ready**.
- On a slow or blocked network, the grey line can stay for several seconds, often about 8.

Green **Ready** means the app is running and Deepgram accepted your key. You are set up. If the line turns red, read what it says and see [step 1](step-1.md).

From step 2, the browser asks to use your microphone. Choose the option that allows it for this site, such as **Allow while visiting the site** or **Allow this time**. The computer must also let your browser use the microphone. [Your microphone during the Zoom workshop](microphone-and-zoom.md) shows how on a Mac and on Windows.

Some steps need a second terminal. [Open a second terminal](#open-a-second-terminal) shows how.

## You're done when

The page says **Ready** in green and the label says **Step 1: Server and key check**.

Next, go to [step 1](step-1.md). The sections below are for later, when a step page sends you here.

## More help

Use these parts later, when a step page sends you here.
### Open a second terminal

The app terminal is busy while the app runs. Some steps ask for a second terminal. In the bottom panel, click the plus sign (**+**) at the top right of the terminal. You should see a new terminal, already in the project folder.

### Stop the app

Click in the app terminal. Press Ctrl+C. On a Mac, that is the Control key, not Cmd. The app stops, and the terminal is ready for a new command.

### Move between steps

Each step page shows how, in its **Switch to this step** part. In short:

1. Click in the app terminal and press Ctrl+C to stop the app.
2. Run the step command from the step page. For example, for step 2, run:

   ```
   npm run step 2
   ```

3. Start the app again. Run:

   ```
   npm start
   ```

4. Reload the browser tab with the page. The label at the top names the new step.

If you changed any files, the step command saves your changes before it switches, and says so. Your `.env` file is never touched, so your key stays in place.

### Restart the app

The app reads `.env` and its server files only when it starts. To restart it:

1. Click in the app terminal.
2. Press Ctrl+C. You should see a line where you can type again.
3. Type `npm start` and press Enter. You should see `Inspection logger running at http://localhost:3000`.
4. Reload the browser tab with the page.

### When you are done

GitHub stops an idle Codespace by itself after a while. To come back later, go to https://github.com/codespaces and open the one you made.

### If your work computer blocks the install

A Codespace needs no install, but a work network can still block it. You may see that github.com does not open, or the Codespace never finishes loading. Try a personal computer, or ask your IT team to allow GitHub. The host can help in the Zoom chat.

## If something goes wrong

**The status line is red and mentions the key.** Open `.env` and check the key line, as in [Put your key in `.env`](#put-your-key-in-env). Save the file. Restart the app. In the app terminal, press Ctrl+C, then run `npm start`. Then reload the page.

Anything else: see [If something breaks](troubleshooting.md).

Next: [step 1](step-1.md). Back to the [README](../README.md).
