import Image from "next/image";
import { useT } from "@/lib/i18n";
import { percent } from "@/lib/progress";
import { DAYS } from "@/lib/types";
import Button from "./Button";

interface WelcomePanelProps {
  today: number;
  /** Habits done on each day. */
  doneByDay: number[];
  total: number;
  onDayChange: (day: number) => void;
  onAdd: () => void;
}

export default function WelcomePanel({ today, doneByDay, total, onDayChange, onAdd }: WelcomePanelProps) {
  const t = useT();
  return (
    <section id="overview" aria-labelledby="welcome-title" className="scroll-mt-4">
      <div className="pb-5 lg:pr-56 lg:pl-2">
        <h1 id="welcome-title" className="text-[28px] leading-[1.15] font-bold tracking-tight sm:text-[34px]">
          {t.welcome.heading}
        </h1>
        <p className="mt-1.5 text-base text-muted">{t.welcome.summary(doneByDay[today], total)}</p>
      </div>

      <div className="grid overflow-hidden rounded-card border border-line bg-card shadow-card md:grid-cols-2 xl:grid-cols-[1fr_1.35fr]">
        <div className="relative h-52 sm:h-64 md:order-last md:h-auto md:min-h-72">
          <Image
            src="/morning-run.jpg"
            alt={t.welcome.imageAlt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            loading="eager"
            className="object-cover object-[35%_12%] dark:brightness-75"
          />
        </div>

        <div className="flex flex-col justify-center p-5 sm:p-7">
          <fieldset className="min-w-0">
            <legend className="text-sm text-muted">{t.welcome.pickDay}</legend>
            <p className="mt-0.5 mb-4 text-[28px] leading-tight font-bold tracking-tight">{t.welcome.day(today + 1)}</p>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {Array.from({ length: DAYS }, (_, day) => {
                const share = day > today ? 0 : percent(doneByDay[day], total);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-label={t.welcome.day(day + 1)}
                    aria-pressed={day === today}
                    onClick={() => onDayChange(day)}
                    className="group flex h-14 flex-col items-center justify-center gap-1.5 rounded-tile border border-line bg-pill px-1.5 font-semibold text-ink-2 transition-[scale,background-color,color] duration-150 ease-out hover:bg-brand-soft active:scale-95 aria-pressed:border-transparent aria-pressed:bg-linear-to-b aria-pressed:from-(--btn-from) aria-pressed:to-(--btn-to) aria-pressed:text-on-btn aria-pressed:shadow-btn"
                  >
                    {day + 1}
                    <span
                      aria-hidden="true"
                      className="h-1 w-full max-w-7 overflow-hidden rounded-full bg-control/30 group-aria-pressed:bg-on-btn/30"
                    >
                      <span
                        className={`block h-full origin-left rounded-full transition-[scale] duration-300 ease-out group-aria-pressed:bg-on-btn ${share === 100 ? "bg-accent-green" : "bg-accent-blue"}`}
                        style={{ scale: `${share / 100} 1` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <Button icon="plus" onClick={onAdd} className="mt-6 w-full sm:w-fit">
            {t.habits.add}
          </Button>
        </div>
      </div>
    </section>
  );
}
