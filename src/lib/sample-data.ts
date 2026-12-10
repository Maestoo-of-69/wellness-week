import { DAYS, type Category, type SampleKey, type WeekState } from "./types.ts";

/** Marks for days 1–4; names and goals come from the dictionary. */
const SAMPLES: [SampleKey, Category, string][] = [
  ["water", "nutrition", "1111"],
  ["walk", "movement", "1101"],
  ["stretch", "movement", "1010"],
  ["vegetables", "nutrition", "1110"],
  ["bedtime", "sleep", "0100"],
  ["screens", "sleep", "0110"],
  ["breathing", "mind", "1111"],
  ["reading", "mind", "1110"],
];

export function createSampleWeek(): WeekState {
  return {
    today: 3,
    habits: SAMPLES.map(([key, category, marks]) => ({
      id: key,
      name: "",
      goal: "",
      category,
      sampleKey: key,
      done: Array.from({ length: DAYS }, (_, day) => marks[day] === "1"),
    })),
  };
}
