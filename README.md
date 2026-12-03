# EduTracker

A web app for Farrukh Academy of Science. The admin enters marks for each test on one class-wide grid, and the app prints each student's result card on A4 in the school's own format. It replaces the school's Excel sheets.

**Live:** https://farrukh-academy-edutracker.onrender.com
**Backend repo:** https://github.com/farahShabbirButt/EduTracker-Backend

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
