"use client";

import { useEffect, useState } from "react";
import { dictionaries, habitText, I18nContext, type Lang } from "@/lib/i18n";
import { achievements, bestHabit, dayDone, mostMissedHabit, percent, streak } from "@/lib/progress";
import { createSampleWeek } from "@/lib/sample-data";
import { LANG_KEY, STATE_KEY, THEME_KEY, writeItem } from "@/lib/storage";
import { DAYS, type Filter, type Habit, type HabitDraft, type WeekState } from "@/lib/types";
import AchievementCard from "./AchievementCard";
import AdviceList from "./AdviceList";
import Button from "./Button";
import CategoryFilter from "./CategoryFilter";
import Confetti from "./Confetti";
import ConfirmDialog from "./ConfirmDialog";
import DashboardHeader from "./DashboardHeader";
import Footer from "./Footer";
import HabitForm from "./HabitForm";
import HabitList from "./HabitList";
import Icon from "./Icon";
import LanguageDialog from "./LanguageDialog";
import StatisticsCard from "./StatisticsCard";
import WeeklyProgress from "./WeeklyProgress";
import WelcomePanel from "./WelcomePanel";

type OpenDialog = { type: "add" } | { type: "edit"; habit: Habit } | { type: "remove"; habit: Habit } | { type: "reset" };

interface DashboardProps {
  initialWeek: WeekState;
  initialLang: Lang;
  initialDark: boolean;
  /** Save changes in the browser. Off for the prerendered copy. */
  persist?: boolean;
  askLanguage?: boolean;
}

