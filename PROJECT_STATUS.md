# Streaky — Project Status

Habit streak & time tracking dashboard. React 18 + TypeScript + Vite + Tailwind, with localStorage persistence and optional Firebase auth.

**Last updated:** 2026-08-12
**Build:** ✅ passing · **Typecheck:** ✅ clean · **Tests:** ✅ 34 passing

---

## Quick reference

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3000 (auto-opens) |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the test suite once |
| `npm run test:watch` | Tests in watch mode |

---

## ✅ Done

### Core tracking
- [x] Create, edit, and delete activities (name, description, category, colour, icon)
- [x] Optional per-activity goals: daily target hours, weekly target days
- [x] One-click daily streak toggle, with confetti + sound on completion
- [x] Streak milestone tiers — Spark / On Fire / Unstoppable / Legendary
- [x] Current streak *and* longest-streak record per activity
- [x] Grace period: completing yesterday keeps the streak alive until the day actually ends

### Time logging
- [x] Live timer with pause / resume / stop, plus a floating always-visible timer bar
- [x] Optional session note captured on stop
- [x] Discard-without-saving option
- [x] Manual hour entry for offline work, back-dateable
- [x] Delete individual time logs (hours are deducted from the activity total)
- [x] Sessions under 10 seconds are discarded rather than logged

### Organisation & views
- [x] Five seeded categories, plus full custom category management (add / edit / delete)
- [x] Deleting a category reassigns its activities rather than orphaning them
- [x] Search across activity names and descriptions
- [x] Filter by category, with live per-category counts
- [x] Sort by recent / streak / hours / name (asc + desc)
- [x] Three view modes: grid, compact list, analytics

### Analytics
- [x] Dashboard stat banner — active streaks, total hours, today's completion %, longest streak
- [x] 7-day hours bar chart, filterable to a single activity
- [x] Time-spent-by-category distribution bars
- [x] 30-day consistency heatmap
- [x] Streak leaderboard
- [x] Recent sessions table with inline delete

### Data & accounts
- [x] All data persisted to localStorage; seed data generated on first run
- [x] JSON export to file, and import-from-backup restore
- [x] Reset-to-default
- [x] Firebase email/password + Google sign-in (optional — app is fully usable without it)
- [x] Firebase config can be supplied via env vars *or* entered in-app at runtime
- [x] Settings: sound toggle, confetti toggle, theme preference

### Correctness fixes (2026-08-12)
- [x] **Timer no longer loses time.** Elapsed time is derived from timestamps instead of counting interval ticks, so background-tab throttling and page reloads no longer under-count. Also removed the per-second localStorage write.
- [x] **Streaks derived from completion logs.** Un-completing a day used to do `currentStreak - 1`, which drifted out of sync with the logs. Toggling on/off now round-trips exactly.
- [x] **Stale counters reconciled on load.** A streak that died overnight is now corrected in storage, not just hidden in the display — card, leaderboard, stats, and sorting all read the same derived value.
- [x] **Weekly-hours timezone bug.** `new Date('2026-08-12')` parses as UTC; the 7-day window now compares `YYYY-MM-DD` strings like the rest of the codebase.
- [x] **Collision-resistant IDs** via `crypto.randomUUID()` (bare `Date.now()` collided within a millisecond).
- [x] **`resetAllData` no longer calls `localStorage.clear()`** — it was wiping the user's saved Firebase config along with app data.
- [x] `.gitignore` added (`node_modules`, `dist`, `.env`).

