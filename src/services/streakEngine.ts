import { Activity, CompletionLog } from '../types';

/**
 * Collision-resistant id generator. `Date.now()` alone collides when two
 * records are created in the same millisecond, which breaks React keys and
 * makes log deletion ambiguous.
 */
export function createId(prefix: string): string {
  const uuid =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${uuid}`;
}

/**
 * Returns today's date formatted as YYYY-MM-DD in user's local timezone
 */
export function getTodayDateString(): string {
  const today = new Date();
  return formatDateString(today);
}

/**
 * Returns date formatted as YYYY-MM-DD
 */
export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns yesterday's date formatted as YYYY-MM-DD
 */
export function getYesterdayDateString(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatDateString(yesterday);
}

/**
 * Parse a YYYY-MM-DD string into a local-midnight Date.
 * `new Date('2026-08-12')` parses as UTC, which shifts the day for anyone
 * west of UTC — always route date-string parsing through here.
 */
export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Returns the date `days` before the given YYYY-MM-DD string, as YYYY-MM-DD.
 */
export function shiftDateString(dateStr: string, days: number): string {
  const d = parseDateString(dateStr);
  d.setDate(d.getDate() + days);
  return formatDateString(d);
}

/**
 * Check if activity is completed today
 */
export function isCompletedToday(activity: Activity): boolean {
  if (!activity.lastCompletedDate) return false;
  return activity.lastCompletedDate === getTodayDateString();
}

/**
 * Check if activity was completed yesterday
 */
export function isCompletedYesterday(activity: Activity): boolean {
  if (!activity.lastCompletedDate) return false;
  return activity.lastCompletedDate === getYesterdayDateString();
}

/**
 * Derive the current streak for an activity by walking consecutive completion
 * dates backwards from today.
 *
 * This is the single source of truth for streak length. Deriving it from the
 * logs (rather than incrementing a stored counter) keeps toggling, un-toggling,
 * importing and backfilling consistent with each other.
 *
 * A streak is "alive" if the most recent completion is today or yesterday;
 * completing yesterday but not yet today still counts, so the day is not lost
 * until it actually ends.
 */
export function deriveCurrentStreak(
  activityId: string,
  completionLogs: CompletionLog[]
): number {
  const completedDates = new Set(
    completionLogs.filter((l) => l.activityId === activityId).map((l) => l.date)
  );
  if (completedDates.size === 0) return 0;

  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  // Anchor at today if done, else yesterday (grace period), else the streak is dead.
  let cursor: string;
  if (completedDates.has(today)) {
    cursor = today;
  } else if (completedDates.has(yesterday)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (completedDates.has(cursor)) {
    streak++;
    cursor = shiftDateString(cursor, -1);
  }
  return streak;
}

/**
 * Derive the longest streak ever achieved, by scanning every completed date.
 * `storedLongest` is respected as a floor so history predating the logs
 * (e.g. seeded or imported activities) is never silently lowered.
 */
export function deriveLongestStreak(
  activityId: string,
  completionLogs: CompletionLog[],
  storedLongest = 0
): number {
  const dates = completionLogs
    .filter((l) => l.activityId === activityId)
    .map((l) => l.date)
    .sort();

  let longest = 0;
  let run = 0;
  let prev: string | null = null;

  for (const date of dates) {
    if (date === prev) continue; // defensive: ignore duplicate entries for a day
    run = prev !== null && shiftDateString(date, -1) === prev ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = date;
  }

  return Math.max(longest, storedLongest);
}

/**
 * Calculate the effective current streak considering day boundaries.
 *
 * Prefers deriving from completion logs; falls back to the stored counter only
 * when logs are unavailable (older data written before logs were derived).
 */
export function calculateEffectiveStreak(
  activity: Activity,
  completionLogs?: CompletionLog[]
): number {
  if (completionLogs) {
    return deriveCurrentStreak(activity.id, completionLogs);
  }

  if (!activity.lastCompletedDate) return 0;

  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  // Alive only if the last completion was today or yesterday.
  if (activity.lastCompletedDate === today || activity.lastCompletedDate === yesterday) {
    return activity.currentStreak;
  }

  return 0;
}

/**
 * Toggle today's completion status for an activity
 */
export function toggleTodayCompletion(
  activity: Activity,
  completionLogs: CompletionLog[]
): {
  updatedActivity: Activity;
  updatedLogs: CompletionLog[];
  completedNow: boolean;
} {
  const today = getTodayDateString();
  const alreadyCompleted = completionLogs.some(
    (log) => log.activityId === activity.id && log.date === today
  );

  // Build the resulting log set, then derive every streak figure from it.
  const updatedLogs = alreadyCompleted
    ? completionLogs.filter(
        (log) => !(log.activityId === activity.id && log.date === today)
      )
    : [
        ...completionLogs,
        {
          id: createId('log'),
          activityId: activity.id,
          date: today,
          completedAt: new Date().toISOString()
        } as CompletionLog
      ];

  const remaining = updatedLogs
    .filter((l) => l.activityId === activity.id)
    .map((l) => l.date)
    .sort();

  return {
    updatedActivity: {
      ...activity,
      currentStreak: deriveCurrentStreak(activity.id, updatedLogs),
      longestStreak: deriveLongestStreak(activity.id, updatedLogs, activity.longestStreak || 0),
      lastCompletedDate: remaining.length > 0 ? remaining[remaining.length - 1] : undefined,
      updatedAt: new Date().toISOString()
    },
    updatedLogs,
    completedNow: !alreadyCompleted
  };
}

/**
 * Recompute stored streak fields for every activity from the completion logs.
 *
 * Stored counters drift once a day boundary passes without the app open: an
 * activity keeps `currentStreak: 18` even after the streak has died. Running
 * this on load reconciles storage with reality so every consumer of
 * `currentStreak` — cards, leaderboard, stats — agrees.
 */
export function reconcileActivityStreaks(
  activities: Activity[],
  completionLogs: CompletionLog[]
): Activity[] {
  return activities.map((activity) => {
    const currentStreak = deriveCurrentStreak(activity.id, completionLogs);
    const longestStreak = deriveLongestStreak(
      activity.id,
      completionLogs,
      activity.longestStreak || 0
    );
    if (currentStreak === activity.currentStreak && longestStreak === activity.longestStreak) {
      return activity;
    }
    return { ...activity, currentStreak, longestStreak };
  });
}

/**
 * Get flame tier based on streak count
 */
export function getStreakMilestone(streak: number): {
  icon: string;
  label: string;
  tier: 'none' | 'spark' | 'flame' | 'blaze' | 'legendary';
  colorClass: string;
  badgeBg: string;
} {
  if (streak <= 0) {
    return {
      icon: '⚪',
      label: 'Start Streak',
      tier: 'none',
      colorClass: 'text-slate-400',
      badgeBg: 'bg-slate-800/60 border-slate-700/50'
    };
  }
  if (streak < 7) {
    return {
      icon: '🔥',
      label: 'Spark',
      tier: 'spark',
      colorClass: 'text-amber-400',
      badgeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-300'
    };
  }
  if (streak < 30) {
    return {
      icon: '🔥',
      label: 'On Fire!',
      tier: 'flame',
      colorClass: 'text-orange-500',
      badgeBg: 'bg-orange-500/15 border-orange-500/40 text-orange-400 font-semibold'
    };
  }
  if (streak < 100) {
    return {
      icon: '⚡',
      label: 'Unstoppable',
      tier: 'blaze',
      colorClass: 'text-yellow-400',
      badgeBg: 'bg-yellow-500/20 border-yellow-400/50 text-yellow-300 font-bold'
    };
  }
  return {
    icon: '👑',
    label: 'Legendary',
    tier: 'legendary',
    colorClass: 'text-purple-400',
    badgeBg: 'bg-purple-500/20 border-purple-400/50 text-purple-300 font-bold'
  };
}

/**
 * Format total hours nicely e.g. "124.5 hrs" or "45m"
 */
export function formatHoursDisplay(hours: number): string {
  if (!hours || hours <= 0) return '0 hrs';
  if (hours < 1) {
    const mins = Math.round(hours * 60);
    return `${mins}m`;
  }
  // If integer
  if (hours % 1 === 0) {
    return `${hours} hrs`;
  }
  return `${hours.toFixed(1)} hrs`;
}
