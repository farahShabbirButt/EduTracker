# EduTracker

A result-card system for schools. A teacher or admin enters a whole class's marks on one grid, and EduTracker prints each student's result card on A4 in the school's own format, with totals, grade and position in class. It replaces the Excel sheets a school was keeping by hand. I built it for a real school.

**Try it:** https://edutracker-demo.onrender.com
Click **Fill in** on the sign-in page, then **Sign in**. The demo uses made-up students and a made-up school, and it resets to the sample data every few hours. The first load can take about 40 seconds because the free host sleeps when idle.

**Backend repo:** https://github.com/farahShabbirButt/EduTracker-Backend

## Screenshots

![Dashboard](screenshots/01-dashboard.png)
![Marks entry grid](screenshots/02-marks-entry.png)
![Session result card](screenshots/03-session-result-card.png)
![Students](screenshots/04-students.png)

**On a phone**

<img src="screenshots/05-phone-dashboard.png" width="260"> <img src="screenshots/06-phone-marks.png" width="260">

## What I decided and why

- **One class-wide marks grid.** Teachers enter a test for the whole class on one screen. A mark not entered stays blank and is never counted as zero, so a half-finished test can't produce a wrong card. Typing **A** marks a student absent: it counts as 0 and the card prints A.
- **Result cards built from the rules, not stored.** The server works out each card when asked: totals, percentage, grade bands, position in class, and a "session" card that adds earlier tests into one row. Nothing derived is saved, so a corrected mark corrects every card.
- **Soft deletes and guards.** Deleting hides data rather than erasing it, and anything that holds marks can't be deleted by mistake.
- **Works on a phone.** Every screen was checked at phone size, including sign-in and the marks grid.
- **Free hosting, one address.** One Render service serves the API and this app, so the login cookie is first-party. The database is on Neon and reset emails go through Brevo. A separate demo copy with made-up data runs the same code.

## What it does

- **Students, classes and subjects**, added one by one or imported from Excel or CSV.
- **Tests**: monthly tests and session (term) tests, each with its own maximum marks per subject.
- **Marks entry**: one grid for the whole class. A mark not entered stays blank and is never counted as zero. Type **A** for an absent student: it counts as 0 and prints A.
- **Conduct**: behaviour and uniform ratings per month.
- **Result cards**: monthly cards and session cards (with the earlier tests added up into one row), position in class, grade from the school's grade bands. Print one or the whole class.
- **Dashboard**: what is still missing for the month.
- Works on a laptop and a phone, in light and dark.

One admin signs in. There are no teacher, student or parent accounts.

## Tech

Vite, React 19, TypeScript, MUI 7, Redux Toolkit (thunks, no React Query), React Router 7, react-hook-form with Zod, react-to-print.

## Run it locally

You need Node 22 and the backend running (see the backend repo's README).

```bash
cp .env.example .env      # VITE_API_BASE_URL=http://localhost:5000/edu-tracker/api/v1
npm ci
npm run dev               # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint (it also checks Prettier formatting) |
| `npm run lint:fix` / `npm run format` | Fix what it can |

There are no automated tests. Changes are checked by hand and in a browser.

If `VITE_API_BASE_URL` is not set, the app calls `/edu-tracker/api/v1` on its own address. That is how the live site works, because the backend serves this app.

## Code layout

- `src/components/auth/`: sign-in, forgot and reset password.
- `src/components/portal/<Feature>/`: one folder per screen (Students, Subjects, Classes, MonthlyData, Reports, Settings, Profile), with `Partials/` and `@types/`.
- `src/redux/slices/`: server state, one slice per resource.
- `src/services/`: the API client and the route list.
- `src/validation/`: Zod form schemas that mirror the backend's rules.
- `src/theme/`: every colour, font and corner value (`tokens.ts`); screens use the theme, never hex values.
- `src/common/`: shared pieces (dialogs, form fields, import panel, avatars).

The rules the code follows are in `CLAUDE.md`.

## Documentation

The full set is in `eduTrackerDocs/`, next to this repo on the owner's computer:

- **Handover guide**: for the school's admin and teachers.
- **Architecture and operations**: how it is deployed, backups, what to do when something breaks.
- **API reference** and **Privacy and data**.
- **Design brief** and the approved **Studio** mockup.

The planning-time PDFs (user flow, project document, sample result card) are kept there for reference. Where they disagree with the app, the Design Brief says which is right.

## Deploying

The live site is built by the backend's Render service: its build fetches this repo's `main` branch. Merging here changes nothing live until the backend deploys or **Manual Deploy** is pressed in Render.

## Author

Farah Shabbir Butt

## License

None yet. Until one is added, the code is all rights reserved.
