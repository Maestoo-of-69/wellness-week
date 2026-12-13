import { useT } from "@/lib/i18n";
import Icon from "./Icon";

interface WeeklyCalendarProps {
  habitName: string;
  done: boolean[];
  today: number;
  onToggle: (day: number) => void;
}

const STYLES = {
  done: "bg-green-soft text-green-ink",
  missed: "bg-card-soft text-muted",
  open: "bg-card text-muted",
  future: "border-dashed bg-transparent text-muted",
};

/** Seven day buttons of one habit. Each status has its own icon and spoken label. */
export default function WeeklyCalendar({ habitName, done, today, onToggle }: WeeklyCalendarProps) {
  const t = useT();
  return (
    <ol aria-label={t.habits.week(habitName)} className="grid grid-cols-7 gap-1">
      {done.map((isDone, day) => {
        const status = day > today ? "future" : isDone ? "done" : day === today ? "open" : "missed";
        const border = day === today ? "border-2 border-brand" : "border border-line enabled:hover:border-brand";
        return (
          <li key={day} className="relative">
            {/* A link between neighbouring marks makes the streak visible. */}
            {isDone && done[day + 1] && day < today && (
              <span aria-hidden="true" className="stamp absolute top-[26px] -right-1.5 z-1 h-1.5 w-2 bg-accent-green" />
            )}
            <button
              type="button"
              disabled={status === "future"}
              aria-label={t.habits.day(day + 1, t.habits.status[status])}
              aria-pressed={status === "done"}
              aria-current={day === today ? "date" : undefined}
              onClick={() => onToggle(day)}
              className={`flex h-13 w-full flex-col items-center justify-center rounded-xl text-xs font-semibold transition-[scale,background-color] duration-150 ease-out enabled:active:scale-95 ${border} ${STYLES[status]}`}
            >
              {day + 1}
              <span className="mt-0.5 grid h-[18px] place-items-center">
                {status === "done" && (
                  <span className="stamp grid size-[18px] place-items-center rounded-full bg-green text-card">
                    <Icon name="check" className="size-3.5" />
                  </span>
                )}
                {status === "missed" && <Icon name="minus" className="size-4" />}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
