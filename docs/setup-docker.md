# Set up with Docker

**What you will do on this page.** You will get the kit, add your key, and start the app. At the end, the page in your browser says **Ready** in green, and you are on step 1.

**Docker** runs an app inside a **container**, a sealed box with everything the app needs already inside it. With Docker you do not install Node. You do need **git**, a free program that downloads the kit.

The app uses Deepgram, a service that turns speech into written words (speech-to-text). It needs your API key, a secret code like a password that lets the app use your Deepgram account. Words you do not know are in the [glossary](glossary.md).

## Open a terminal

A **terminal** is a window where you type a command and press Enter. The computer runs the command and prints its answer in the same window. Every command on this page goes in a terminal. Copy it from the grey box, paste it into the terminal, and press Enter.

<details>
<summary>Mac</summary>

Press Cmd+Space. Type `Terminal`. Press Enter. To paste, press Cmd+V.

</details>

<details>
<summary>Windows</summary>

Click the Start menu. Type `PowerShell`. Click **Windows PowerShell**. To paste, right-click inside the window or press Ctrl+V.

</details>

## Check that git is installed

You need git on this route. Do this check first. In the terminal, run:

```
git --version
```

- **Good result.** It prints a version number, such as `git version 2.39.5`. Go on to the next part.
- **Mac, a box pops up.** It asks to install the command line developer tools. Click **Install**, wait for it to finish, and run `git --version` again.
- **Windows, "not recognized".** Install git from [git-scm.com](https://git-scm.com) with the default choices. Close the terminal, open a new one, and run `git --version` again.

### If your work computer blocks the install

Work computers sometimes block new programs. You may see that git or Docker is still "not found". The installer may ask for an admin password you do not have, or github.com may not open. Then use a [Codespace](setup-codespace.md), which needs no install. A personal computer works too, or ask your IT team. A ZIP download of the kit does not work, because the step command needs git. The host can help in the Zoom chat.

## Start Docker Desktop

Docker Desktop is the Docker program for Mac and Windows. It must be open the whole time the app runs.

1. If Docker Desktop is not installed, get it from [docker.com](https://www.docker.com/products/docker-desktop/) and install it.
2. Open Docker Desktop.
3. The first time it opens, it may ask you to accept its terms or to sign in. Do that.
4. Wait until the bottom left of the Docker Desktop window says **Engine running**.

Leave Docker Desktop open for the whole workshop.

## Get the kit

A **folder** is a place on your computer that holds files. It is the same thing you see in Finder on a Mac or File Explorer on Windows. A terminal is always "in" one folder at a time. A new terminal starts in your home folder.

You will run two commands, one at a time. The first one downloads the kit into a new folder called `field-inspection-logger-workshop`, inside your home folder. We call it the **project folder**. Run:

```
git clone https://github.com/deepgram-devs/field-inspection-logger-workshop.git
```

The second one moves the terminal into the project folder. `cd` is short for "change directory", an old word for folder. Run:

```
cd field-inspection-logger-workshop
```

Every time you open a new terminal for this workshop, run that `cd` command first. A command may say `no configuration file provided: not found`. That means the terminal is not in the project folder, and `cd` is the fix.

## Go to step 1

The kit holds every step of the workshop. The **step command** moves the kit to one step. In the terminal, run:

```
docker compose run --rm app npm run step 1
```

The first time, Docker downloads what it needs, so this can take a few minutes. It prints a line such as `added 1 package`. Then it prints "You are on step 1: Server and key check." and some advice about restarting. You can ignore that advice for now, because the app is not running yet.

## Put your key in `.env`

The app reads your key from a settings file called `.env` in the project folder. You make it by copying the example file, `.env.example`. Do this only once. If you run the copy command again later, it replaces your key with an empty line.

**Make the file.** In the terminal, run:

```
cp .env.example .env
```

**Open the file and add the key.**

<details>
<summary>Mac</summary>

To open the file in TextEdit, run:

```
open -e .env
```

</details>

<details>
<summary>Windows</summary>

To open the file in Notepad, run:

```
notepad .env
```

</details>

The file has a line that reads `DEEPGRAM_API_KEY=`. Paste your own key right after the equals sign, on the same line. Use no spaces and no quotes. With a made-up key of `abc123`, the line looks like this:

```
DEEPGRAM_API_KEY=abc123
```

Your real key is much longer than `abc123`.

Press Ctrl+S (Cmd+S on a Mac) to save. Then close the editor.

Put your key only in `.env`. Never put it in `.env.example`. The kit keeps `.env` on your computer, while `.env.example` is shared with everyone.

## Start the app

To start the app, run:

```
docker compose up --watch
```

You will see several lines that start with `app-1`, and lines such as `Watch enabled`. The first time, it can sit for a minute or more with little new on the screen. The line you wait for is:

```
app-1  | Inspection logger running at http://localhost:3000
```

Leave this terminal open. The app keeps running there, and this terminal stays busy.

## See the green Ready

In your browser, go to http://localhost:3000

The app opens only on this computer, so no one else on your network can use your key.

- The **label** at the top of the page names the step. It says **Step 1: Server and key check**.
- The **status line** under the title says what the app is doing. It says "Checking your Deepgram key..." in grey for a moment. Then it turns green and says **Ready**.
- On a slow or blocked network, the grey line can stay for several seconds, often about 8.

Green **Ready** means the app is running and Deepgram accepted your key. You are set up. If the line turns red, read what it says and see [step 1](step-1.md).

## Open a second terminal

While the app runs, the first terminal is busy. We call it the app terminal. Every other command, such as moving to a new step, goes in a second terminal. Open it now, so it is ready.

<details>
<summary>Mac</summary>

Click the Terminal window so it is in front. Press Cmd+N. You should see a new Terminal window. You can also click **Shell** in the menu bar, then **New Window**, then the first item in the list. Opening Terminal again with Cmd+Space only brings the busy window forward, so use one of these instead.

</details>

<details>
<summary>Windows</summary>

Click the Start menu. Type `PowerShell`. Click **Windows PowerShell** again. This opens a new window.

</details>

In the new window, move into the project folder first. Run:

```
cd field-inspection-logger-workshop
```

## You're done when

The page says **Ready** in green and the label says **Step 1: Server and key check**.

Next, go to [step 1](step-1.md). The sections below are for later, when a step page sends you here.

## More help

Use these parts later, when a step page sends you here.

### Hidden files on a Mac

Files whose names start with a dot are hidden in Finder. If you look for `.env` in Finder and do not see it, press Cmd+Shift+period to show hidden files. The `open -e .env` command avoids the problem.

### Move between steps

Every step page shows the Docker form of each command. Run it in your second terminal. For example, for step 2, run:

```
docker compose run --rm app npm run step 2
```

It prints:

> You are on step 2: Live words.
> The app restarts by itself in a few seconds. You may see a line that says exited with code 143. That is normal.
> Wait about 10 seconds, then reload the page. If the page still shows the old step, run docker compose restart app in a second terminal.

In the app terminal you will see `exited with code 143 (restarting)`. It means Docker stopped the app and is starting it again with the new step.

If you changed any files, the step command saves your changes before it switches, and says so. It also says which step to go back to before you get them back. It gives the exact command to use: `git stash pop`, or `git stash pop --index` when some changes were staged. Your `.env` file is never touched, so your key stays in place.

### Restart the app

The app reads `.env` and its server files only when it starts. Docker restarts it by itself after a step switch. The page may still show the old step, or you may have changed `.env`. Then run this in your second terminal:

```
docker compose restart app
```

Then reload the page.

### Stop the app

When you are done for the day, click in the app terminal. Press Ctrl+C. On a Mac, that is the Control key, not Cmd. Then run:

```
docker compose down
```

This frees port 3000 for the next time. To start again later, open a terminal and run `cd field-inspection-logger-workshop`. Then run `docker compose up --watch`.

## If something goes wrong

**The status line is red and mentions the key.** Open `.env` and check the key line, as in [Put your key in `.env`](#put-your-key-in-env). Save the file. Restart the app. In your second terminal, run `docker compose restart app`. Then reload the page.

Anything else: see [If something breaks](troubleshooting.md).

Next: [step 1](step-1.md). Back to the [README](../README.md).
