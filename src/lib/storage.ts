import { CATEGORIES, DAYS, SAMPLE_KEYS, type Habit, type WeekState } from "./types.ts";

export const STATE_KEY = "wellness-week-state";
export const LANG_KEY = "wellness-week-lang";
export const THEME_KEY = "wellness-week-theme";

export function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage can be blocked by the browser
  }
}

export function writeItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // blocked or full storage: the app keeps working until the tab is closed
  }
}

function isHabit(value: unknown): value is Habit {
  if (typeof value !== "object" || value === null) return false;
  const habit = value as Record<string, unknown>;
  const known = (SAMPLE_KEYS as readonly unknown[]).includes(habit.sampleKey);
  return (
    typeof habit.id === "string" &&
    typeof habit.name === "string" &&
    typeof habit.goal === "string" &&
    (habit.sampleKey === undefined ? habit.name !== "" : known) &&
    (CATEGORIES as readonly unknown[]).includes(habit.category) &&
    Array.isArray(habit.done) &&
    habit.done.length === DAYS &&
    habit.done.every((mark) => typeof mark === "boolean")
  );
}

/** Returns null for missing, damaged or outdated data, so the caller can use the sample week. */
export function parseWeek(raw: string | null): WeekState | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<WeekState> | null;
    const { today, habits } = data ?? {};
    if (typeof today !== "number" || !Number.isInteger(today) || today < 0 || today >= DAYS) return null;
    if (!Array.isArray(habits) || !habits.every(isHabit)) return null;
    return { today, habits };
  } catch {
    return null;
  }
}
