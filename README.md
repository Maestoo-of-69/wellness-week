# AVEGA Wellness Week

AVEGA helps a university notice early when a student's health or mood starts to slip.
A student keeps a weekly habit tracker and a short daily check-in (pulse, blood pressure, sleep, mood, stress, energy).
AVEGA compares every new value with the student's own usual range and shows the curator only what the student agreed to share.
The curator picks one of six groups (or all of them) and sees it sorted by urgency, writes to the student and sets a case status; every look at a student's data goes into an access log the student can read.

Final project for the course "Introduction to Web Design" (topic 8, Wellness Week: Healthy Habit Tracker). This is an MVP:
all people and readings in the demo are fictional (the six ISU-25 groups keep their real sizes, 80 students in all, but every name is made up and matches no real student), the "wearable" values are simulated, and the signals are **not a diagnosis**.

![The student's overview on a desktop screen](docs/screenshots/desktop.png)

| Student: daily check-in | Curator: the groups | Curator: one student |
|---|---|---|
| ![My health](docs/screenshots/health.png) | ![My groups](docs/screenshots/curator-group.png) | ![Student card](docs/screenshots/curator-student.png) |

## Two roles

The demo has no passwords: the **Student / Curator** switch at the top of the menu changes the role (kept in an httpOnly cookie).
The server checks the role on every request, so a student cannot open curator data.

**Student**
- Overview, Habits, Progress, Advice, Achievements: the week's habit tracker (topic 8).
- My health: the daily check-in with validation, "Fill from demo wearable", the latest values against the usual range, own signals and a 14-day chart.
- Curator: what to share (body, feelings, notes), a preview of what the curator sees now, messages, and who opened the data.

**Curator**
- My groups: a group picker (ISU-25-1-1 … ISU-25-3-2 or all groups, the chosen one is remembered), students sorted by level (Urgent, Attention, Watch, All clear), the main signal, case status and new messages.
- A student's card: signals with a suggested step, charts of the shared data only, messages, notes, case status.
- Signals: every signal of all groups, with the student's group, the most serious first. Access log. How it works.

Each menu item opens its own screen; nothing else is on the page. The chosen item is highlighted and moves to the right.

## How signals work

1. The usual range is the student's own average ± one standard deviation over the last two weeks.
2. A value one deviation away is **Watch**; two deviations, or three worse values in a row, is **Attention**.
3. Fixed limits: blood pressure above 180 and/or 120 is **Urgent**; 140/90 or higher twice in a row, or resting pulse above 100 twice in a row, is **Attention**.
4. Low mood (2 of 5 or less) on three of the last five check-ins is Attention (a demo rule); no check-in for more than three days is Watch.
5. Data the student keeps private is not shown and not used for signals.

Sources for the fixed limits:
[American Heart Association, Understanding Blood Pressure Readings](https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings);
[American Heart Association, Target Heart Rates Chart](https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates) (normal resting heart rate 60–100).

## Habit tracker

- Add, edit and remove habits, with form validation and a confirmation before removal.
- Mark a habit as done for the current day or any earlier day; a day picker shows how many habits were done each day.
- Filter by category; weekly progress as a ring and a chart; statistics, advice and four achievements.
- Weekly progress = completed marks ÷ (habits × 7 days) × 100. For example, 22 of 56 marks is 39%.
- Habits stay in the browser (localStorage); health check-ins go to the server.

English and Russian, light and dark themes, a sidebar on wide screens and a bottom bar on phones.

## Technologies

Next.js 16 (App Router, route handlers as the API), React 19, TypeScript, Tailwind CSS 4,
[postgres](https://github.com/porsager/postgres) (the PostgreSQL client).

Storage: with `DATABASE_URL` (or `POSTGRES_URL`) set, data goes to PostgreSQL and the tables are created on the first request.
Without it the server keeps the demo data in memory, which resets when the server restarts.
"Reset demo data" on the curator's groups screen restores the starting data in both modes.

## Run locally

Node.js 22.18 or newer is required.

```bash
git clone https://github.com/Maestoo-of-69/wellness-week.git
cd wellness-week
npm install
npm run dev
```

Open http://localhost:3000. To use a database locally, set `DATABASE_URL` to a PostgreSQL connection string before `npm run dev`.

| Command | Purpose |
|---|---|
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Tests of the progress calculations, saved data, signal rules and input validation |

## Deploy on Vercel

1. Import the repository on vercel.com/new and deploy.
2. In the project, open Storage, add a Postgres database (Neon) and connect it to the project. Vercel adds the connection string as an environment variable.
3. Redeploy. A step-by-step guide in Russian: [docs/VERCEL-GUIDE.ru.md](docs/VERCEL-GUIDE.ru.md). The groups screen says "Data is stored in the database" when the database is in use.

Connect the database before testing on Vercel: without it each server instance keeps its own memory,
so a check-in made on a phone may not reach the curator. `GET /api/me` shows `"storage":"postgres"` when the database is used.

## API

| Method and path | Who | Purpose |
|---|---|---|
| `GET`, `POST /api/session` | anyone | Read or switch the demo role |
| `GET`, `PATCH /api/me` | student | Own data, signals and log; change consent |
| `POST /api/me/checkins` | student | Save a check-in |
| `POST /api/me/messages` | student | Write to the curator |
| `GET /api/students` | curator | All students with their group, levels and signals |
| `GET`, `PATCH /api/students/:id` | curator | A student's shared data; change the case status |
| `POST /api/students/:id/messages` | curator | Write to the student |
| `POST /api/demo/reset` | curator | Restore the demo data |

Every input is checked on the server (ranges, lengths, allowed values); a wrong request gets an error message and status 400 or 403.

## Structure

```
src/app/            layout, page, styles, API route handlers (src/app/api)
src/components/     typed React components; avega/ holds the health and curator screens
src/lib/            types, calculations, signal rules, validation, demo group, translations
src/server/         storage (memory or PostgreSQL) and API helpers
tests/              unit tests
```

## Design

The visual language (sidebar, waves, palette, cards coloured by state, charts with round tabs, outline icons) follows AVEGA. Text and button colours were darkened to reach a contrast of at least 4.5:1.

Photograph: [Runner](https://commons.wikimedia.org/wiki/File:Runner_(Unsplash).jpg) by Jenny Hill, Unsplash,
CC0 (public domain), cropped and resized.

## Links

- Repository: https://github.com/Maestoo-of-69/wellness-week
- Live website: will be added after the Vercel deployment

## Author

Amir Temirkhan, group ISM 25-2-1 ([Maestoo-of-69](https://github.com/Maestoo-of-69))
