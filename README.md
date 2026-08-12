# 🔥 Streaky

**Build daily habits, track the hours, keep the streak alive.**

Streaky is a habit and time-tracking dashboard for people who want both halves of the picture: the *consistency* of a daily streak and the *cumulative hours* actually invested. Check off a habit in one click, run a live timer for deep work, or log offline hours after the fact — then watch the streaks, heatmaps, and totals build up over time.

Works fully offline in your browser. No account required.

---

## Why Streaky

Most habit trackers answer "did I show up today?" and most time trackers answer "how long did I work?" Streaky answers both at once, because for skills that compound — coding, training, a language, an instrument — neither number means much on its own. A 40-day streak of five-minute sessions and 40 unplanned hours are very different things.

---

## Features

**Streaks**
- One-click daily completion with confetti and sound
- Current streak plus an all-time longest-streak record per activity
- Milestone tiers: Spark → On Fire → Unstoppable → Legendary
- A grace period that keeps today's streak alive until the day genuinely ends

**Time tracking**
- Live timer with pause, resume, and an always-visible floating timer bar
- Elapsed time is computed from timestamps, so it stays accurate across background tabs and page reloads
- Manual hour entry for offline work, back-dateable to any day
- Optional per-session notes

**Organisation**
- Custom categories with colours and icons; deleting a category safely reassigns its activities
- Search, category filters with live counts, and sorting by streak, hours, name, or recency
- Three layouts: grid, compact list, and analytics

**Analytics**
- Seven-day hours bar chart, filterable to a single activity
- Thirty-day consistency heatmap
- Time-spent-by-category breakdown
- Streak leaderboard and a recent-sessions table

**Your data**
- Everything is stored locally in your browser
- Export to JSON and restore from a backup at any time
- Optional Firebase sign-in (email/password or Google)

---

## Getting started

```bash
npm install
npm run dev
```

The dev server starts on [http://localhost:3000](http://localhost:3000) and opens automatically. Streaky seeds sample activities on first run so there's something to look at — clear it any time via **Settings → Reset all data**.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build for production |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the test suite |
| `npm run test:watch` | Run tests in watch mode |

---

## Optional: Firebase sign-in

Streaky runs entirely without Firebase. To enable sign-in, create a `.env` from the template:

```bash
cp .env.example .env
```

Fill in your Firebase project values, or enter them directly in the app via the auth modal. Both paths work.

> **Note:** sign-in currently provides authentication only — activity data is still stored locally per browser and does **not** sync across devices. Cross-device sync is not yet implemented; see [PROJECT_STATUS.md](PROJECT_STATUS.md).

Firebase web API keys are public identifiers by design, not secrets. Access is controlled by Firestore security rules, which you'll need to configure before storing any real user data.

---

## Tech stack

React 18 · TypeScript · Vite 6 · Tailwind CSS 3 · Firebase 11 (optional) · Vitest · lucide-react · date-fns · canvas-confetti

## Project structure

```
src/
├─ context/      AppContext (activities, logs, timer) · AuthContext (sign-in, profile)
├─ services/     streakEngine · storageService · firebase · soundEffects
├─ components/   Presentational components and modals
└─ types/        Shared TypeScript types
```

`streakEngine.ts` holds the pure date and streak logic and is covered by the test suite. Two conventions worth knowing before contributing:

- **Streak values come from the engine.** Call `calculateEffectiveStreak(activity, completionLogs)` rather than reading `activity.currentStreak` directly — the stored counter is a cache that can go stale between sessions and is reconciled on load.
- **Dates are `YYYY-MM-DD` strings**, compared lexicographically. Avoid `new Date(dateStr)`, which parses as UTC and shifts the calendar day for anyone west of UTC. Use `parseDateString` / `shiftDateString` instead.

Current feature status and the open work list live in [PROJECT_STATUS.md](PROJECT_STATUS.md).
