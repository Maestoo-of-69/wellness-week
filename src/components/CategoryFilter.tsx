import { useT } from "@/lib/i18n";
import { categoryProgress, ON_TRACK } from "@/lib/progress";
import { CATEGORIES, type Filter, type Habit } from "@/lib/types";
import Icon, { CATEGORY_ACCENT, CATEGORY_TONE } from "./Icon";
import Sparkline from "./Sparkline";

interface CategoryFilterProps {
  habits: Habit[];
  today: number;
  value: Filter;
  onChange: (filter: Filter) => void;
}

/** Category tiles: each one shows how its week is going and filters the list below. */
export default function CategoryFilter({ habits, today, value, onChange }: CategoryFilterProps) {
  const t = useT();
  const shown = value === "all" ? habits.length : categoryProgress(habits, value, today).count;
  return (
    <div role="group" aria-label={t.habits.filter}>
      <div className="mb-4 flex items-center gap-4">
        <button type="button" aria-pressed={value === "all"} onClick={() => onChange("all")} className="pill-tab">
          {t.categories.all}
        </button>
        <p role="status" className="text-sm text-muted">
          {t.habits.shown(shown, habits.length)}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {CATEGORIES.map((category) => {
          const { count, percent, byDay } = categoryProgress(habits, category, today);
          const onTrack = percent >= ON_TRACK;
          const state =
            count === 0
              ? "border-line bg-card-soft"
              : onTrack
                ? "border-accent-green/55 bg-tile-ok shadow-[0_0_14px_rgb(34_179_94/0.16)]"
                : "border-accent-amber/55 bg-tile-warn shadow-[0_0_14px_rgb(242_169_59/0.12)]";
          return (
            <button
              key={category}
              type="button"
              aria-pressed={value === category}
              onClick={() => onChange(category)}
              className={`flex w-full min-w-0 flex-col items-start rounded-card border-[1.5px] p-4 text-left transition-[scale,translate,border-color] duration-150 ease-out active:scale-98 aria-pressed:border-accent-blue aria-pressed:ring-3 aria-pressed:ring-accent-blue/20 pointer-fine:hover:-translate-y-0.5 ${state}`}
            >
              <span className={`grid size-12 place-items-center rounded-tile ${CATEGORY_TONE[category]}`}>
                <Icon name={category} className="size-6" />
              </span>
              <span className="mt-3 font-semibold">{t.categories[category]}</span>
              {count === 0 ? (
                <span className="mt-1.5 text-sm text-ink-2">{t.habits.count(0)}</span>
              ) : (
                <>
                  <span
                    className={`mt-2 rounded-full px-2.5 py-0.5 text-sm font-semibold ${onTrack ? "bg-green-soft text-green-ink" : "bg-amber-soft text-amber-ink"}`}
                  >
                    {t.habits.soFar(percent)}
                  </span>
                  <Sparkline values={byDay} className={`mt-3 w-full ${CATEGORY_ACCENT[category]}`} />
                  <span className="mt-2 text-sm text-ink-2">{onTrack ? t.habits.onTrack : t.habits.behind}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