### Deployment & assets (2026-08-12)
- [x] **Live at [almarsoomi.github.io/Streaky](https://almarsoomi.github.io/Streaky/)**, deployed by GitHub Actions on every push to `main` (tests run before publish).
- [x] **Fixed blank-page deploy.** Pages was serving the repo root, so the browser received the source `index.html` pointing at raw `/src/main.tsx`. Now builds and publishes `dist/`.
- [x] **Fixed subpath asset URLs.** Vite `base` is set to `/Streaky/` for Pages builds, gated on `GITHUB_PAGES` so local dev still serves from `/`.
- [x] **Fixed broken header logo** — it used a literal `/icon.png`, which resolved against the domain root and 404'd. Now imported so Vite rewrites and fingerprints the URL.
- [x] **Corrected mislabeled images.** `icon.png` / `logo.png` were JPEG data with a `.png` extension, and the favicon declared a contradicting MIME type.
- [x] **Cut image payload from ~1.5 MB to 12 KB.** The header icon was a 1024×1024, 423 KB image rendered at 44 px; it is now a 128 px PNG (8.6 KB) with a 64 px favicon (3.4 KB). Both unused `logo` copies were removed.
- [x] **Cut JS bundle from 1,485 KB to 577 KB** (gzip 315 KB → 148 KB) by replacing `import * as LucideIcons` with an explicit icon map — the namespace import was bundling lucide's full ~1,500-icon catalogue.

### Tests
- [x] Vitest configured
- [x] 27 tests on the streak engine — date maths, month/year/leap-year boundaries, streak derivation, toggle round-trips, reconciliation, ID uniqueness
- [x] 7 tests on timer elapsed-time — throttling, reload survival, pause/resume accumulation, backwards-clock guard
- [x] Both bug-fix suites verified by mutation: the old buggy implementations were reintroduced and confirmed to fail the new tests

---

## 🔲 Remaining

### High — user-visible promises the app doesn't keep
- [ ] **Cloud sync is not implemented.** `getFirestore` is imported but no document is ever read or written. Users can sign in and reasonably expect cross-device sync; all data stays in localStorage, per-browser. Either wire up Firestore or make the local-only behaviour explicit in the auth modal.
- [ ] **Firestore security rules** — required before any sync ships. (Firebase web API keys are public identifiers by design; rules are the actual access control.)
- [ ] **Import runs unvalidated.** Any JSON with an `activities` key is written straight to storage; a malformed file can leave the app needing DevTools to recover. Validate shape before writing, and snapshot current data so a failed import can roll back.

### Medium — robustness & performance
- [ ] **Memoise the context value.** The provider passes a fresh object literal with no `useMemo` and no `useCallback` on handlers, so every timer tick re-renders the whole tree. Fine at 5 activities, janky at 50. Splitting the fast-changing timer into its own context would help further.
- [ ] **No undo for `deleteActivity`** — it drops the activity plus all its time and completion logs. Worth a confirm step or soft-delete; the `archived` field already exists on the type but is unused.
- [ ] **Bundle is 577 KB** (148 KB gzipped), still over Vite's 500 KB warning threshold. Firebase is the bulk of what remains; code-splitting the auth path behind a dynamic `import()` would take the initial load well under it.
- [ ] **Modals lack focus traps and Escape-to-close.** Six modals share the pattern — worth extracting one accessible `Modal` wrapper.
- [ ] **Short sessions vanish silently.** Stopping under 10 seconds discards the session with no feedback.

### Low — polish
- [ ] Category colour → hex mapping is duplicated inline twice in `AnalyticsView.tsx`; extract a shared `COLOR_HEX` map (`ActivityModal.tsx` already has the hex values).
- [ ] `targetDailyHours` / `targetWeeklyDays` are captured and stored but never used for progress indicators or goal tracking.
- [ ] Light theme is settable and toggles the DOM class, but the UI is hard-coded to dark palettes throughout — the setting has almost no visible effect.
- [ ] No component or integration tests (the streak engine and timer are covered; UI is not).
- [ ] Repo is not yet under version control (`git init` pending — `.gitignore` is ready).

---

## Architecture notes

```
src/
├─ context/
│  ├─ AppContext.tsx      Activities, logs, timer, filters. Owns all mutations.
│  └─ AuthContext.tsx     Firebase auth + user profile; degrades to local/demo mode.
├─ services/
│  ├─ streakEngine.ts     Pure functions: dates, streak derivation, formatting. Fully tested.
│  ├─ storageService.ts   localStorage read/write, seed data, export/import.
│  ├─ firebase.ts         Lazy init; returns nulls when unconfigured so the app still runs.
│  └─ soundEffects.ts     Web Audio synthesis — no audio files shipped.
└─ components/            Presentational; all state flows from the two contexts.
```

**Key invariant:** `streakEngine.ts` is the single source of truth for streak values. Components should call `calculateEffectiveStreak(activity, completionLogs)` rather than reading `activity.currentStreak` directly — the stored counter is a cache that can go stale between sessions, and is reconciled on load.

**Date handling:** dates are `YYYY-MM-DD` strings compared lexicographically. Never `new Date(dateStr)` — that parses as UTC and shifts the day west of UTC. Use `parseDateString` / `shiftDateString` from the streak engine.
