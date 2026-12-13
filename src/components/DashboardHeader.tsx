import { type Lang, useT } from "@/lib/i18n";
import Icon, { type IconName } from "./Icon";

interface DashboardHeaderProps {
  /** Short state of the week, shown under the sidebar menu. */
  status: { day: string; summary: string };
  role: Role;
  onRoleChange: (role: Role) => void;
  view: SectionId;
  onViewChange: (view: SectionId) => void;
  lang: Lang;
  dark: boolean;
  onLangChange: (lang: Lang) => void;
  onThemeToggle: () => void;
}

const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "ru", label: "RU", name: "Русский" },
];

export type Role = "student" | "curator";

/** Tabs by role. The habit tracker (course topic 8) is the student's "Week" group. */
export const SECTIONS = {
  student: [
    { id: "overview", icon: "home", group: "week" },
    { id: "habits", icon: "list", group: "week" },
    { id: "progress", icon: "chart", group: "week" },
    { id: "health", icon: "pulse", group: "healthGroup" },
    { id: "care", icon: "shield", group: "healthGroup" },
    { id: "advice", icon: "bulb", group: "support" },
    { id: "achievements", icon: "medal", group: "support" },
    { id: "method", icon: "book", group: "support" },
  ],
  curator: [
    { id: "cohort", icon: "users", group: "curatorGroup" },
    { id: "alerts", icon: "bell", group: "curatorGroup" },
    { id: "log", icon: "eye", group: "curatorGroup" },
    { id: "method", icon: "book", group: "about" },
  ],
} as const satisfies Record<Role, { id: string; icon: IconName; group: string }[]>;

export type SectionId = (typeof SECTIONS)[Role][number]["id"];
type GroupId = (typeof SECTIONS)[Role][number]["group"];

/** A tab bar at the bottom on phones and tablets, a sidebar from 1024px. */
export default function DashboardHeader({
  status,
  role,
  onRoleChange,
  view,
  onViewChange,
  lang,
  dark,
  onLangChange,
  onThemeToggle,
}: DashboardHeaderProps) {
  const t = useT();
  const sections = SECTIONS[role];
  const label = (id: SectionId | GroupId): string => (id in t.nav ? t.nav[id as keyof typeof t.nav] : t.avega.nav[id as keyof typeof t.avega.nav]);
  return (
    <header className="flex flex-wrap items-center gap-x-2 gap-y-3 py-4 lg:contents">
      <div className="contents lg:sticky lg:top-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:px-1 lg:py-6">
        <div className="flex items-center gap-2.5 whitespace-nowrap lg:px-2 lg:pb-3">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-9 drop-shadow-[0_0_6px_var(--accent-cyan)] lg:size-11"
          >
            <defs>
              <linearGradient id="logo" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="var(--accent-cyan)" />
                <stop offset="1" stopColor="var(--btn-from)" />
              </linearGradient>
            </defs>
            <path
              d="M12 1C12.8 8 16 11.2 23 12 16 12.8 12.8 16 12 23 11.2 16 8 12.8 1 12 8 11.2 11.2 8 12 1Z"
              fill="url(#logo)"
            />
          </svg>
          <span className="flex flex-col">
            <span className="text-xl leading-none font-bold tracking-wide lg:text-2xl">
              AVEGA
            </span>
            <span className="mt-1 text-xs leading-none font-medium text-muted">
              Wellness Week
            </span>
          </span>
        </div>

        <div
          role="group"
          aria-label={t.avega.roles.label}
          className="grid w-full grid-cols-2 rounded-full border border-line bg-card p-1 max-lg:order-last lg:mt-2 lg:mb-1 lg:w-auto lg:mr-3"
        >
          {(["student", "curator"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={role === item}
              onClick={() => onRoleChange(item)}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold text-muted transition-[background-color,color,scale] duration-150 ease-out hover:text-brand-ink active:scale-97 aria-pressed:bg-linear-to-b aria-pressed:from-(--btn-from) aria-pressed:to-(--btn-to) aria-pressed:text-on-btn aria-pressed:shadow-btn"
            >
              <Icon name={item === "student" ? "student" : "users"} className="size-4 lg:max-xl:hidden" />
              {t.avega.roles[item]}
            </button>
          ))}
        </div>

        <nav
          aria-label={t.nav.label}
          className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:pb-0 lg:backdrop-blur-none"
        >
          <ul className="flex overflow-x-auto [scrollbar-width:none] lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pr-3">
            {sections.map(({ id, icon, group }, index) => (
              <li key={id} className="min-w-[5.5rem] flex-1 lg:min-w-0">
                {group !== sections[index - 1]?.group && (
                  <p className="px-4 pt-4 pb-1.5 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase max-lg:hidden">
                    {label(group)}
                  </p>
                )}
                <button
                  type="button"
                  aria-current={view === id ? "page" : undefined}
                  onClick={(event) => {
                    event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                    onViewChange(id);
                  }}
                  className="group flex min-h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink-2 transition-[translate,background-color,color,box-shadow] duration-200 ease-out aria-[current]:font-semibold aria-[current]:text-brand-ink lg:min-h-12 lg:-translate-x-1 lg:flex-row lg:justify-start lg:gap-3.5 lg:rounded-2xl lg:px-3.5 lg:text-base lg:text-ink lg:hover:bg-brand-soft lg:hover:text-brand-ink lg:active:scale-97 lg:aria-[current]:translate-x-3 lg:aria-[current]:bg-linear-to-b lg:aria-[current]:from-(--btn-from) lg:aria-[current]:to-(--btn-to) lg:aria-[current]:text-on-btn lg:aria-[current]:shadow-btn lg:aria-[current]:ring-4 lg:aria-[current]:ring-accent-blue/15"
                >
                  <span className="grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 group-aria-[current]:bg-linear-to-b group-aria-[current]:from-(--btn-from) group-aria-[current]:to-(--btn-to) group-aria-[current]:text-on-btn lg:contents">
                    <Icon name={icon} className="size-[22px]" />
                  </span>
                  <span className="max-w-full px-0.5 text-center leading-tight lg:text-left">{label(id)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className={`mt-auto px-4 pt-6 text-sm max-lg:hidden ${role === "curator" ? "invisible" : ""}`}>
          <p className="flex items-center gap-3 font-medium">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-accent-green ring-3 ring-accent-green/20"
            />
            {status.day}
          </p>
          <p className="mt-1.5 text-muted">{status.summary}</p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2 lg:z-1 lg:col-start-2 lg:row-start-1 lg:mt-6 lg:gap-3 lg:self-start lg:justify-self-end">
        <div
          role="group"
          aria-label={t.language}
          className="flex rounded-full border border-line bg-card p-0.5"
        >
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
