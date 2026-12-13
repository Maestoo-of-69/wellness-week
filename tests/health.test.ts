import assert from "node:assert/strict";
import { test } from "node:test";
import { createCohort, GROUPS } from "../src/lib/cohort.ts";
import { flags, norm, type Reading, riskLevel, series, shared, sharedGroups, type Values } from "../src/lib/health.ts";
import { parseCheckIn, parseConsent, parseMessage, parseStatus } from "../src/lib/validate.ts";

const NOW = new Date("2026-12-13T12:00:00Z");
const DAY = 86_400_000;

/** Ten steady days, then the given values on the last days (index 0 = today). */
function history(last: Values[] = [], base: Values = { pulse: 68, sys: 116, dia: 74, sleep: 7.5, mood: 4, stress: 2, energy: 4 }) {
  const readings: Reading[] = [];
  const steady = 10;
  for (let i = steady + last.length - 1; i >= 0; i--) {
    const wobble = i % 2 === 0 ? 1 : -1;
    const values = i < last.length ? { ...base, ...last[i] } : { ...base, pulse: base.pulse! + wobble, sys: base.sys! + wobble };
    readings.push({ at: new Date(NOW.getTime() - i * DAY - 3_600_000).toISOString(), source: "manual", values });
  }
  return readings;
}

const rules = (readings: Reading[], groups?: Parameters<typeof flags>[2]) => flags(readings, NOW, groups).map((flag) => flag.rule);

test("steady check-ins give no flags", () => {
  assert.deepEqual(flags(history(), NOW), []);
  assert.equal(riskLevel(flags(history(), NOW)), "ok");
});

test("norm needs five readings and keeps a minimum spread", () => {
  assert.equal(norm(history().slice(0, 4), "pulse"), null);
  const pulse = norm(history(), "pulse");
  assert.ok(pulse && Math.abs(pulse.mean - 68) < 1 && pulse.sd >= 3);
});

test("blood pressure above 180 is urgent at once", () => {
  const list = flags(history([{ sys: 186, dia: 112 }]), NOW);
  assert.equal(list[0].rule, "bp-crisis");
  assert.equal(riskLevel(list), "urgent");
});

test("stage 2 pressure needs two readings in a row", () => {
  assert.ok(!rules(history([{ sys: 145, dia: 92 }])).includes("bp-high"));
  assert.ok(rules(history([{ sys: 145, dia: 92 }, { sys: 142, dia: 91 }])).includes("bp-high"));
});

test("three worse days in a row become a sustained flag", () => {
  const list = flags(history([{ sleep: 4.5 }, { sleep: 4.8 }, { sleep: 4.6 }]), NOW);
  assert.ok(list.some((flag) => flag.rule === "sustained" && flag.metric === "sleep"));
});

test("low mood on three of five check-ins is flagged", () => {
  assert.ok(rules(history([{ mood: 2 }, { mood: 1 }, { mood: 2 }])).includes("mood-low"));
});

test("no check-in for more than three days is flagged", () => {
  const old = history().map((reading) => ({ ...reading, at: new Date(Date.parse(reading.at) - 5 * DAY).toISOString() }));
  assert.deepEqual(rules(old), ["silent"]);
  assert.deepEqual(rules([]), ["silent"]);
});

test("private groups are neither shown nor used for flags", () => {
  const readings = history([{ mood: 1 }, { mood: 1 }, { mood: 1 }]);
  const consent = { body: true, mind: false, note: false };
  assert.equal(shared(readings, consent)[0].values.mood, undefined);
  assert.equal(shared(readings, consent)[0].values.pulse !== undefined, true);
  assert.ok(!rules(readings, sharedGroups(consent)).includes("mood-low"));
});

test("series puts one value on each day and null on gaps", () => {
  const values = series(history(), "pulse", NOW, 14);
  assert.equal(values.length, 14);
  assert.equal(values.filter((v) => v === null).length, 4);
});

test("demo cohort shows each designed case to the curator", () => {
  const cohort = createCohort(NOW);
  const level = (id: string) => {
    const student = cohort.find((item) => item.id === id)!;
    return riskLevel(flags(shared(student.readings, student.consent), NOW, sharedGroups(student.consent)));
  };
  assert.equal(cohort.length, 80);
  for (const [group, size] of GROUPS) assert.equal(cohort.filter((student) => student.group === group).length, size, group);
  assert.equal(new Set(cohort.map((student) => student.name)).size, 80, "names are unique");
  // Only the designed case is urgent, so it opens first in its group.
  assert.deepEqual(cohort.filter((student) => level(student.id) === "urgent").map((student) => student.id), ["s8"]);
  assert.equal(level("s1"), "ok");
  assert.equal(level("s2"), "attention");
  assert.equal(level("s3"), "attention");
  assert.equal(level("s4"), "attention");
  assert.equal(level("s5"), "watch");
  assert.equal(level("s8"), "urgent");
  // Yerlan's low mood is private: the curator only sees his pulse.
  const yerlan = cohort.find((item) => item.id === "s6")!;
  assert.ok(flags(yerlan.readings, NOW).some((flag) => flag.rule === "mood-low"));
  assert.ok(!flags(yerlan.readings, NOW, sharedGroups(yerlan.consent)).some((flag) => flag.rule === "mood-low"));
});

test("check-in validation rejects bad input", () => {
  assert.equal(parseCheckIn({ values: { pulse: 70, mood: 4 }, note: " ok ", habits: 50 }).ok, true);
  assert.equal(parseCheckIn({ values: {} }).ok, false);
  assert.equal(parseCheckIn({ values: { pulse: "70" } }).ok, false);
  assert.equal(parseCheckIn({ values: { pulse: 500 } }).ok, false);
  assert.equal(parseCheckIn({ values: { sys: 120 } }).ok, false);
  assert.equal(parseCheckIn({ values: { sys: 70, dia: 80 } }).ok, false);
  assert.equal(parseCheckIn({ values: { weight: 70 } }).ok, false);
  assert.equal(parseCheckIn({ values: { mood: 3 }, note: "x".repeat(501) }).ok, false);
  assert.equal(parseCheckIn({ values: { mood: 3 }, habits: 101 }).ok, false);
  assert.equal(parseCheckIn({ values: { mood: 3 }, source: "wearable" }).ok, false);
  assert.equal(parseCheckIn({ values: { pulse: 70 }, source: "simulated" }).ok, true);
  assert.equal(parseCheckIn(null).ok, false);
});

test("consent, status and message validation", () => {
  assert.equal(parseConsent({ body: true, mind: false, note: false }).ok, true);
  assert.equal(parseConsent({ body: "yes", mind: false, note: false }).ok, false);
  assert.equal(parseStatus({ status: "resolved" }).ok, true);
  assert.equal(parseStatus({ status: "closed" }).ok, false);
  assert.equal(parseMessage({ text: "  " }).ok, false);
  assert.deepEqual(parseMessage({ text: " Hi " }), { ok: true, value: "Hi" });
});
