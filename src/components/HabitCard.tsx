import { habitText, useT } from "@/lib/i18n";
import { streak } from "@/lib/progress";
import type { Habit } from "@/lib/types";
import Icon, { CATEGORY_TONE } from "./Icon";
import WeeklyCalendar from "./WeeklyCalendar";

interface HabitCardProps {
  habit: Habit;
  today: number;
  onToggle: (id: string, day: number) => void;
  onEdit: (habit: Habit) => void;
  onRemove: (habit: Habit) => void;
}

const ACTION = "grid size-11 place-items-center rounded-full text-muted transition-colors";

export default function HabitCard({ habit, today, onToggle, onEdit, onRemove }: HabitCardProps) {
  const t = useT();
  const { name, goal } = habitText(habit, t);
  const doneToday = habit.done[today];

  return (
    <li className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-start gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-tile ${CATEGORY_TONE[habit.category]}`}>
          <Icon name={habit.category} className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] leading-snug font-bold wrap-anywhere">{name}</h3>
          <p className="text-sm wrap-anywhere text-muted">
            {t.categories[habit.category]}
            {goal && `, ${goal}`}
          </p>
        </div>
        <div className="-mt-1 -mr-2 flex shrink-0">
          <button
            type="button"
            aria-label={t.habits.edit(name)}
            title={t.habits.edit(name)}
            onClick={() => onEdit(habit)}
            className={`${ACTION} hover:bg-brand-soft hover:text-brand-ink`}
          >
            <Icon name="edit" />
          </button>
          <button
            type="button"
            aria-label={t.habits.remove(name)}
            title={t.habits.remove(name)}
            onClick={() => onRemove(habit)}
            className={`${ACTION} hover:bg-red-soft hover:text-red`}
          >
            <Icon name="trash" />
          </button>
        </div>
      </div>

      <WeeklyCalendar habitName={name} done={habit.done} today={today} onToggle={(day) => onToggle(habit.id, day)} />

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="flex items-center gap-1.5 text-sm font-medium text-ink-2">
          <Icon name="flame" />
          {t.habits.streak(streak(habit, today))}
        </p>
        <button
          type="button"
          aria-label={`${doneToday ? t.habits.doneToday : t.habits.markToday}: ${name}`}
          aria-pressed={doneToday}
          onClick={() => onToggle(habit.id, today)}
          className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-control px-4 font-semibold text-ink-2 transition-[scale,background-color,color] duration-150 ease-out hover:border-brand active:scale-97 aria-pressed:border-transparent aria-pressed:bg-green-soft aria-pressed:text-green-ink"
        >
          <span className="grid size-5 place-items-center rounded-full border-2 border-control group-aria-pressed:border-green-ink group-aria-pressed:bg-green-ink group-aria-pressed:text-card">
            {doneToday && <Icon name="check" className="size-4" />}
          </span>
          {doneToday ? t.habits.doneToday : t.habits.markToday}
        </button>
      </div>
    </li>
  );
}
