import { useT } from "@/lib/i18n";
import { focusCategory } from "@/lib/progress";
import type { Habit } from "@/lib/types";
import Icon, { CATEGORY_TONE } from "./Icon";

interface AdviceListProps {
  habits: Habit[];
  today: number;
}

/** Shows tips for the category with the lowest completion rate. */
export default function AdviceList({ habits, today }: AdviceListProps) {
  const t = useT();
  const focus = focusCategory(habits, today);

  return (
    <section
      id="advice"
      aria-labelledby="advice-title"
      className="scroll-mt-4 rounded-card border border-line bg-card p-5 shadow-card sm:p-6"
    >
      <h2 id="advice-title" className="text-xl font-bold">
        {t.advice.heading}
      </h2>
      {focus ? (
        <>
          <p className="mt-3 w-fit rounded-xl bg-amber-soft px-3 py-1 text-sm font-semibold text-amber-ink">
            {t.advice.focus(t.categories[focus.category], focus.percent)}
          </p>
          <h3 className="mt-5 font-semibold">{t.advice.now}</h3>
          <ul className="mt-3 grid gap-4 md:max-xl:grid-cols-3">
            {t.advice.tips[focus.category].map((tip) => (
              <li key={tip} className="flex items-center gap-4">
                <span className={`grid size-11 shrink-0 place-items-center rounded-tile ${CATEGORY_TONE[focus.category]}`}>
                  <Icon name={focus.category} className="size-[22px]" />
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1 text-ink-2">{t.advice.noFocus}</p>
      )}
      <p className="mt-4 text-sm text-muted">{t.advice.disclaimer}</p>
    </section>
  );
}
