import test from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../src/app/labs/langchain-on-the-train/lessons.mjs";
import { terms } from "../src/app/labs/langchain-on-the-train/terms.mjs";
import {
  activities,
  checks,
  examples,
  publish,
  recorded,
  ruleCode,
  stationFor,
} from "../src/app/labs/langchain-on-the-train/activities.mjs";

test("the four stations cover all lessons and supply Python help, evidence and feedback", () => {
  assert.equal(lessons.length, 16);
  assert.equal(terms.length, 76);
  assert.deepEqual(recorded, [4, 9, 15]);
  assert.deepEqual(
    lessons.map((_, i) => stationFor(i + 1)),
    [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3],
  );
  lessons.forEach((lesson, i) => {
    const a = activities[i];
    assert.ok(
      lesson.code.length && lesson.python && lesson.output && lesson.answer,
    );
    assert.ok(a.hint && a.check && a.choices[a.correct] && a.reason);
    if (i < 15)
      assert.ok(a.cases.length > 1 && a.cases.every((c) => c.length >= 3));
  });
  assert.doesNotMatch(
    JSON.stringify({ lessons, terms, activities }),
    /\/Users\/|\[\[[A-Za-z]|obsidian:|\.\/run\b|\$HOME|sys\.argv/,
  );
});

test("T8 breaks the scripted reply, and the display rule blocks the conflict", () => {
  const [, question, call, result, answer] = activities[5].cases[1];
  assert.match(question, /T8/);
  assert.match(call, /p1.*T8/);
  assert.match(result, /p1.*Platform 9/);
  assert.match(answer, /Platform 4/);
  assert.equal(
    publish(examples[1][1], [false, false, false, true]),
    "Check board",
  );
});

test("only the full rule passes all six cases", () => {
  assert.equal(examples.length, 6);
  for (let mask = 0; mask < 16; mask++) {
    const rules = checks.map((_, i) => Boolean(mask & (1 << i)));
    const passes = examples.filter(
      ([, messages, expected = "Check board"]) =>
        publish(messages, rules) === expected,
    ).length;
    if (mask === 0) assert.equal(passes, 1);
    assert.equal(passes === 6, mask === 15);
    assert.equal(
      ruleCode(rules).split("if ").length - 1,
      rules.filter(Boolean).length,
    );
  }
});
