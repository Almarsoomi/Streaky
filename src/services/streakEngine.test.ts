import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  formatDateString,
  shiftDateString,
  parseDateString,
  getTodayDateString,
  deriveCurrentStreak,
  deriveLongestStreak,
  calculateEffectiveStreak,
  toggleTodayCompletion,
  reconcileActivityStreaks,
  createId
} from './streakEngine';
import { Activity, CompletionLog } from '../types';

// Fixed reference point so "today" is deterministic. Local noon avoids any
// chance of the mocked clock landing on a different local day than intended.
const TODAY = '2026-08-12';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 7, 12, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

function makeActivity(overrides: Partial<Activity> = {}): Activity {
  return {
    id: 'act_1',
    name: 'Test Activity',
    categoryId: 'cat_work',
    color: 'cyan',
    icon: 'Code',
    currentStreak: 0,
    longestStreak: 0,
    totalHours: 0,
    createdAt: new Date().toISOString(),
    ...overrides
  };
}

/** Completion logs for the given dates, all for act_1. */
function logsFor(dates: string[], activityId = 'act_1'): CompletionLog[] {
  return dates.map((date, i) => ({
    id: `log_${i}`,
    activityId,
    date,
    completedAt: `${date}T10:00:00.000Z`
  }));
}

/** The date `n` days before TODAY. */
function daysAgo(n: number): string {
  return shiftDateString(TODAY, -n);
}

