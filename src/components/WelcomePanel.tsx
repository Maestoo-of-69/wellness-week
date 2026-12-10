import Image from "next/image";
import { useT } from "@/lib/i18n";
import { DAYS } from "@/lib/types";
import Button from "./Button";

interface WelcomePanelProps {
  today: number;
  done: number;
  total: number;
  onDayChange: (day: number) => void;
  onAdd: () => void;
}

export default function WelcomePanel({ today, done, total, onDayChange, onAdd }: WelcomePanelProps) {
  const t = useT();
  return (
    <section
      aria-labelledby="welcome-title"
      className="grid overflow-hidden rounded-card border border-line bg-(image:--hero) shadow-card md:grid-cols-[1.35fr_1fr]"
    >
      <div className="p-5 sm:p-8">
        <p className="font-semibold text-brand-ink">{t.welcome.day(today + 1)}</p>
        <h1 id="welcome-title" className="mt-1 text-[28px] leading-tight font-bold tracking-tight sm:text-[34px]">
          {t.welcome.heading}
        </h1>
        <p className="mt-3 text-base text-ink-2">{t.welcome.summary(done, total)}</p>

        <fieldset className="mt-6 min-w-0">
          <legend className="mb-2 text-sm font-medium text-ink-2">{t.welcome.pickDay}</legend>
          <div className="grid max-w-96 grid-cols-7 gap-1.5">
            {Array.from({ length: DAYS }, (_, day) => (
              <button
                key={day}
                type="button"
                aria-label={t.welcome.day(day + 1)}
                aria-pressed={day === today}
                onClick={() => onDayChange(day)}
                className="h-11 rounded-tile border border-line bg-card font-semibold text-ink-2 transition-[scale,background-color,color] duration-150 ease-out hover:bg-brand-soft active:scale-95 aria-pressed:border-transparent aria-pressed:bg-(--btn-to) aria-pressed:text-on-btn"
              >
                {day + 1}
              </button>
            ))}
          </div>
        </fieldset>

        <Button icon="plus" onClick={onAdd} className="mt-6 w-full sm:w-auto">
          {t.habits.add}
        </Button>
      </div>
      <Image
        src="/week-path.svg"
        alt={t.welcome.imageAlt}
        width={480}
        height={300}
        loading="eager"
        className="h-44 w-full object-cover md:h-full"
      />
    </section>
  );
}
