import { useT } from "@/lib/i18n";
import { weekProgress } from "@/lib/progress";
import type { Habit } from "@/lib/types";
import TrendChart from "./TrendChart";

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
      className="scroll-mt-4 rounded-card border border-line bg-card p-5 shadow-card sm:p-6"
    >
      <h2 id="progress-title" className="text-xl font-bold">
        {t.progress.heading}
      </h2>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[180px_minmax(0,1fr)] lg:items-center">
        <div className="flex items-center gap-5 lg:flex-col lg:text-center">
          <div
            role="progressbar"
            aria-label={t.progress.heading}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={week.percent}
            className="relative grid size-32 shrink-0 place-items-center sm:size-40"
          >
            <svg viewBox="0 0 120 120" aria-hidden="true" className="absolute inset-0 -rotate-90">
              <defs>
                <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--accent-cyan)" />
                  <stop offset="1" stopColor="var(--brand)" />
                </linearGradient>
              </defs>
              <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="13" className="stroke-brand-soft" />
              <circle
                cx="60"
                cy="60"
                r={RADIUS}
                fill="none"
                stroke="url(#ring)"
                strokeWidth="13"
                strokeLinecap="round"
                strokeDasharray={LENGTH}
                strokeDashoffset={LENGTH * (1 - week.percent / 100)}
                className={`transition-[stroke-dashoffset] duration-300 ease-out ${week.percent === 0 ? "opacity-0" : ""}`}
              />
            </svg>
            <span className="text-[28px] font-bold tracking-tight tabular-nums">{week.percent}%</span>
          </div>
          <div>
            <p className="font-semibold">{t.progress.marks(week.done, week.total)}</p>
            <p className="mt-1 text-sm text-muted">{t.progress.formula}</p>
          </div>
        </div>

        <div className="min-w-0">
          <TrendChart habits={habits} today={today} />
        </div>
      </div>
    </section>
  );
}
