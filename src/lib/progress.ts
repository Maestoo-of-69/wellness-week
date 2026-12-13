import { CATEGORIES, DAYS, type Category, type Habit } from "./types.ts";

export function percent(done: number, total: number): number {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

/** Marks from day 1 up to and including `lastDay`. */
export function doneCount(habit: Habit, lastDay: number): number {
  return habit.done.slice(0, lastDay + 1).filter(Boolean).length;
}

export function dayDone(habits: Habit[], day: number): number {
  return habits.filter((habit) => habit.done[day]).length;
}

/** Weekly progress = completed marks / (habits × 7 days) × 100. */
export function weekProgress(habits: Habit[], today: number) {
  const done = habits.reduce((sum, habit) => sum + doneCount(habit, today), 0);
  const total = habits.length * DAYS;
  return { done, total, percent: percent(done, total) };
}

/** Days in a row. An unfinished current day does not break the streak yet. */
export function streak(habit: Habit, today: number): number {
  let day = habit.done[today] ? today : today - 1;
  let count = 0;
  while (day >= 0 && habit.done[day]) {
    count++;
    day--;
  }
  return count;
}

export function bestHabit(habits: Habit[], today: number) {
  let best: { habit: Habit; count: number } | null = null;
  for (const habit of habits) {
    const count = doneCount(habit, today);
    if (count > (best?.count ?? 0)) best = { habit, count };
  }
  return best;
}

/** Only finished days can be missed, so the current day is not counted. */
export function mostMissedHabit(habits: Habit[], today: number) {
  let worst: { habit: Habit; count: number } | null = null;
  for (const habit of habits) {
    const count = today - doneCount(habit, today - 1);
    if (count > (worst?.count ?? 0)) worst = { habit, count };
  }
  return worst;
}

/** A category is "on track" from this share of marks up to the current day. */
export const ON_TRACK = 70;

/** Completion of one category so far, in total and for each day up to the current one. */
export function categoryProgress(habits: Habit[], category: Category, today: number) {
  const group = habits.filter((habit) => habit.category === category);
  const done = group.reduce((sum, habit) => sum + doneCount(habit, today), 0);
  return {
    count: group.length,
    percent: percent(done, group.length * (today + 1)),
    byDay: Array.from({ length: today + 1 }, (_, day) => percent(dayDone(group, day), group.length)),
  };
}

/** The category with the lowest completion rate so far; null without habits. */
export function focusCategory(habits: Habit[], today: number) {
  let focus: { category: Category; percent: number } | null = null;
  for (const category of CATEGORIES) {
    const { count, percent: rate } = categoryProgress(habits, category, today);
    if (count > 0 && (!focus || rate < focus.percent)) focus = { category, percent: rate };
  }
  return focus;
}

export type AchievementId = "streak" | "perfectDay" | "balance" | "halfway";

export interface Achievement {
  id: AchievementId;
  /** Best result so far, never above the target. */
  value: number;
  target: number;
  earned: boolean;
}

export function achievements(habits: Habit[], today: number): Achievement[] {
  const days = Array.from({ length: today + 1 }, (_, day) => day);
  const categoriesOn = (day: number) =>
    CATEGORIES.filter((category) => habits.some((habit) => habit.category === category && habit.done[day])).length;
  const item = (id: AchievementId, value: number, target: number): Achievement => ({
    id,
    value: Math.min(value, target),
    target,
    earned: target > 0 && value >= target,
  });
  return [
    item("streak", Math.max(0, ...habits.map((habit) => streak(habit, today))), 3),
    item("perfectDay", Math.max(...days.map((day) => dayDone(habits, day))), habits.length),
    item("balance", Math.max(...days.map(categoriesOn)), CATEGORIES.length),
    item("halfway", weekProgress(habits, today).percent, 50),
  ];
}
