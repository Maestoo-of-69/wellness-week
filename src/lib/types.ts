export const DAYS = 7;
export const CATEGORIES = ["movement", "nutrition", "sleep", "mind"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Filter = Category | "all";

/** Built-in habits keep a key so their texts can follow the interface language. */
export const SAMPLE_KEYS = ["water", "walk", "stretch", "vegetables", "bedtime", "screens", "breathing", "reading"] as const;
export type SampleKey = (typeof SAMPLE_KEYS)[number];

export interface Habit {
  id: string;
  name: string;
  goal: string;
  category: Category;
  sampleKey?: SampleKey;
  /** One flag per day of the week, index 0 = day 1. */
  done: boolean[];
}

export interface WeekState {
  /** Index of the current day, 0..6. */
  today: number;
  habits: Habit[];
}

export interface HabitDraft {
  name: string;
  goal: string;
  category: Category;
}
