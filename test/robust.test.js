// Strange requests must get an error answer, and the app must keep running for the next request.
// Any website you visit can make your browser send requests like these to the app.
import { test } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { createApp } from "../src/app.js";

// Sends one raw request line and returns the status code from the answer.
function raw(port, target) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, "127.0.0.1");
    let answer = "";
    socket.on("data", (d) => (answer += d));
    socket.on("end", () => resolve(Number(answer.split(" ")[1])));
    socket.on("error", reject);
    socket.write(`GET ${target} HTTP/1.1\r\nHost: localhost:${port}\r\nConnection: close\r\n\r\n`);
  });
}

test("odd request targets get a 4xx answer, and the app keeps serving", async () => {
  const app = createApp({ env: { DEEPGRAM_API_KEY: "k" }, fetchImpl: async () => ({ status: 200 }) });
  await new Promise((r) => app.listen(0, "127.0.0.1", r));
  const port = app.address().port;
  try {
    for (const target of ["//", "///x", "http://x", "http://[", "/%zz%", "/%E0%A4%A", "/" + "a".repeat(20000)]) {
      const status = await raw(port, target);
      assert.ok(status >= 400 && status < 500, `${target.slice(0, 20)} gave ${status}`);
      assert.equal(await raw(port, "/"), 200, `the app stopped answering after ${target.slice(0, 20)}`);
    }
  } finally {
    app.close();
  }
});
