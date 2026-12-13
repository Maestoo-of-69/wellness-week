import { createContext, useContext } from "react";
import { avegaTexts } from "./i18n-avega";
import type { AchievementId } from "./progress";
import type { Category, Filter, SampleKey } from "./types";

export type Lang = "en" | "ru";

const en = {
  avega: avegaTexts.en,
  title: "AVEGA Wellness Week: healthy habit tracker",
  skip: "Skip to the content",
  nav: { label: "Sections", overview: "Overview", habits: "Habits", progress: "Progress", advice: "Advice", achievements: "Achievements", week: "Week", support: "Support" },
  language: "Interface language",
  darkTheme: "Dark theme",
  welcome: {
    day: (day: number) => `Day ${day} of 7`,
    heading: "Seven days of small healthy habits",
    summary: (done: number, total: number) =>
      total === 0
        ? "Add your first habit to start the week."
        : done === total
          ? `All ${total} habits are done today. Great work!`
          : `${done} of ${total} habits are done today. Every mark counts.`,
    pickDay: "Current day",
    imageAlt: "A man runs along a gravel path between green fields under a blue sky",
  },
  habits: {
    heading: "Your habits",
    filter: "Filter by category",
    shown: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    add: "Add habit",
    edit: (name: string) => `Edit “${name}”`,
    remove: (name: string) => `Remove “${name}”`,
    markToday: "Mark as done",
    doneToday: "Done",
    streak: (days: number) => (days === 0 ? "No streak yet" : `${days}-day streak`),
    day: (day: number, status: string) => `Day ${day}: ${status}`,
    status: { done: "done", missed: "missed", open: "not done yet", future: "upcoming" },
    week: (name: string) => `Week of “${name}”`,
    emptyTitle: "No habits yet",
    emptyText: "Start with one small habit you can repeat every day.",
    emptyFilterTitle: "Nothing in this category",
    emptyFilterText: "Choose another category or add a new habit.",
    showAll: "Show all habits",
    count: (total: number) => (total === 1 ? "1 habit" : `${total} habits`),
    onTrack: "on track",
    behind: "needs attention",
    soFar: (value: number) => `${value}% so far`,
  },
  categories: { all: "All", movement: "Movement", nutrition: "Nutrition", sleep: "Sleep", mind: "Mind" } satisfies Record<Filter, string>,
  form: {
    addTitle: "New habit",
    editTitle: "Edit habit",
    name: "Habit name",
    namePlaceholder: "For example, Evening walk",
    goal: "Daily target (optional)",
    goalPlaceholder: "For example, 20 min",
    category: "Category",
    save: "Save changes",
    cancel: "Cancel",
    errors: {
      short: "Enter a name of at least 2 characters.",
      duplicate: "This habit is already on your list.",
    },
  },
  progress: {
    heading: "Weekly progress",
    marks: (done: number, total: number) => `${done} of ${total} marks completed`,
    formula: "Completed marks ÷ (habits × 7 days)",
    series: "Show on the chart",
    bar: (day: number, done: number, total: number) => `Day ${day}: ${done} of ${total}`,
  },
  stats: {
    heading: "Statistics",
    today: "Done today",
    todayHint: (value: number) => `${value}% of today’s habits`,
    streak: "Longest current streak",
    streakValue: (days: number) => (days === 1 ? "1 day" : `${days} days`),
    best: "Most regular",
    bestHint: (count: number, days: number) => `Done on ${count} of ${days} days`,
    missed: "Needs attention",
    missedHint: (count: number) => (count === 1 ? "Missed on 1 day" : `Missed on ${count} days`),
    noBest: "Mark a habit to see it here",
    noMissed: "No missed days",
    none: "None",
  },
  advice: {
    heading: "Advice for today",
    focus: (category: string, value: number) => `Focus on ${category.toLowerCase()}: ${value}% done so far`,
    now: "What you can do now",
    noFocus: "Tips will adapt to your habits once you add some.",
    tips: {
      movement: ["Attach a walk to something you already do, such as lunch.", "Split 30 minutes into three short walks.", "Put your shoes by the door in the evening."],
      nutrition: ["Keep a glass of water where you study.", "Add vegetables to a meal you already cook.", "Prepare a simple snack before a busy day."],
      sleep: ["Choose one bedtime for all seven days.", "Charge your phone away from the bed.", "Dim the lights during the last hour of the day."],
      mind: ["Take five slow breaths before opening a new task.", "Read a few pages instead of scrolling.", "Write down one good thing about the day."],
    } satisfies Record<Category, string[]>,
    disclaimer: "General tips for a study project, not medical advice.",
  },
  achievements: {
    heading: "Achievements",
    earned: "Earned",
    locked: "Not earned yet",
    items: {
      streak: ["Three in a row", "Keep one habit for three days in a row."],
      perfectDay: ["Perfect day", "Complete every habit in one day."],
      balance: ["Balanced day", "Mark a habit from all four categories in one day."],
      halfway: ["Halfway there", "Reach 50% of weekly progress."],
    } satisfies Record<AchievementId, [string, string]>,
  },
  reset: {
    button: "Reset demo data",
    title: "Reset demo data?",
    text: "Your habits and marks will be replaced with the sample week. This cannot be undone.",
    confirm: "Reset data",
  },
  removeDialog: {
    title: "Remove habit?",
    text: (name: string) => `“${name}” and its marks will be deleted from this week.`,
    confirm: "Remove habit",
  },
  toast: {
    added: (name: string) => `“${name}” was added`,
    updated: (name: string) => `“${name}” was updated`,
    removed: (name: string) => `“${name}” was removed`,
    reset: "The sample week is back",
    achievement: (name: string) => `New achievement: ${name}`,
  },
  samples: {
    water: ["Drink water", "8 glasses"],
    walk: ["Walk outside", "30 min"],
    stretch: ["Morning stretch", "10 min"],
    vegetables: ["Eat vegetables", "3 servings"],
    bedtime: ["Go to bed on time", "before 23:00"],
    screens: ["No screens before bed", "1 hour"],
    breathing: ["Breathing pause", "5 min"],
    reading: ["Read a book", "20 pages"],
  } satisfies Record<SampleKey, [string, string]>,
  footer: {
    about: "Final project for the course “Introduction to Web Design”. Habits stay in this browser; health check-ins go to the AVEGA demo server. All people in the demo are generated by the program: names, readings and signals are fictional, and any resemblance to real people is coincidental.",
    photo: "Photo: Jenny Hill, Unsplash, CC0.",
    source: "Source code on GitHub",
  },
};

