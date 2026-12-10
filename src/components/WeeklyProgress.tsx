import { useT } from "@/lib/i18n";
import { dayDone, percent, weekProgress } from "@/lib/progress";
import { DAYS, type Habit } from "@/lib/types";

interface WeeklyProgressProps {
  habits: Habit[];
  today: number;
}

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

export default function WeeklyProgress({ habits, today }: WeeklyProgressProps) {
  const t = useT();
  const week = weekProgress(habits, today);

  return (
    <section
      id="progress"
      aria-labelledby="progress-title"
      className="scroll-mt-4 rounded-card border border-line bg-card p-5 shadow-card"
    >
      <h2 id="progress-title" className="text-xl font-bold">
        {t.progress.heading}
      </h2>

      <div className="mt-4 flex items-center gap-5">
        <div
          role="progressbar"
          aria-label={t.progress.heading}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={week.percent}
          className="relative grid size-32 shrink-0 place-items-center"
        >
          <svg viewBox="0 0 120 120" aria-hidden="true" className="absolute inset-0 -rotate-90">
            <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="12" className="stroke-brand-soft" />
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - week.percent / 100)}
              className={`stroke-brand transition-[stroke-dashoffset] duration-300 ease-out ${week.percent === 0 ? "opacity-0" : ""}`}
            />
          </svg>
          <span className="text-[30px] font-bold tabular-nums">{week.percent}%</span>
        </div>
        <div>
          <p className="font-semibold">{t.progress.marks(week.done, week.total)}</p>
          <p className="mt-1 text-sm text-muted">{t.progress.formula}</p>
        </div>
      </div>

      <h3 className="mt-6 text-sm font-semibold text-ink-2">{t.progress.byDay}</h3>
      <ol className="mt-3 grid grid-cols-7 gap-2">
        {Array.from({ length: DAYS }, (_, day) => {
          const done = day > today ? 0 : dayDone(habits, day);
          return (
            <li key={day} className="relative text-center text-xs font-semibold text-muted tabular-nums">
              <span className="sr-only">{t.progress.bar(day + 1, done, habits.length)}</span>
              <span aria-hidden="true">
                <span className="block">{day > today ? "–" : done}</span>
                <span className="my-1 flex h-20 items-end overflow-hidden rounded-lg bg-brand-soft">
                  <span className="block w-full rounded-lg bg-brand" style={{ height: `${percent(done, habits.length)}%` }} />
                </span>
                <span className={`block rounded-full ${day === today ? "bg-(--btn-to) text-on-btn" : ""}`}>{day + 1}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
