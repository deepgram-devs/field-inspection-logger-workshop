// Tests for scripts/step.js. Each test builds a small throwaway git repo in a temp folder,
// with a bare "origin" next to it, and never touches this project's own repo.
import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, existsSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "step.js");
const hasGit = !spawnSync("git", ["--version"]).error;
const inContainer = existsSync("/.dockerenv") || existsSync("/run/.containerenv");
const skip = hasGit ? false : "git is not installed here, so the step script tests are skipped";

let home;
let env;

// Keeps the tests away from your own git settings, such as commit signing.
before(() => {
  if (!hasGit) return;
  home = mkdtempSync(path.join(tmpdir(), "step-test-"));
  const config = path.join(home, "gitconfig");
  writeFileSync(config, "");
  env = { ...process.env, HOME: home, USERPROFILE: home, GIT_CONFIG_GLOBAL: config, GIT_CONFIG_NOSYSTEM: "1" };
  for (const key of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE"]) delete env[key];
});

after(() => {
  if (home) rmSync(home, { recursive: true, force: true });
});

function git(cwd, ...args) {
  const r = spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.invalid", ...args], { cwd, env, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${r.stderr}`);
  return r.stdout.trim();
}

function write(dir, file, text) {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
}

// Builds origin with step-1 and step-2, clones it, then adds step-3 to origin only,
// so the clone has to fetch to find it.
function makeRepos() {
  const root = mkdtempSync(path.join(home, "repo-"));
  const origin = path.join(root, "origin.git");
  const author = path.join(root, "author");
  const clone = path.join(root, "clone");
  git(root, "init", "-q", "--bare", origin);
  git(root, "init", "-q", author);
  write(author, ".gitignore", ".env\nnode_modules/\n");
  write(author, "app.txt", "step 1\n");
  write(author, "test/one.test.js", "// one\n");
  git(author, "add", "-A");
  git(author, "commit", "-q", "-m", "Step 1");
  git(author, "branch", "-M", "step-1");
  for (const n of [2, 3]) {
    write(author, "app.txt", `step ${n}\n`);
    write(author, `test/s${n}.test.js`, `// step ${n}\n`);
    git(author, "add", "-A");
    git(author, "commit", "-q", "-m", `Step ${n}`);
    git(author, "branch", `step-${n}`);
  }
  git(author, "remote", "add", "origin", origin);
  git(author, "push", "-q", "origin", "step-1", "step-2");
  git(origin, "symbolic-ref", "HEAD", "refs/heads/step-1");
  git(root, "clone", "-q", origin, clone);
  git(author, "push", "-q", "origin", "step-3");
  return { root, origin, clone };
}

function step(cwd, ...args) {
  const r = spawnSync(process.execPath, [script, ...args], { cwd, env, encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

const branch = (cwd) => git(cwd, "symbolic-ref", "--short", "HEAD");
const noStack = (text) => assert.doesNotMatch(text, /^\s+at /m);

describe("npm run step and npm run agent", { skip }, () => {
  test("switches to a step and says where you are", () => {
    const { clone } = makeRepos();
    const r = step(clone, "2");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(clone), "step-2");
    assert.match(r.out, /You are on step 2: Live words/);
    // Outside Docker the advice is Ctrl+C then npm start. Inside a container the app restarts itself.
    assert.match(r.out, /Ctrl\+C|restarts by itself/);
  });

  test("saves uncommitted changes before switching, and leaves ignored files alone", () => {
    const { clone } = makeRepos();
    write(clone, "app.txt", "my edit\n");
    write(clone, "notes.txt", "new file\n");
    write(clone, ".env", "DEEPGRAM_API_KEY=\n");
    const r = step(clone, "2");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(clone), "step-2");
    assert.match(r.out, /git stash pop/);
    assert.match(git(clone, "stash", "list"), /workshop: before step 2/);
    assert.equal(git(clone, "status", "--porcelain"), "");
    assert.equal(existsSync(path.join(clone, "notes.txt")), false);
    assert.equal(existsSync(path.join(clone, ".env")), true);
  });

  test("fetches a step branch it does not know yet", () => {
    const { clone } = makeRepos();
    assert.equal(spawnSync("git", ["rev-parse", "--verify", "--quiet", "origin/step-3"], { cwd: clone, env }).status, 1);
    const r = step(clone, "3");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(clone), "step-3");
    assert.match(r.out, /You are on step 3: Keyterms/);
  });

  test("refuses a bad step number in plain words", () => {
    const { clone } = makeRepos();
    for (const args of [["0"], ["8"], ["abc"], [], ["2", "3"], ["--agent", "9"]]) {
      const r = step(clone, ...args);
      assert.equal(r.code, 1, `expected failure for ${args.join(" ")}`);
      assert.match(r.err, /from 1 to 7/);
      noStack(r.err);
    }
    assert.equal(branch(clone), "step-1");
  });

  test("says so plainly outside a git repo", () => {
    const plain = mkdtempSync(path.join(home, "plain-"));
    const r = step(plain, "2");
    assert.equal(r.code, 1);
    assert.match(r.err, /not a git repository/);
    noStack(r.err);
  });

  test("agent mode puts you on the step before with the new tests", () => {
    const { clone } = makeRepos();
    write(clone, "app.txt", "my edit\n");
    const r = step(clone, "--agent", "3");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(clone), "step-2");
    assert.match(git(clone, "stash", "list"), /workshop: before step 3/);
    assert.equal(existsSync(path.join(clone, "test", "s3.test.js")), true);
    assert.equal(existsSync(path.join(clone, "test", "s2.test.js")), true);
    assert.match(git(clone, "status", "--porcelain"), /^A\s+test\/s3\.test\.js$/m);
    assert.match(r.out, /node --test --test-timeout=10000/);
    assert.match(r.out, /prompt/);
  });

  test("agent mode again on the step before saves the work and starts over clean", () => {
    const { clone } = makeRepos();
    assert.equal(step(clone, "--agent", "3").code, 0);
    write(clone, "app.txt", "half built\n");
    write(clone, "extra.js", "// new file\n");
    const r = step(clone, "--agent", "3");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(clone), "step-2");
    assert.match(r.out, /git stash pop/);
    assert.match(git(clone, "stash", "list"), /workshop: before step 3/);
    assert.equal(git(clone, "show", "HEAD:app.txt"), "step 2");
    assert.equal(existsSync(path.join(clone, "extra.js")), false);
    assert.equal(existsSync(path.join(clone, "test", "s3.test.js")), true);
    assert.match(git(clone, "status", "--porcelain"), /^A\s+test\/s3\.test\.js$/m);
  });

  test("works in a shallow clone of one branch, and changes nothing when it cannot switch", () => {
    const { root, origin } = makeRepos();
    const shallow = path.join(root, "shallow");
    git(root, "clone", "-q", "--depth", "1", "--single-branch", `file://${origin}`, shallow);
    const r = step(shallow, "3");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(shallow), "step-3");
    assert.equal(git(shallow, "status", "--porcelain"), "");
    const a = step(shallow, "--agent", "2");
    assert.equal(a.code, 0, a.err);
    assert.equal(branch(shallow), "step-1");
    assert.equal(existsSync(path.join(shallow, "test", "s2.test.js")), true);

    // A step that exists nowhere: the script stops, and the folder is as it was.
    git(origin, "branch", "-D", "step-3");
    git(shallow, "branch", "-D", "step-3");
    git(shallow, "update-ref", "-d", "refs/remotes/origin/step-3");
    const before = git(shallow, "status", "--porcelain");
    const bad = step(shallow, "3");
    assert.equal(bad.code, 1);
    assert.equal(branch(shallow), "step-1");
    assert.equal(git(shallow, "status", "--porcelain"), before);
  });

  test("in the middle of a merge, it stops and says how to get out", () => {
    const { clone } = makeRepos();
    git(clone, "switch", "-q", "-c", "other", "origin/step-2");
    write(clone, "app.txt", "other\n");
    git(clone, "commit", "-q", "-am", "other");
    git(clone, "switch", "-q", "step-1");
    write(clone, "app.txt", "mine\n");
    git(clone, "commit", "-q", "-am", "mine");
    // Both changed the same line, so the merge stops halfway and waits.
    spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.invalid", "merge", "other"], { cwd: clone, env });
    const r = step(clone, "2");
    assert.equal(r.code, 1);
    assert.match(r.err, /middle of a merge/);
    assert.match(r.err, /git merge --abort/);
    noStack(r.err);
    assert.equal(branch(clone), "step-1");
  });

  test("warns about commits on a detached HEAD before it switches", () => {
    const { clone } = makeRepos();
    git(clone, "switch", "-q", "--detach");
    write(clone, "app.txt", "detached work\n");
    git(clone, "commit", "-q", "-am", "detached work");
    const sha = git(clone, "rev-parse", "--short", "HEAD");
    const r = step(clone, "2");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(clone), "step-2");
    assert.match(r.out, new RegExp(`1 commit on no branch, ending at ${sha}`));
    assert.match(r.out, new RegExp(`git branch my-work ${sha}`));
  });

  test("in a container, a Windows checkout with CRLF line endings does not count as a change", { skip: inContainer ? false : "only inside a container" }, () => {
    const { root, origin } = makeRepos();
    const windows = path.join(root, "windows");
    git(root, "-c", "core.autocrlf=true", "clone", "-q", origin, windows);
    git(windows, "config", "core.autocrlf", "true");
    assert.match(readFileSync(path.join(windows, "app.txt"), "utf8"), /\r\n/);
    // Git for Windows sets core.autocrlf=true in its own settings, which the container never sees.
    git(windows, "config", "--unset", "core.autocrlf");
    const r = step(windows, "2");
    assert.equal(r.code, 0, r.err);
    assert.doesNotMatch(r.out, /were saved/);
    assert.equal(git(windows, "stash", "list"), "");
    assert.equal(branch(windows), "step-2");
  });

  test("running agent mode again with nothing changed makes no stash", () => {
    const { clone } = makeRepos();
    assert.equal(step(clone, "--agent", "3").code, 0);
    const r = step(clone, "--agent", "3");
    assert.equal(r.code, 0, r.err);
    assert.doesNotMatch(r.out, /were saved/);
    assert.equal(git(clone, "stash", "list"), "");
    assert.equal(branch(clone), "step-2");
    assert.equal(existsSync(path.join(clone, "test", "s3.test.js")), true);
  });

  test("line endings alone (CRLF) are not a change: no stash, and a real edit still is", () => {
    // The files get Windows line endings after checkout, the way the reviewer saw 55 files listed as changed.
    const crlf = (dir) => {
      for (const file of git(dir, "ls-files").split("\n")) {
        const full = path.join(dir, file);
        writeFileSync(full, readFileSync(full, "utf8").replace(/\r?\n/g, "\r\n"));
      }
    };
    const { clone } = makeRepos();
    git(clone, "config", "core.autocrlf", "input");
    crlf(clone);
    assert.notEqual(git(clone, "status", "--porcelain"), "");
    const r = step(clone, "2");
    assert.equal(r.code, 0, r.err);
    assert.doesNotMatch(r.out, /were saved/);
    assert.equal(git(clone, "stash", "list"), "");
    assert.equal(branch(clone), "step-2");

    const { clone: other } = makeRepos();
    git(other, "config", "core.autocrlf", "input");
    crlf(other);
    write(other, "app.txt", "a real edit\r\n");
    const e = step(other, "2");
    assert.equal(e.code, 0, e.err);
    assert.match(e.out, /were saved\. To get them back later, go back to step 1 \(npm run step 1\) first, then run git stash pop\./);
    assert.match(git(other, "stash", "list"), /workshop: before step 2/);
    assert.match(git(other, "stash", "show", "-p"), /a real edit/);
  });

  test("changes that exist only in git's index are saved too", () => {
    // Stage an edit, then undo it in the file: only the index still has it.
    const { clone } = makeRepos();
    write(clone, "app.txt", "staged only\n");
    git(clone, "add", "app.txt");
    write(clone, "app.txt", git(clone, "show", "HEAD:app.txt") + "\n");
    const r = step(clone, "2");
    assert.equal(r.code, 0, r.err);
    assert.match(r.out, /were saved/);
    assert.equal(git(clone, "show", "stash@{0}^2:app.txt"), "staged only"); // the stash's second parent holds the index
    // The advice brings the staged edit back too.
    assert.match(r.out, /then run git stash pop --index\./);
    assert.equal(step(clone, "1").code, 0);
    git(clone, "stash", "pop", "--index");
    assert.equal(git(clone, "show", ":app.txt"), "staged only");

    // Stage a new file, then delete it from the folder.
    const { clone: other } = makeRepos();
    write(other, "new.txt", "staged new file\n");
    git(other, "add", "new.txt");
    rmSync(path.join(other, "new.txt"));
    const n = step(other, "2");
    assert.equal(n.code, 0, n.err);
    assert.match(n.out, /were saved/);
    assert.match(git(other, "ls-tree", "-r", "--name-only", "stash@{0}^2"), /^new\.txt$/m);
  });

  test("agent mode for step 1 just switches and says nothing needs building", () => {
    const { clone } = makeRepos();
    step(clone, "2");
    const r = step(clone, "--agent", "1");
    assert.equal(r.code, 0, r.err);
    assert.equal(branch(clone), "step-1");
    assert.match(r.out, /nothing to build/);
  });
});
