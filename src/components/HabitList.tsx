import { useT } from "@/lib/i18n";
import type { Filter, Habit } from "@/lib/types";
import Button from "./Button";
import HabitCard from "./HabitCard";

interface HabitListProps {
  habits: Habit[];
  filter: Filter;
  today: number;
  onToggle: (id: string, day: number) => void;
  onEdit: (habit: Habit) => void;
  onRemove: (habit: Habit) => void;
  onAdd: () => void;
  onShowAll: () => void;
}

export default function HabitList({ habits, filter, today, onToggle, onEdit, onRemove, onAdd, onShowAll }: HabitListProps) {
  const t = useT();
  const shown = filter === "all" ? habits : habits.filter((habit) => habit.category === filter);
  const filtered = habits.length > 0;

  return (
    <>
      <p role="status" className="mb-3 text-sm text-muted">
        {t.habits.shown(shown.length, habits.length)}
      </p>
      {shown.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {shown.map((habit) => (
            <HabitCard key={habit.id} habit={habit} today={today} onToggle={onToggle} onEdit={onEdit} onRemove={onRemove} />
          ))}
        </ul>
      ) : (
        <div className="rounded-card border border-dashed border-control bg-card-soft px-6 py-12 text-center">
          <h3 className="text-lg font-bold">{filtered ? t.habits.emptyFilterTitle : t.habits.emptyTitle}</h3>
          <p className="mt-1 text-ink-2">{filtered ? t.habits.emptyFilterText : t.habits.emptyText}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {filtered && (
              <Button variant="soft" onClick={onShowAll}>
                {t.habits.showAll}
              </Button>
            )}
            <Button icon="plus" onClick={onAdd}>
              {t.habits.add}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
