# Wellness Week

A web application for choosing daily healthy habits and tracking them visually during one week.
Final project for the course "Introduction to Web Design" (topic 8, Wellness Week: Healthy Habit Tracker).

![Wellness Week on a desktop screen](docs/screenshots/desktop.png)

## Features

- Add, edit and remove habits, with form validation and a confirmation before removal.
- Mark a habit as done for the current day or any earlier day of the week.
- Filter habits by category: movement, nutrition, sleep, mind.
- Weekly progress as a ring and a chart by day.
- Statistics: done today, longest current streak, most regular habit, habit that needs attention.
- Advice for the category with the lowest completion rate, and four achievements.
- English and Russian interface. The first visit asks for the language; it can be changed in the header.
- Light and dark themes.
- Habits, language and theme are kept in the browser (localStorage). Demo data can be restored at any time.

Weekly progress = completed marks ÷ (number of habits × 7 days) × 100. For example, 22 of 56 marks is 39%.

The week is numbered from day 1 to day 7, and the current day is chosen in the welcome panel.

## Technologies

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4. There is no backend and no database.

## Run locally

Node.js 22.18 or newer is required.

```bash
git clone https://github.com/Maestoo-of-69/wellness-week.git
cd wellness-week
npm install
npm run dev
```

Open http://localhost:3000.

| Command | Purpose |
|---|---|
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Tests of the progress calculations and saved data |

## Structure

```
src/app/          layout, page, global styles and design tokens
src/components/   typed React components
src/lib/          data types, calculations, sample data, storage, translations
tests/            unit tests
```

`Dashboard` holds the state and passes data and callbacks to the other components through props.

## Design

The visual language (palette, rounded cards, outline icons, wave background) follows AVEGA,
the author's team project. Text and button colours were darkened to reach a contrast of at least 4.5:1.
The illustration was drawn for this project.

## Links

- Repository: https://github.com/Maestoo-of-69/wellness-week
- Live website: will be added after the Vercel deployment

## Author

[Maestoo-of-69](https://github.com/Maestoo-of-69)
