// Moves you to a workshop step without typing git commands.
//
//   npm run step 3     puts you on the finished step 3
//   npm run agent 3    puts you on step 2 with the step 3 tests, ready to build step 3 with a coding agent
//
// Changes you have not committed are saved with git stash first, so nothing is lost.
// It works on your computer and inside Docker (docker compose run --rm app npm run step 3).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const LABELS = {
  1: "Server and key check",
  2: "Live words",
  3: "Keyterms",
  4: "Fill the record",
  5: "Hands-free",
  6: "Nova-3 vs Flux",
  7: "Save the record",
};

// A plain-English problem. main() prints the message and exits, with no stack trace.
class Problem extends Error {}

// The command to suggest when git is missing. main() fills in the step number.
let dockerHint = "docker compose run --rm app npm run step 3";

const BASE = [];
const inContainer = existsSync("/.dockerenv") || existsSync("/run/.containerenv");
if (inContainer) {
  // The project folder is mounted from your computer, so git in the container sees a folder owned by another
  // user and refuses it. safe.directory tells it this one folder is fine. Only inside the container.
  BASE.push("-c", `safe.directory=${process.cwd()}`);
  // Git for Windows checks files out with Windows line endings (CRLF). Git in the Linux container would see
  // every such file as changed. core.autocrlf=input compares them as if they had plain line endings,
  // and files it writes when it switches steps still get plain line endings.
  BASE.push("-c", "core.autocrlf=input");
}

function run(args, { identity = [] } = {}) {
  const result = spawnSync("git", [...BASE, ...identity, ...args], { encoding: "utf8" });
  if (result.error?.code === "ENOENT") {
    throw new Problem(`Git is not installed on this computer, so the step script cannot switch steps. Install it from https://git-scm.com, or run the script inside Docker: ${dockerHint}`);
  }
  if (result.error) throw new Problem(`Git could not run: ${result.error.message}`);
  return { ok: result.status === 0, out: (result.stdout ?? "").trim(), err: (result.stderr ?? "").trim() };
}

// Runs git and stops with a readable message if it fails.
function must(args, what, options) {
  const r = run(args, options);
  if (!r.ok) throw new Problem(`Git could not ${what}.${r.err ? ` It said: ${r.err}` : ""}`);
  return r.out;
}

const hasRef = (ref) => run(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]).ok;

// A stash is a commit, so git needs a name and email. Use a stand-in only when none is set.
function identity() {
  const name = run(["config", "user.name"]).out;
  const email = run(["config", "user.email"]).out;
  const extra = [];
  if (!name) extra.push("-c", "user.name=workshop");
  if (!email) extra.push("-c", "user.email=workshop@example.invalid");
  return extra;
}

// Git cannot save changes or switch in the middle of a merge or a rebase. Say how to get out of it.
function stopIfBusy() {
  const gitDir = run(["rev-parse", "--absolute-git-dir"]).out;
  const busy = [
    ["MERGE_HEAD", "a merge", "git merge --abort"],
    ["rebase-merge", "a rebase", "git rebase --abort"],
    ["rebase-apply", "a rebase", "git rebase --abort"],
    ["CHERRY_PICK_HEAD", "a cherry-pick", "git cherry-pick --abort"],
    ["REVERT_HEAD", "a revert", "git revert --abort"],
  ].find(([file]) => gitDir && existsSync(path.join(gitDir, file)));
  if (busy) {
    throw new Problem(`Git is in the middle of ${busy[1]}, so the step script cannot switch steps. Finish it, or cancel it with ${busy[2]}, then run this again.`);
  }
}

function readArgs(argv) {
  const agent = argv.includes("--agent");
  const rest = argv.filter((a) => a !== "--agent");
  const usage = agent ? "npm run agent 3" : "npm run step 3";
  const match = /^(?:step-)?(\d+)$/.exec(rest[0] ?? "");
  const n = match ? Number(match[1]) : NaN;
  if (rest.length !== 1 || !LABELS[n]) {
    const seen = rest.length ? `"${rest.join(" ")}"` : "nothing";
    throw new Problem(`Give one step number from 1 to 7, like this: ${usage} (you gave ${seen}).`);
  }
  return { n, agent };
}

// Makes sure git knows about step-N, fetching from GitHub only when it does not.
function ensureBranch(n) {
  const branch = `step-${n}`;
  if (hasRef(`refs/heads/${branch}`) || hasRef(`refs/remotes/origin/${branch}`)) return;
  console.log(`Getting ${branch} from GitHub...`);
  run(["fetch", "origin"]);
  // A single-branch clone only fetches main, so ask for the step branch by name too.
  if (!hasRef(`refs/remotes/origin/${branch}`)) run(["fetch", "origin", `+refs/heads/${branch}:refs/remotes/origin/${branch}`]);
  if (!hasRef(`refs/remotes/origin/${branch}`)) {
    throw new Problem(`Could not find ${branch}, here or on GitHub. Check your internet connection and run this again.`);
  }
}

// Saves uncommitted changes. Files git ignores, like .env and node_modules, stay where they are.
function saveChanges(n, ids) {
  if (!must(["status", "--porcelain"], "check for changes")) return;
  // Git can list files as changed when only their line endings differ, such as a Windows checkout seen from
  // the container. If every file has the same content as the last commit and there are no new files,
  // nothing needs saving: git add -u records the files as they are, so git stops listing them.
  // Both the files and git's own list of staged changes (the index) must match the last commit.
  const sameContent = run(["diff", "--quiet", "HEAD"]).ok && run(["diff", "--cached", "--quiet", "HEAD"]).ok;
  const newFiles = run(["ls-files", "--others", "--exclude-standard"]).out;
  if (sameContent && !newFiles && run(["add", "-u"]).ok && !run(["status", "--porcelain"]).out) return;
  const here = run(["symbolic-ref", "--quiet", "--short", "HEAD"]).out;
  const place = /^step-\d$/.test(here) ? `step ${here.slice(5)} (npm run step ${here.slice(5)})` : here || "the same commit";
  must(["stash", "push", "-u", "-m", `workshop: before step ${n}`], "save your changes", { identity: ids });
  // The stash keeps staged changes (the index) apart. Plain git stash pop would drop them, so then say --index.
  const staged = !run(["diff", "--quiet", "stash@{0}^1", "stash@{0}^2"]).ok;
  const pop = staged ? "git stash pop --index" : "git stash pop";
  console.log(`Your uncommitted changes were saved. To get them back later, go back to ${place} first, then run ${pop}.`);
}

