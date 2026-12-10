import { type Lang, useT } from "@/lib/i18n";
import Icon from "./Icon";

interface DashboardHeaderProps {
  lang: Lang;
  dark: boolean;
  onLangChange: (lang: Lang) => void;
  onThemeToggle: () => void;
}

const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "ru", label: "RU", name: "Русский" },
];

export default function DashboardHeader({ lang, dark, onLangChange, onThemeToggle }: DashboardHeaderProps) {
  const t = useT();
  return (
    <header className="flex flex-wrap items-center gap-x-2 gap-y-3 md:gap-x-6 py-4">
      <div className="flex items-center gap-2.5 text-lg font-bold whitespace-nowrap">
        <span className="grid size-9 place-items-center rounded-xl bg-linear-to-b from-(--btn-from) to-(--btn-to) text-on-btn">
          <Icon name="check" className="size-6" />
        </span>
        Wellness Week
      </div>

      <nav aria-label={t.nav.label} className="order-last w-full md:order-none md:w-auto">
        <ul className="grid grid-cols-3 gap-1 md:flex">
          {(["habits", "progress", "advice"] as const).map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="flex min-h-11 items-center justify-center rounded-full px-4 font-medium text-ink-2 transition-colors hover:bg-brand-soft hover:text-brand-ink"
              >
                {t.nav[id]}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <div role="group" aria-label={t.language} className="flex rounded-full border border-line bg-card p-0.5">
          {LANGS.map(({ code, label, name }) => (
            <button
              key={code}
              type="button"
              lang={code}
              title={name}
              aria-pressed={lang === code}
              onClick={() => onLangChange(code)}
              className="min-h-11 min-w-11 rounded-full text-sm font-semibold text-muted transition-colors hover:text-brand-ink aria-pressed:bg-brand-soft aria-pressed:text-brand-ink"
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={t.darkTheme}
          title={t.darkTheme}
          aria-pressed={dark}
          onClick={onThemeToggle}
          className="grid size-11 place-items-center rounded-full border border-line bg-card text-ink-2 transition-colors hover:text-brand-ink"
        >
          <Icon name={dark ? "sun" : "moon"} />
        </button>
      </div>
    </header>
  );
}
