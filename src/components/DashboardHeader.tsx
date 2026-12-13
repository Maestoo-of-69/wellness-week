import { useEffect, useState } from "react";
import { type Lang, useT } from "@/lib/i18n";
import Icon, { type IconName } from "./Icon";

interface DashboardHeaderProps {
  /** Short state of the week, shown under the sidebar menu. */
  status: { day: string; summary: string };
  lang: Lang;
  dark: boolean;
  onLangChange: (lang: Lang) => void;
  onThemeToggle: () => void;
}

const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "ru", label: "RU", name: "Русский" },
];

const SECTIONS = [
  { id: "overview", icon: "home", group: "week" },
  { id: "habits", icon: "list", group: "week" },
  { id: "progress", icon: "chart", group: "week" },
  { id: "advice", icon: "bulb", group: "support" },
  { id: "achievements", icon: "medal", group: "support" },
] as const satisfies { id: string; icon: IconName; group: string }[];

type SectionId = (typeof SECTIONS)[number]["id"];

/** The section being read: the last one whose top has passed the upper part of the screen. */
function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>("overview");
  useEffect(() => {
    function update() {
      const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const tops = SECTIONS.map(({ id }) => ({ id, top: document.getElementById(id)?.getBoundingClientRect().top ?? Infinity }));
      const last = (atEnd ? tops : tops.filter(({ top }) => top < innerHeight * 0.35)).at(-1);
      // Two sections can stand side by side: then the one chosen in the menu wins.
      const row = tops.filter(({ top }) => last && Math.abs(top - last.top) < 2);
      setActive((row.find(({ id }) => `#${id}` === location.hash) ?? row[0])?.id ?? "overview");
    }
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("hashchange", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("hashchange", update);
    };
  }, []);
  return active;
}

/** A top bar on phones and tablets, a sidebar from 1024px. */
export default function DashboardHeader({ status, lang, dark, onLangChange, onThemeToggle }: DashboardHeaderProps) {
  const t = useT();
  const active = useActiveSection();
  return (
    <header className="flex flex-wrap items-center gap-x-2 gap-y-3 py-4 md:gap-x-6 lg:contents">
      <div className="contents lg:sticky lg:top-0 lg:col-start-1 lg:row-start-1 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:px-1 lg:py-6">
        <div className="flex items-center gap-2.5 whitespace-nowrap lg:px-2 lg:pb-3">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-9 drop-shadow-[0_0_6px_var(--accent-cyan)] lg:size-11">
            <defs>
              <linearGradient id="logo" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="var(--accent-cyan)" />
                <stop offset="1" stopColor="var(--btn-from)" />
              </linearGradient>
            </defs>
            <path d="M12 1C12.8 8 16 11.2 23 12 16 12.8 12.8 16 12 23 11.2 16 8 12.8 1 12 8 11.2 11.2 8 12 1Z" fill="url(#logo)" />
          </svg>
          <span className="flex flex-col">
            <span className="text-xl leading-none font-bold tracking-wide lg:text-2xl">AVEGA</span>
            <span className="mt-1 text-xs leading-none font-medium text-muted">Wellness Week</span>
          </span>
        </div>

        <nav aria-label={t.nav.label} className="order-last w-full md:order-none md:w-auto">
          <ul className="grid grid-cols-3 gap-1 md:flex lg:flex-col">
            {SECTIONS.map(({ id, icon, group }, index) => (
              <li key={id} className={id === "overview" || id === "achievements" ? "max-lg:hidden" : undefined}>
                {group !== SECTIONS[index - 1]?.group && (
                  <p className="px-4 pt-4 pb-1.5 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase max-lg:hidden">
                    {t.nav[group]}
                  </p>
                )}
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  className="flex min-h-11 items-center justify-center gap-3.5 rounded-full px-4 font-medium text-ink-2 transition-colors hover:bg-brand-soft hover:text-brand-ink lg:justify-start lg:rounded-2xl lg:border-[1.5px] lg:border-transparent lg:px-3.5 lg:text-ink lg:aria-[current]:border-accent-blue lg:aria-[current]:bg-brand-soft lg:aria-[current]:font-semibold lg:aria-[current]:text-brand-ink lg:aria-[current]:ring-3 lg:aria-[current]:ring-accent-blue/15"
                >
                  <Icon name={icon} className="size-[22px] max-lg:hidden" />
                  {t.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto px-4 pt-6 text-sm max-lg:hidden">
          <p className="flex items-center gap-3 font-medium">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-accent-green ring-3 ring-accent-green/20" />
            {status.day}
          </p>
          <p className="mt-1.5 text-muted">{status.summary}</p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2 lg:z-1 lg:col-start-2 lg:row-start-1 lg:mt-7 lg:gap-3 lg:self-start lg:justify-self-end">
        <div role="group" aria-label={t.language} className="flex rounded-full border border-line bg-card p-0.5">
          {LANGS.map(({ code, label, name }) => (
            <button
              key={code}
              type="button"
              lang={code}
              title={name}
              aria-pressed={lang === code}
              onClick={() => onLangChange(code)}
              className="min-h-11 min-w-10 rounded-full text-sm font-semibold text-muted transition-colors hover:text-brand-ink aria-pressed:bg-brand-soft aria-pressed:text-brand-ink lg:min-w-12"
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