/** The English dictionary defines the shape, so a missing Russian text is a type error. */
export type Dictionary = typeof en;

function ruDays(count: number): string {
  const form = new Intl.PluralRules("ru").select(count);
  return `${count} ${form === "one" ? "день" : form === "few" ? "дня" : "дней"}`;
}

const ru: Dictionary = {
  avega: avegaTexts.ru,
  title: "AVEGA Wellness Week: трекер здоровых привычек",
  skip: "Перейти к содержимому",
  nav: { label: "Разделы", overview: "Обзор", habits: "Привычки", progress: "Прогресс", advice: "Советы", achievements: "Достижения", week: "Неделя", support: "Поддержка" },
  language: "Язык интерфейса",
  darkTheme: "Тёмная тема",
  welcome: {
    day: (day) => `День ${day} из 7`,
    heading: "Семь дней небольших полезных привычек",
    summary: (done, total) =>
      total === 0
        ? "Добавьте первую привычку, чтобы начать неделю."
        : done === total
          ? "Все привычки на сегодня выполнены. Отличная работа!"
          : `Сегодня выполнено ${done} из ${total}. Каждая отметка важна.`,
    pickDay: "Текущий день",
    imageAlt: "Мужчина бежит по грунтовой дороге среди зелёных полей под голубым небом",
  },
  habits: {
    heading: "Ваши привычки",
    filter: "Фильтр по категории",
    shown: (shown, total) => `Показано ${shown} из ${total}`,
    add: "Добавить привычку",
    edit: (name) => `Изменить «${name}»`,
    remove: (name) => `Удалить «${name}»`,
    markToday: "Отметить",
    doneToday: "Выполнено",
    streak: (days) => (days === 0 ? "Серии пока нет" : `${ruDays(days)} подряд`),
    day: (day, status) => `День ${day}: ${status}`,
    status: { done: "выполнено", missed: "пропущено", open: "ещё не выполнено", future: "впереди" },
    week: (name) => `Неделя привычки «${name}»`,
    emptyTitle: "Привычек пока нет",
    emptyText: "Начните с одной небольшой привычки на каждый день.",
    emptyFilterTitle: "В этой категории пусто",
    emptyFilterText: "Выберите другую категорию или добавьте привычку.",
    showAll: "Показать все привычки",
    count: (total) => `привычек: ${total}`,
    onTrack: "всё по плану",
    behind: "требует внимания",
    soFar: (value) => `уже ${value}%`,
  },
  categories: { all: "Все", movement: "Движение", nutrition: "Питание", sleep: "Сон", mind: "Спокойствие" },
  form: {
    addTitle: "Новая привычка",
    editTitle: "Изменить привычку",
    name: "Название привычки",
    namePlaceholder: "Например, вечерняя прогулка",
    goal: "Цель на день (необязательно)",
    goalPlaceholder: "Например, 20 мин",
    category: "Категория",
    save: "Сохранить",
    cancel: "Отмена",
    errors: {
      short: "Введите название не короче 2 символов.",
      duplicate: "Такая привычка уже есть в списке.",
    },
  },
  progress: {
    heading: "Прогресс недели",
    marks: (done, total) => `Выполнено отметок: ${done} из ${total}`,
    formula: "Выполненные отметки ÷ (привычки × 7 дней)",
    series: "Показать на графике",
    bar: (day, done, total) => `День ${day}: ${done} из ${total}`,
  },
  stats: {
    heading: "Статистика",
    today: "Выполнено сегодня",
    todayHint: (value) => `${value}% привычек на сегодня`,
    streak: "Самая длинная серия сейчас",
    streakValue: ruDays,
    best: "Самая регулярная",
    bestHint: (count, days) => `Выполнена в ${count} из ${days} дней`,
    missed: "Требует внимания",
    missedHint: (count) => `Пропущено: ${ruDays(count)}`,
    noBest: "Отметьте привычку, и она появится здесь",
    noMissed: "Пропущенных дней нет",
    none: "Нет",
  },
  advice: {
    heading: "Советы на сегодня",
    focus: (category, value) => `В фокусе ${category.toLowerCase()}: выполнено ${value}%`,
    now: "Что можно сделать сейчас",
    noFocus: "Советы подстроятся под привычки, когда вы их добавите.",
    tips: {
      movement: ["Привяжите прогулку к привычному делу, например к обеду.", "Разделите 30 минут на три короткие прогулки.", "С вечера поставьте обувь у двери."],
      nutrition: ["Держите стакан воды там, где учитесь.", "Добавьте овощи к блюду, которое и так готовите.", "Приготовьте простой перекус перед загруженным днём."],
      sleep: ["Выберите одно время отбоя на все семь дней.", "Заряжайте телефон подальше от кровати.", "Приглушите свет в последний час дня."],
      mind: ["Сделайте пять медленных вдохов перед новой задачей.", "Прочитайте пару страниц вместо ленты новостей.", "Запишите одно хорошее событие дня."],
    },
    disclaimer: "Общие советы для учебного проекта, не медицинские рекомендации.",
  },
  achievements: {
    heading: "Достижения",
    earned: "Получено",
    locked: "Не получено",
    items: {
      streak: ["Три подряд", "Выполняйте одну привычку три дня подряд."],
      perfectDay: ["Идеальный день", "Выполните все привычки за один день."],
      balance: ["День в балансе", "Отметьте за день привычки из всех четырёх категорий."],
      halfway: ["Половина пути", "Достигните 50% недельного прогресса."],
    },
  },
  reset: {
    button: "Сбросить демо-данные",
    title: "Сбросить демо-данные?",
    text: "Ваши привычки и отметки заменит пример недели. Отменить это нельзя.",
    confirm: "Сбросить",
  },
  removeDialog: {
    title: "Удалить привычку?",
    text: (name) => `«${name}» и её отметки исчезнут из этой недели.`,
    confirm: "Удалить",
  },
  toast: {
    added: (name) => `Привычка «${name}» добавлена`,
    updated: (name) => `Привычка «${name}» изменена`,
    removed: (name) => `Привычка «${name}» удалена`,
    reset: "Пример недели восстановлен",
    achievement: (name) => `Новое достижение: ${name}`,
  },
  samples: {
    water: ["Пить воду", "8 стаканов"],
    walk: ["Гулять на улице", "30 мин"],
    stretch: ["Утренняя растяжка", "10 мин"],
    vegetables: ["Есть овощи", "3 порции"],
    bedtime: ["Ложиться вовремя", "до 23:00"],
    screens: ["Без экранов перед сном", "1 час"],
    breathing: ["Дыхательная пауза", "5 мин"],
    reading: ["Читать книгу", "20 страниц"],
  },
  footer: {
    about: "Итоговый проект по курсу «Введение в веб-дизайн». Привычки остаются в этом браузере, отметки здоровья уходят на демо-сервер AVEGA. Все люди в демо сгенерированы программой: имена, показатели и сигналы вымышлены, любые совпадения с реальными людьми случайны.",
    photo: "Фото: Jenny Hill, Unsplash, CC0.",
    source: "Исходный код на GitHub",
  },
};

export const dictionaries: Record<Lang, Dictionary> = { en, ru };

export const I18nContext = createContext<Dictionary>(en);
export const useT = () => useContext(I18nContext);

/** Text of a habit in the current language: the user's own text, or the translated sample. */
export function habitText(habit: { name: string; goal: string; sampleKey?: SampleKey }, t: Dictionary) {
  if (!habit.sampleKey) return { name: habit.name, goal: habit.goal };
  const [name, goal] = t.samples[habit.sampleKey];
  return { name, goal };
}
