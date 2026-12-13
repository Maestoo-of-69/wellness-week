import { useState } from "react";
import { useT } from "@/lib/i18n";
import { dayDone, percent } from "@/lib/progress";
import { CATEGORIES, DAYS, type Filter, type Habit } from "@/lib/types";
import { CATEGORY_ACCENT } from "./Icon";

const columnCentre = (day: number) => ((day + 0.5) / DAYS) * 100;

/** Share of habits done on each day up to the current one, as points of a 100 x 100 plot. */
function toPoints(habits: Habit[], today: number) {
  return Array.from({ length: today + 1 }, (_, day) => {
    const done = dayDone(habits, day);
    return { done, x: columnCentre(day), y: 100 - percent(done, habits.length) };
  });
}

const toLine = (points: { x: number; y: number }[]) => points.map(({ x, y }) => `${x} ${y}`).join("L");

/** The lines are SVG; the dots and labels are HTML, so they never stretch. */
export default function TrendChart({ habits, today }: { habits: Habit[]; today: number }) {
  const t = useT();
  const [series, setSeries] = useState<Filter>("all");
  const shown = series === "all" ? habits : habits.filter((habit) => habit.category === series);
  const points = toPoints(shown, today);
  const line = toLine(points);

  return (
    <>
      <div role="group" aria-label={t.progress.series} className="flex flex-wrap gap-2">
        {(["all", ...CATEGORIES] as const).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={series === item}
            onClick={() => setSeries(item)}
            className="pill-tab px-4 text-sm"
          >
            {t.categories[item]}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <div aria-hidden="true" className="relative w-9 text-right text-xs text-muted tabular-nums">
          {[100, 50, 0].map((value) => (
            <span key={value} className="absolute right-0 -translate-y-1/2" style={{ top: `${24 + (100 - value) * 2.24}px` }}>
              {value}%
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="rounded-t-xl border border-b-0 border-line bg-card-soft pt-6">
          <div className={`relative h-56 ${series === "all" ? "text-accent-blue" : CATEGORY_ACCENT[series]}`}>
            <span
              className="absolute -top-6 bottom-0 bg-brand-soft/60"
              style={{ left: `${(today / DAYS) * 100}%`, width: `${100 / DAYS}%` }}
            />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <defs>
                <linearGradient id="trend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="currentColor" stopOpacity=".3" />
                  <stop offset="1" stopColor="currentColor" stopOpacity=".03" />
                </linearGradient>
              </defs>
              {points.map(({ x }) => (
                <path key={x} d={`M${x} -10V100`} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
              ))}
              {[0, 50, 100].map((y) => (
                <path
                  key={y}
                  d={`M0 ${y}H100`}
                  stroke="var(--control)"
                  strokeOpacity=".4"
                  strokeDasharray={y === 100 ? undefined : "4 5"}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {series !== "all" && (
                <path
                  d={`M${toLine(toPoints(habits, today))}`}
                  fill="none"
                  stroke="var(--control)"
                  strokeOpacity=".7"
                  strokeWidth="2"
                  strokeDasharray="2 5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              )}
              <path d={`M${points[0].x} 100L${line}L${points[today].x} 100Z`} fill="url(#trend)" />
              <path
                d={`M${line}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {points.map(({ done, x, y }, day) => (
              <span key={day} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                <span
                  className={`absolute size-3 -translate-1/2 rounded-full border-2 border-current ${day === today ? "bg-current" : "bg-card"}`}
                />
                <span className="absolute bottom-2 -translate-x-1/2 text-sm font-bold text-ink tabular-nums">{done}</span>
              </span>
            ))}
          </div>
        </div>
        <ol className="col-start-2 mt-2 grid grid-cols-7 text-center text-sm text-muted tabular-nums">
          {Array.from({ length: DAYS }, (_, day) => (
            <li key={day}>
              <span className="sr-only">{t.progress.bar(day + 1, points[day]?.done ?? 0, shown.length)}</span>
              <span
                aria-hidden="true"
                className={`inline-grid size-7 place-items-center rounded-full font-semibold ${day === today ? "bg-(--btn-to) text-on-btn" : ""}`}
              >
                {day + 1}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
