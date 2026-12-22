import { test } from "node:test";
import assert from "node:assert/strict";
import { retryWhenEmpty } from "../src/lib/aiRetryCore.ts";

function fake(replies: Record<string, string>) {
  const calls: string[] = [];
  const logs: string[] = [];
  const run = (choice: "glm" | "haiku") =>
    retryWhenEmpty(
      choice,
      async (m, limitFactor) => {
        calls.push(limitFactor === 1 ? m : `${m} x${limitFactor}`);
        return { text: replies[m], finishReason: "length", usage: { outputTokens: 600, outputTokenDetails: { reasoningTokens: 600 } } };
      },
      (m) => logs.push(m)
    );
  return { calls, logs, run };
}

test("a normal GLM reply is used as is", async () => {
  const f = fake({ glm: "Minutes", haiku: "Other" });
  assert.equal((await f.run("glm")).text, "Minutes");
  assert.deepEqual(f.calls, ["glm"]);
  assert.equal(f.logs.length, 0);
});

test("an empty GLM reply is retried once with Haiku and the reason is logged", async () => {
  const f = fake({ glm: " \n", haiku: "Minutes" });
  assert.equal((await f.run("glm")).text, "Minutes");
  assert.deepEqual(f.calls, ["glm", "haiku x2"]);
  assert.deepEqual(f.logs, ["empty AI reply from glm: finish=length output=600 thinking=600"]);
});

test("two empty replies stop there", async () => {
  const f = fake({ glm: "", haiku: "" });
  assert.equal((await f.run("glm")).text, "");
  assert.deepEqual(f.calls, ["glm", "haiku x2"]);
  assert.equal(f.logs.length, 2);
});

test("an empty Haiku reply is not retried", async () => {
  const f = fake({ glm: "Minutes", haiku: "" });
  assert.equal((await f.run("haiku")).text, "");
  assert.deepEqual(f.calls, ["haiku"]);
});

test("errors are passed on, not retried here", async () => {
  await assert.rejects(retryWhenEmpty("glm", async () => { throw new Error("402"); }, () => {}), /402/);
});
