// A bad PORT or HOST must stop the app with a plain message and a failure code, never look like it is running.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// Runs server.js with the given settings and resolves with its exit code and what it printed.
// A server that starts instead of stopping is killed after 10 seconds, and the test then fails.
function start(settings) {
  const env = { ...process.env, ...settings };
  for (const key of ["PORT", "HOST"]) if (!(key in settings)) delete env[key];
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ["server.js"], { cwd: root, env });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const timer = setTimeout(() => child.kill(), 10000);
    child.on("exit", (code) => {
      clearTimeout(timer);
      resolve({ code, out });
    });
  });
}

test("a PORT that is not a number from 1 to 65535 stops the app and says what to fix", async () => {
  for (const value of ["abc", "70000", "", "-1", "3OO1"]) {
    const { code, out } = await start({ PORT: value });
    assert.equal(code, 1, `PORT=${value}: ${out}`);
    assert.match(out, new RegExp(`PORT must be a number from 1 to 65535\\. You have PORT=${value}\\. Remove it or fix it in \\.env\\.`));
    assert.doesNotMatch(out, /kept running|running at/);
  }
});

test("a HOST that cannot be found stops the app and says what to fix", async () => {
  const { code, out } = await start({ PORT: "3999", HOST: "no.such.host.invalid" });
  assert.equal(code, 1, out);
  assert.match(out, /HOST must be an address of this computer, such as 127\.0\.0\.1\. You have HOST=no\.such\.host\.invalid, which cannot be found\. Remove it or fix it in \.env\./);
  assert.doesNotMatch(out, /kept running|running at/);
});

test("a HOST that is not this computer stops the app with a failure code", async () => {
  const { code, out } = await start({ PORT: "3999", HOST: "192.0.2.9" }); // an address reserved for examples
  assert.equal(code, 1, out);
  assert.match(out, /^Error: the app could not start: .*Check PORT and HOST in \.env\./m);
  assert.doesNotMatch(out, /kept running|running at/);
});
