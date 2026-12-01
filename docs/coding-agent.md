# Build it with your coding agent

**What you will do on this page.** You will build each step yourself, with an AI coding agent as your guide. This path is optional. If you would rather use the ready-made steps, you can skip this page.

A **coding agent** is an AI tool that can edit files and run commands in the project folder. Claude Code, Cursor, Codex, Copilot agent mode and similar tools all work. Words you do not know are in the [glossary](glossary.md).

## How it works

This is a live workshop, and the point is to learn. So the agent acts as a guide and a pair. It explains the step and builds it with you one small piece at a time. It has you write one piece yourself. It stops at the end of the step. That keeps you in step with the host and the rest of the room.

The kit has a file called `AGENTS.md` with instructions for the agent. It says how to pair with you, the rules for this project, and what each step needs. Claude Code reads it through `CLAUDE.md`. Most other agents read `AGENTS.md` on their own. If yours does not, the prompt below tells it to.

## You still need your key and a microphone

The tests run without your key. The check at the end of each step does not. Steps 2 to 7 make real Deepgram calls, so you still need your key in `.env` and a microphone. From step 6 on, you can use the sample clip in place of the microphone.

## Keep your key private

- Put the key in `.env` yourself, as your setup page shows. Do not paste it into the agent chat.
- The agent never needs to see `.env`. If it offers to read, open or edit `.env`, say no and stop it.
- If something needs the key, run it yourself in your own terminal.

## Start a step

The **tests** for each step are the target. A test is a small program that checks the code does what the step needs. You start from the step before, bring in the tests for the step you want to build, and build until they pass. One command does the setup. Here it is for step 3:

```
npm run agent 3
```

Docker:

```
docker compose run --rm app npm run agent 3
```

It puts you on step 2, brings in step 3's tests, and tells you to paste the prompt below into your agent. Use the same command for any step from 2 to 7, with the number changed. For step 6 it also brings in the sample clips. Like the step command, it saves any changes you had first and says so. Run it again later and it starts the step over the same way.

Now run the tests once to see where you start. This runs them with a 10 second limit on each one:

```
node --test --test-timeout=10000
```

Docker:

```
docker compose run --rm app node --test --test-timeout=10000
```

It should show some failures. That is your starting point.

Use that command for every step while you build. Before a step is finished, plain `npm test` can sit forever without printing a result. That happened at the start of steps 2, 3 and 5, and it can happen on any step. If it ever seems stuck, press Ctrl+C and use the command with the time limit.

Step 1 has nothing to build. Go to it with the step command:

```
npm run step 1
```

Docker:

```
docker compose run --rm app npm run step 1
```

Then ask the agent to walk you through it and the check on the [step 1 page](step-1.md).

## The prompt

Copy this into your agent, with N changed to your step number:

```
Read AGENTS.md. I am on step N of this workshop and I want to learn how it works as we build it. Explain what step N adds, then take me through it one small piece at a time, let me write one piece myself, and wait for me before each move. The tests for step N are already in test/. Do not touch .env.
```

If you run the kit with Docker, add this sentence to the end of the prompt:

```
I run the kit with Docker, so put docker compose run --rm app in front of npm and node commands.
```

## What you do

1. **Explain it back.** The agent starts by explaining the step and asks you a short question. Answer in your own words. If the answer does not come, ask it to explain again.
2. **Write your piece.** Each step has one piece for you. Examples are the keyterm cleanup in step 3, the severity patterns in step 4 and the two Flux settings in step 5. In step 6 it is the note scoring, and in step 7 the CSV columns. Write it. Run the test the agent names. Then ask the agent to review it.
3. **Check it works.** When `npm test` shows `fail 0`, [restart the app](troubleshooting.md#restart-the-app) and reload the page. Then follow the **Do it** part of that step's page, until its **You're done when** line is true. The label at the top of the page should name the step.

Short on time? Tell the agent to go faster. It will write more at once and still explain each piece in a sentence or two.

## How you know you are done

- `npm test` shows `fail 0`.
- The **You're done when** line on that step's page is true, after you follow its **Do it** part.

The agent's code will not match the ready-made step line for line, and that is fine. Passing tests and a working page are the goal.

## Run the tests

```
npm test
```

Docker:

```
docker compose run --rm app npm test
```

The tests check the code without using your key or your microphone. A line that says `fail 0` near the end means everything passed. Each step has its own tests.

## Where agents tend to stumble

- **Restarting the server.** The app reads server code only when it starts. After the agent changes anything in `src/`, [restart the app](troubleshooting.md#restart-the-app). In Docker, the app restarts by itself when files in `src/` change. Changes in `public/` only need a page reload.
- **Audio format.** Deepgram expects 16-bit audio at 16,000 samples per second in this app, and browsers record at 44,100 or 48,000. Step 2 has to convert it.
- **Flux messages.** Flux, from step 5, works in turns. It sends its words in messages named `StartOfTurn`, `Update` and `EndOfTurn`, which are shaped differently from Nova-3's. Flux also closes the connection if it is sent a `KeepAlive` message, and the tests do not catch that. If Flux stops after a few seconds, ask the agent to check `src/proxy.js` for KeepAlive.
- **Step 4 needs patience.** Its tests cover many ways a tag can come back from speech. Two examples are "HX 204" and "h x two zero four". Expect several rounds of test and fix.

## If you get stuck

To see the reference answer for a step, compare it with the step before. Here, step 2 against step 3:

```
git diff origin/step-2 origin/step-3
```

Docker:

```
docker compose run --rm app git diff origin/step-2 origin/step-3
```

Lines starting with `+` were added in that step, and lines starting with `-` were removed. Press `q` to leave the list. You can also ask the agent to show it to you.

To drop your attempt and jump to the finished step, run the step command. It saves your attempt first, including any new files the agent made, and says so:

```
npm run step 3
```

Docker:

```
docker compose run --rm app npm run step 3
```

Your `.env` stays in place either way.

Start the next step with `npm run agent` and its number (Docker: `docker compose run --rm app npm run agent` and its number), even if your own code works. That keeps you on the same code as the host and the room.

Back to the [README](../README.md).