// Commits made with no branch checked out (a "detached HEAD") are left behind by a switch. Say how to keep them.
function warnDetached() {
  const count = Number(run(["rev-list", "--count", "HEAD", "--not", "--branches", "--remotes"]).out);
  if (!count) return;
  const sha = run(["rev-parse", "--short", "HEAD"]).out;
  const what = count === 1 ? "1 commit" : `${count} commits`;
  console.log(`Warning: you have ${what} on no branch, ending at ${sha}. Switching steps leaves ${count === 1 ? "it" : "them"} behind. To keep ${count === 1 ? "it" : "them"}, run git branch my-work ${sha}`);
}

// asked is the step the attendee asked for, which names the stash.
// With fresh, being on the step already still saves the changes and starts it over clean.
function switchTo(n, ids, asked = n, { fresh = false } = {}) {
  const branch = `step-${n}`;
  ensureBranch(n);
  const current = run(["symbolic-ref", "--quiet", "--short", "HEAD"]).out;
  if (current === branch) {
    if (fresh) saveChanges(asked, ids);
    return;
  }
  if (!current) warnDetached();
  saveChanges(asked, ids);
  // Make the local branch first, then switch to it. If the switch fails, nothing in the folder has changed.
  if (!hasRef(`refs/heads/${branch}`)) must(["branch", branch, `origin/${branch}`], `make the ${branch} branch`);
  must(["switch", branch], `switch to ${branch}`);
}

// Inside Docker the app restarts by itself, so the advice differs. Pressing Ctrl+C there would stop the running app.
const RESTART = inContainer
  ? [
      "The app restarts by itself in a few seconds. You may see a line that says exited with code 143. That is normal.",
      "Wait about 10 seconds, then reload the page. If the page still shows the old step, run docker compose restart app in a second terminal.",
    ].join("\n")
  : [
      "Next, restart the app: press Ctrl+C where it is running, then run npm start.",
      "If you started it with docker compose up --watch, it restarts on its own, so just reload the page.",
    ].join("\n");

function step(n, ids) {
  switchTo(n, ids);
  console.log(`You are on step ${n}: ${LABELS[n]}.`);
  console.log(RESTART);
}

function agent(n, ids) {
  if (n === 1) {
    step(1, ids);
    console.log("Step 1 has nothing to build. Ask your coding agent to walk you through it and the check on docs/step-1.md.");
    return;
  }
  // Start from the step before, then bring in the tests for step N. They are the target.
  ensureBranch(n);
  const source = hasRef(`refs/remotes/origin/step-${n}`) ? `origin/step-${n}` : `step-${n}`;
  const paths = n === 6 ? ["test/", "public/sample/"] : ["test/"];
  // Running it again starts over: the work so far is saved to a stash first. When nothing changed since
  // the last run (only the step N tests are there), there is nothing to save.
  const current = run(["symbolic-ref", "--quiet", "--short", "HEAD"]).out;
  const untouched =
    current === `step-${n - 1}` &&
    !run(["ls-files", "--others", "--exclude-standard"]).out &&
    run(["diff", "--quiet", "HEAD", "--", ".", ...paths.map((p) => `:(exclude)${p}`)]).ok &&
    run(["diff", "--cached", "--quiet", "HEAD", "--", ".", ...paths.map((p) => `:(exclude)${p}`)]).ok &&
    run(["diff", "--quiet", source, "--", ...paths]).ok &&
    run(["diff", "--cached", "--quiet", source, "--", ...paths]).ok;
  switchTo(n - 1, ids, n, { fresh: !untouched });
  must(["checkout", source, "--", ...paths], `bring in the step ${n} tests`);
  const what = n === 6 ? "tests and sample clips" : "tests";
  console.log(`You are on step ${n - 1}: ${LABELS[n - 1]}, with the step ${n} ${what} added. Step ${n} is ${LABELS[n]}.`);
  // Inside Docker, the attendee types the test command on their own computer, so give the Docker form.
  const tests = inContainer ? "docker compose run --rm app node --test --test-timeout=10000" : "node --test --test-timeout=10000";
  console.log(`Next, run ${tests} to see the tests that fail. That is your starting point.`);
  console.log(`Then paste the prompt from docs/coding-agent.md into your coding agent, with N changed to ${n}.`);
}

function main() {
  const { n, agent: agentMode } = readArgs(process.argv.slice(2));
  dockerHint = `docker compose run --rm app npm run ${agentMode ? "agent" : "step"} ${n}`;
  const inside = run(["rev-parse", "--is-inside-work-tree"]);
  if (!inside.ok || inside.out !== "true") {
    throw new Problem("This folder is not a git repository, so the step script cannot switch steps. This happens when the project was downloaded as a ZIP. Clone the repo with git as the setup page shows, then run this again from that folder.");
  }
  stopIfBusy();
  const ids = identity();
  if (agentMode) agent(n, ids);
  else step(n, ids);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Problem ? error.message : `Something went wrong: ${error.message}`);
  process.exitCode = 1;
}