export default function Dashboard({
  initialWeek,
  initialLang,
  initialDark,
  persist = false,
  askLanguage = false,
}: DashboardProps) {
  const [week, setWeek] = useState(initialWeek);
  const [lang, setLang] = useState(initialLang);
  const [dark, setDark] = useState(initialDark);
  const [filter, setFilter] = useState<Filter>("all");
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [choosingLang, setChoosingLang] = useState(askLanguage);
  const [toast, setToast] = useState("");
  const [celebrating, setCelebrating] = useState(false);

  const t = dictionaries[lang];
  const { habits, today } = week;
  const nameOf = (habit: Habit) => habitText(habit, t).name;

  useEffect(() => {
    if (persist) writeItem(STATE_KEY, JSON.stringify(week));
  }, [persist, week]);

  useEffect(() => {
    if (persist) document.documentElement.lang = lang;
  }, [persist, lang]);

  // Turns on the small "stamp" animations once the page has settled.
  useEffect(() => {
    if (!persist) return;
    const timer = setTimeout(() => {
      document.documentElement.dataset.live = "";
    }, 300);
    return () => clearTimeout(timer);
  }, [persist]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  function changeLang(next: Lang) {
    setLang(next);
    setChoosingLang(false);
    writeItem(LANG_KEY, next);
  }

  function toggleTheme() {
    const theme = dark ? "light" : "dark";
    setDark(!dark);
    document.documentElement.dataset.theme = theme;
    writeItem(THEME_KEY, theme);
  }

  function showToast(text: string, celebrate = false) {
    setToast(text);
    setCelebrating(celebrate);
  }

  function changeHabit(id: string, change: (habit: Habit) => Habit) {
    return habits.map((habit) => (habit.id === id ? change(habit) : habit));
  }

  function toggleDay(id: string, day: number) {
    const next = changeHabit(id, (habit) => ({
      ...habit,
      done: habit.done.map((mark, index) => (index === day ? !mark : mark)),
    }));
    const before = achievements(habits, today);
    const earned = achievements(next, today).find((item, index) => item.earned && !before[index].earned);
    setWeek({ ...week, habits: next });
    if (earned) showToast(t.toast.achievement(t.achievements.items[earned.id][0]), true);
  }

  function addHabit(draft: HabitDraft) {
    const habit: Habit = { ...draft, id: crypto.randomUUID(), done: Array(DAYS).fill(false) };
    setWeek((current) => ({ ...current, habits: [habit, ...current.habits] }));
    setFilter("all"); // otherwise the new habit could be hidden by the filter
    setDialog(null);
    showToast(t.toast.added(draft.name));
  }

  function editHabit(target: Habit, draft: HabitDraft) {
    const old = habitText(target, t);
    const textChanged = old.name !== draft.name || old.goal !== draft.goal;
    const next = changeHabit(target.id, (habit) =>
      // A sample with new text becomes the user's own habit and is no longer translated.
      textChanged ? { ...habit, ...draft, sampleKey: undefined } : { ...habit, category: draft.category },
    );
    setWeek({ ...week, habits: next });
    setDialog(null);
    showToast(t.toast.updated(draft.name));
  }

  function removeHabit(target: Habit) {
    setWeek((current) => ({ ...current, habits: current.habits.filter((habit) => habit.id !== target.id) }));
    setDialog(null);
    showToast(t.toast.removed(nameOf(target)));
    // The button that had focus is gone, so move focus to the section heading.
    requestAnimationFrame(() => document.getElementById("habits-title")?.focus());
  }

  function resetWeek() {
    setWeek(createSampleWeek());
    setFilter("all");
    setDialog(null);
    showToast(t.toast.reset);
  }

  const doneByDay = Array.from({ length: DAYS }, (_, day) => dayDone(habits, day));
  const doneToday = doneByDay[today];
  const best = bestHabit(habits, today);
  const missed = mostMissedHabit(habits, today);
  const longest = habits.reduce<{ habit: Habit; days: number } | null>((top, habit) => {
    const days = streak(habit, today);
    return days > (top?.days ?? 0) ? { habit, days } : top;
  }, null);

  return (
    <I18nContext value={t}>
      <title>{t.title}</title>
      <a
        href="#habits"
        className="fixed top-2 left-2 z-10 -translate-y-20 rounded-full bg-card px-5 py-3 font-semibold text-brand-ink shadow-card focus:translate-y-0"
      >
        {t.skip}
      </a>

      <svg
        viewBox="0 0 1400 170"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-1 h-44 w-full"
      >
        <path d="M0 0H1400V60C1150 130 900 40 650 90S200 150 0 90Z" fill="var(--wave-1)" opacity=".6" />
        <path d="M0 0H1400V30C1100 100 850 10 600 60S150 110 0 50Z" fill="var(--wave-2)" opacity=".7" />
      </svg>

      <div className="mx-auto max-w-[1560px] px-4 sm:px-6 lg:grid lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-x-6 xl:grid-cols-[236px_minmax(0,1fr)] xl:gap-x-8">
        <DashboardHeader
          status={{ day: t.welcome.day(today + 1), summary: `${t.stats.today}: ${doneToday} / ${habits.length}` }}
          lang={lang}
          dark={dark}
          onLangChange={changeLang}
          onThemeToggle={toggleTheme}
        />

        <div className="lg:col-start-2 lg:row-start-1 lg:pt-6">
          <main className="grid grid-cols-1 gap-5">
            <WelcomePanel
              today={today}
              doneByDay={doneByDay}
              total={habits.length}
              onDayChange={(day) => setWeek((current) => ({ ...current, today: day }))}
              onAdd={() => setDialog({ type: "add" })}
            />

            <section aria-labelledby="stats-title">
              <h2 id="stats-title" className="sr-only">
                {t.stats.heading}
              </h2>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <StatisticsCard
                  icon="check"
                  tone="bg-brand-soft text-brand-ink"
                  label={t.stats.today}
                  value={`${doneToday} / ${habits.length}`}
                  hint={t.stats.todayHint(percent(doneToday, habits.length))}
                />
                <StatisticsCard
                  icon="flame"
                  tone="bg-amber-soft text-amber-ink"
                  label={t.stats.streak}
                  value={t.stats.streakValue(longest?.days ?? 0)}
                  hint={longest ? nameOf(longest.habit) : t.stats.noBest}
                />
                <StatisticsCard
                  icon="star"
                  tone="bg-green-soft text-green-ink"
                  label={t.stats.best}
                  value={best ? nameOf(best.habit) : t.stats.none}
                  hint={best ? t.stats.bestHint(best.count, today + 1) : t.stats.noBest}
                />
                <StatisticsCard
                  icon="alert"
                  tone="bg-red-soft text-red"
                  label={t.stats.missed}
                  value={missed ? nameOf(missed.habit) : t.stats.none}
                  hint={missed ? t.stats.missedHint(missed.count) : t.stats.noMissed}
                />
              </ul>
            </section>

            <section id="habits" aria-labelledby="habits-title" className="scroll-mt-4">
              <div className="mb-4 rounded-card border border-line bg-card p-4 shadow-card sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 id="habits-title" tabIndex={-1} className="text-xl font-bold">
                    {t.habits.heading}
                  </h2>
                  <Button variant="soft" icon="reset" onClick={() => setDialog({ type: "reset" })}>
                    {t.reset.button}
                  </Button>
                </div>
                <CategoryFilter habits={habits} today={today} value={filter} onChange={setFilter} />
              </div>
              <HabitList
                habits={habits}
                filter={filter}
                today={today}
                onToggle={toggleDay}
                onEdit={(habit) => setDialog({ type: "edit", habit })}
                onRemove={(habit) => setDialog({ type: "remove", habit })}
                onAdd={() => setDialog({ type: "add" })}
                onShowAll={() => setFilter("all")}
              />
            </section>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
              <WeeklyProgress habits={habits} today={today} />
              <AdviceList habits={habits} today={today} />
            </div>

            <section
              id="achievements"
              aria-labelledby="achievements-title"
              className="scroll-mt-4 rounded-card border border-line bg-card p-4 shadow-card sm:p-5"
            >
              <h2 id="achievements-title" className="mb-4 text-xl font-bold">
                {t.achievements.heading}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {achievements(habits, today).map((item) => (
                  <AchievementCard key={item.id} {...item} />
                ))}
              </ul>
            </section>
          </main>

          <Footer />
        </div>
      </div>

      {choosingLang && <LanguageDialog onChoose={changeLang} />}
      {dialog?.type === "add" && (
        <HabitForm takenNames={habits.map(nameOf)} onSubmit={addHabit} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === "edit" && (
        <HabitForm
          initial={{ ...habitText(dialog.habit, t), category: dialog.habit.category }}
          takenNames={habits.filter((habit) => habit.id !== dialog.habit.id).map(nameOf)}
          onSubmit={(draft) => editHabit(dialog.habit, draft)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === "remove" && (
        <ConfirmDialog
          title={t.removeDialog.title}
          text={t.removeDialog.text(nameOf(dialog.habit))}
          confirmLabel={t.removeDialog.confirm}
          onConfirm={() => removeHabit(dialog.habit)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === "reset" && (
        <ConfirmDialog
          title={t.reset.title}
          text={t.reset.text}
          confirmLabel={t.reset.confirm}
          onConfirm={resetWeek}
          onClose={() => setDialog(null)}
        />
      )}

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-10 flex justify-center">
        {toast && (
          <p
            key={toast}
            className="toast relative flex items-center gap-2 rounded-full border border-line bg-card px-5 py-3 font-semibold shadow-card"
          >
            <Icon name="check" className="size-5 text-green" />
            <span className="wrap-anywhere">{toast}</span>
            {celebrating && <Confetti />}
          </p>
        )}
      </div>
    </I18nContext>
  );
}