describe('date helpers', () => {
  it('formats and shifts dates in local time', () => {
    expect(getTodayDateString()).toBe(TODAY);
    expect(shiftDateString(TODAY, -1)).toBe('2026-08-11');
    expect(shiftDateString(TODAY, 1)).toBe('2026-08-13');
  });

  it('crosses month and year boundaries correctly', () => {
    expect(shiftDateString('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDateString('2026-01-01', -1)).toBe('2025-12-31');
    // 2024 is a leap year
    expect(shiftDateString('2024-03-01', -1)).toBe('2024-02-29');
  });

  it('parses date strings as local midnight, not UTC', () => {
    // The original `new Date('2026-08-12')` bug: UTC parsing shifts the
    // calendar day for anyone west of UTC.
    const parsed = parseDateString('2026-08-12');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(7);
    expect(parsed.getDate()).toBe(12);
    expect(formatDateString(parsed)).toBe('2026-08-12');
  });
});

describe('deriveCurrentStreak', () => {
  it('is 0 with no logs', () => {
    expect(deriveCurrentStreak('act_1', [])).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    const logs = logsFor([daysAgo(2), daysAgo(1), daysAgo(0)]);
    expect(deriveCurrentStreak('act_1', logs)).toBe(3);
  });

  it('keeps the streak alive when yesterday is done but today is not', () => {
    // Grace period: the day is not over, so the streak has not been lost.
    const logs = logsFor([daysAgo(3), daysAgo(2), daysAgo(1)]);
    expect(deriveCurrentStreak('act_1', logs)).toBe(3);
  });

  it('is 0 when the last completion is older than yesterday', () => {
    const logs = logsFor([daysAgo(5), daysAgo(4), daysAgo(3), daysAgo(2)]);
    expect(deriveCurrentStreak('act_1', logs)).toBe(0);
  });

  it('only counts the run adjacent to today, ignoring earlier runs', () => {
    const logs = logsFor([
      daysAgo(10), daysAgo(9), daysAgo(8), // older 3-day run
      daysAgo(1), daysAgo(0)               // current 2-day run
    ]);
    expect(deriveCurrentStreak('act_1', logs)).toBe(2);
  });

  it('ignores logs belonging to other activities', () => {
    const logs = [
      ...logsFor([daysAgo(0)], 'act_1'),
      ...logsFor([daysAgo(0), daysAgo(1), daysAgo(2)], 'act_2')
    ];
    expect(deriveCurrentStreak('act_1', logs)).toBe(1);
  });

  it('tolerates duplicate entries for the same day', () => {
    const logs = [...logsFor([daysAgo(1), daysAgo(0)]), ...logsFor([daysAgo(0)])];
    expect(deriveCurrentStreak('act_1', logs)).toBe(2);
  });
});

describe('deriveLongestStreak', () => {
  it('finds the longest historical run', () => {
    const logs = logsFor([
      daysAgo(20), daysAgo(19), daysAgo(18), daysAgo(17), // 4-day run
      daysAgo(1), daysAgo(0)                              // current 2-day run
    ]);
    expect(deriveLongestStreak('act_1', logs)).toBe(4);
  });

  it('never lowers a stored longest streak (history may predate the logs)', () => {
    const logs = logsFor([daysAgo(0)]);
    expect(deriveLongestStreak('act_1', logs, 30)).toBe(30);
  });
});

describe('toggleTodayCompletion', () => {
  it('starts a fresh streak at 1 when nothing was completed before', () => {
    const activity = makeActivity();
    const result = toggleTodayCompletion(activity, []);

    expect(result.completedNow).toBe(true);
    expect(result.updatedActivity.currentStreak).toBe(1);
    expect(result.updatedActivity.longestStreak).toBe(1);
    expect(result.updatedActivity.lastCompletedDate).toBe(TODAY);
    expect(result.updatedLogs).toHaveLength(1);
  });

  it('extends the streak when yesterday was completed', () => {
    const logs = logsFor([daysAgo(2), daysAgo(1)]);
    const activity = makeActivity({ currentStreak: 2, lastCompletedDate: daysAgo(1) });

    const result = toggleTodayCompletion(activity, logs);
    expect(result.updatedActivity.currentStreak).toBe(3);
    expect(result.updatedActivity.longestStreak).toBe(3);
  });

  it('restarts at 1 after a missed day rather than continuing', () => {
    const logs = logsFor([daysAgo(5), daysAgo(4)]);
    const activity = makeActivity({
      currentStreak: 2,
      longestStreak: 2,
      lastCompletedDate: daysAgo(4)
    });

    const result = toggleTodayCompletion(activity, logs);
    expect(result.updatedActivity.currentStreak).toBe(1);
    expect(result.updatedActivity.longestStreak).toBe(2); // record preserved
  });

  it('round-trips exactly: toggle on then off restores the prior state', () => {
    // The bug this replaces: un-completing used `currentStreak - 1`, which
    // desynced the counter from the logs.
    const logs = logsFor([daysAgo(2), daysAgo(1)]);
    const activity = makeActivity({ currentStreak: 2, lastCompletedDate: daysAgo(1) });

    const on = toggleTodayCompletion(activity, logs);
    const off = toggleTodayCompletion(on.updatedActivity, on.updatedLogs);

    expect(off.completedNow).toBe(false);
    expect(off.updatedActivity.currentStreak).toBe(2);
    expect(off.updatedActivity.lastCompletedDate).toBe(daysAgo(1));
    expect(off.updatedLogs).toHaveLength(2);
  });

  it('drops the streak to 0 when un-completing an isolated day', () => {
    // Previously this left a non-zero streak with a stale lastCompletedDate.
    const olderLogs = logsFor([daysAgo(5)]);
    const activity = makeActivity({ currentStreak: 1, lastCompletedDate: daysAgo(5) });

    const on = toggleTodayCompletion(activity, olderLogs);
    expect(on.updatedActivity.currentStreak).toBe(1);

    const off = toggleTodayCompletion(on.updatedActivity, on.updatedLogs);
    expect(off.updatedActivity.currentStreak).toBe(0);
    expect(off.updatedActivity.lastCompletedDate).toBe(daysAgo(5));
  });

  it('recomputes from logs when un-completing, rather than decrementing', () => {
    // The decisive case: a 4-day run that ended 3 days ago, plus today.
    // Completing today starts a fresh streak of 1. Un-completing must return
    // to 0 (the old run is long dead) — a naive `currentStreak - 1` would also
    // give 0 here, so the counter is checked against a *longer* prior run
    // below, where decrementing and recomputing genuinely disagree.
    const logs = logsFor([daysAgo(6), daysAgo(5), daysAgo(4), daysAgo(3)]);
    const activity = makeActivity({
      currentStreak: 4,
      longestStreak: 4,
      lastCompletedDate: daysAgo(3)
    });

    const on = toggleTodayCompletion(activity, logs);
    expect(on.updatedActivity.currentStreak).toBe(1);

    const off = toggleTodayCompletion(on.updatedActivity, on.updatedLogs);
    // Decrementing would yield 0 by luck; recomputing yields 0 by reasoning.
    expect(off.updatedActivity.currentStreak).toBe(0);
    expect(off.updatedActivity.lastCompletedDate).toBe(daysAgo(3));
  });

  it('ignores a stale stored counter when un-completing', () => {
    // The real-world shape of the old bug: the app is reopened after a lapse,
    // so `currentStreak` on disk is stale. Today is already complete and the
    // user un-checks it. Decrementing propagates the stale value (99 -> 98);
    // recomputing from the logs gives the true answer (5).
    const logs = logsFor([
      daysAgo(5), daysAgo(4), daysAgo(3), daysAgo(2), daysAgo(1), daysAgo(0)
    ]);
    const activity = makeActivity({
      currentStreak: 99, // stale value that must not survive
      longestStreak: 99,
      lastCompletedDate: TODAY
    });

    const off = toggleTodayCompletion(activity, logs);
    expect(off.completedNow).toBe(false);
    expect(off.updatedActivity.currentStreak).toBe(5);
    expect(off.updatedActivity.lastCompletedDate).toBe(daysAgo(1));
  });

  it('leaves no completion log for today after un-completing', () => {
    const activity = makeActivity();
    const on = toggleTodayCompletion(activity, []);
    const off = toggleTodayCompletion(on.updatedActivity, on.updatedLogs);

    expect(off.updatedLogs.some((l) => l.date === TODAY)).toBe(false);
  });
});

describe('calculateEffectiveStreak', () => {
  it('prefers the logs when they are provided', () => {
    // Stored counter is stale (18) but the logs show the streak died.
    const activity = makeActivity({ currentStreak: 18, lastCompletedDate: daysAgo(5) });
    const logs = logsFor([daysAgo(6), daysAgo(5)]);
    expect(calculateEffectiveStreak(activity, logs)).toBe(0);
  });

  it('falls back to the stored counter when no logs are given', () => {
    const activity = makeActivity({ currentStreak: 7, lastCompletedDate: daysAgo(1) });
    expect(calculateEffectiveStreak(activity)).toBe(7);
  });

  it('reports 0 via the fallback path once the streak has lapsed', () => {
    const activity = makeActivity({ currentStreak: 7, lastCompletedDate: daysAgo(3) });
    expect(calculateEffectiveStreak(activity)).toBe(0);
  });
});

describe('reconcileActivityStreaks', () => {
  it('resets counters that went stale while the app was closed', () => {
    const activities = [
      makeActivity({ id: 'act_1', currentStreak: 18, longestStreak: 24, lastCompletedDate: daysAgo(4) })
    ];
    const logs = logsFor([daysAgo(5), daysAgo(4)], 'act_1');

    const [reconciled] = reconcileActivityStreaks(activities, logs);
    expect(reconciled.currentStreak).toBe(0);
    expect(reconciled.longestStreak).toBe(24); // record preserved
  });

  it('preserves object identity when nothing changed', () => {
    const activity = makeActivity({ currentStreak: 2, longestStreak: 2 });
    const logs = logsFor([daysAgo(1), daysAgo(0)]);
    const [reconciled] = reconcileActivityStreaks([activity], logs);
    expect(reconciled).toBe(activity);
  });
});

describe('createId', () => {
  it('generates unique ids even within the same millisecond', () => {
    const ids = new Set(Array.from({ length: 500 }, () => createId('tl')));
    expect(ids.size).toBe(500);
  });

  it('keeps the prefix', () => {
    expect(createId('act').startsWith('act_')).toBe(true);
  });
});
