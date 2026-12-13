import assert from "node:assert/strict";
import { test } from "node:test";
import { achievements, bestHabit, categoryProgress, focusCategory, mostMissedHabit, percent, streak, weekProgress } from "../src/lib/progress.ts";
import { createSampleWeek } from "../src/lib/sample-data.ts";
import { parseWeek } from "../src/lib/storage.ts";
import type { Habit } from "../src/lib/types.ts";

const habit = (marks: string): Habit => ({
  id: marks, name: marks, goal: "", category: "mind", done: [...marks].map((m) => m === "1"),
});

test("sample week: 22 of 56 marks is 39%", () => {
  const { habits, today } = createSampleWeek();
  assert.equal(habits.length, 8);
  assert.deepEqual(weekProgress(habits, today), { done: 22, total: 56, percent: 39 });
  assert.equal(bestHabit(habits, today)?.habit.id, "water");
  assert.deepEqual([mostMissedHabit(habits, today)?.habit.id, mostMissedHabit(habits, today)?.count], ["bedtime", 2]);
  assert.equal(focusCategory(habits, today)?.category, "sleep");
});

test("empty list gives 0%, not NaN", () => {
  assert.equal(percent(0, 0), 0);
  assert.equal(weekProgress([], 3).percent, 0);
  assert.equal(bestHabit([], 3), null);
  assert.equal(mostMissedHabit([], 3), null);
  assert.equal(focusCategory([], 3), null);
  assert.ok(achievements([], 3).every((item) => !item.earned));
});

test("full week gives 100% and marks after the current day are ignored", () => {
  assert.equal(weekProgress([habit("1111111")], 6).percent, 100);
  assert.equal(weekProgress([habit("1111111")], 0).done, 1);
});

test("streak survives an unfinished current day and breaks on a missed one", () => {
  assert.equal(streak(habit("1110000"), 3), 3);
  assert.equal(streak(habit("1111000"), 3), 4);
  assert.equal(streak(habit("1100000"), 3), 0);
  assert.equal(streak(habit("0000000"), 0), 0);
});

test("category progress and achievement values follow the marks", () => {
  const { habits, today } = createSampleWeek();
  assert.deepEqual(categoryProgress(habits, "sleep", today), { count: 2, percent: 38, byDay: [0, 100, 50, 0] });
  assert.equal(categoryProgress([], "sleep", today).percent, 0);
  assert.deepEqual(
    achievements(habits, today).map(({ value, target, earned }) => [value, target, earned]),
    [[3, 3, true], [7, 8, false], [4, 4, true], [39, 50, false]],
  );
});

test("the current day is never counted as missed", () => {
  assert.equal(mostMissedHabit([habit("0000000")], 0), null);
  assert.equal(mostMissedHabit([habit("0000000")], 2)?.count, 2);
});

test("saved data is restored, damaged data is rejected", () => {
  const week = createSampleWeek();
  assert.deepEqual(parseWeek(JSON.stringify(week)), JSON.parse(JSON.stringify(week)));
  assert.deepEqual(parseWeek('{"today":0,"habits":[]}'), { today: 0, habits: [] });
  for (const raw of [null, "", "{oops", "null", "[]", '{"today":9,"habits":[]}', '{"today":1,"habits":[{"id":"x"}]}']) {
    assert.equal(parseWeek(raw), null);
  }
});
