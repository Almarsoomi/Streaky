import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getElapsedSeconds } from './AppContext';
import { ActiveTimerState } from '../types';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 7, 12, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

function startedTimer(): ActiveTimerState {
  return {
    activityId: 'act_1',
    startTime: Date.now(),
    accumulatedSeconds: 0,
    runningSince: Date.now(),
    isRunning: true
  };
}

describe('getElapsedSeconds', () => {
  it('is 0 for no timer', () => {
    expect(getElapsedSeconds(null)).toBe(0);
  });

  it('tracks wall-clock time while running', () => {
    const timer = startedTimer();
    vi.advanceTimersByTime(90_000); // 90s
    expect(getElapsedSeconds(timer)).toBe(90);
  });

  it('counts full elapsed time regardless of how many ticks fired', () => {
    // The core of the old bug: elapsed time was `previous + 1` per interval
    // tick, so a throttled background tab under-counted badly. Deriving from
    // timestamps makes tick frequency irrelevant.
    const timer = startedTimer();
    vi.advanceTimersByTime(2 * 60 * 60 * 1000); // 2 hours backgrounded
    expect(getElapsedSeconds(timer)).toBe(7200);
  });

  it('survives a reload: elapsed time keeps accruing while the page is closed', () => {
    // Simulate persisting the timer, closing the page for 30 minutes, then
    // rehydrating the exact same object from storage.
    const timer = startedTimer();
    const persisted: ActiveTimerState = JSON.parse(JSON.stringify(timer));

    vi.advanceTimersByTime(30 * 60 * 1000);

    expect(getElapsedSeconds(persisted)).toBe(1800);
  });

  it('freezes while paused', () => {
    const paused: ActiveTimerState = {
      activityId: 'act_1',
      startTime: Date.now() - 60_000,
      accumulatedSeconds: 60,
      runningSince: null,
      isRunning: false
    };

    expect(getElapsedSeconds(paused)).toBe(60);
    vi.advanceTimersByTime(10 * 60 * 1000); // time passes while paused
    expect(getElapsedSeconds(paused)).toBe(60); // unchanged
  });

  it('accumulates across a run/pause/run cycle', () => {
    const timer = startedTimer();
    vi.advanceTimersByTime(30_000);

    // Pause folds the in-flight span into the accumulator.
    const paused: ActiveTimerState = {
      ...timer,
      accumulatedSeconds: getElapsedSeconds(timer),
      runningSince: null,
      isRunning: false
    };
    expect(paused.accumulatedSeconds).toBe(30);

    vi.advanceTimersByTime(5 * 60 * 1000); // idle while paused

    // Resume anchors a new span.
    const resumed: ActiveTimerState = {
      ...paused,
      runningSince: Date.now(),
      isRunning: true
    };
    vi.advanceTimersByTime(45_000);

    expect(getElapsedSeconds(resumed)).toBe(75); // 30 + 45, paused time excluded
  });

  it('never returns a negative value if the clock moves backwards', () => {
    // Guards against NTP corrections / manual clock changes.
    const timer: ActiveTimerState = {
      activityId: 'act_1',
      startTime: Date.now(),
      accumulatedSeconds: 10,
      runningSince: Date.now() + 60_000, // anchored in the future
      isRunning: true
    };
    expect(getElapsedSeconds(timer)).toBe(10);
  });
});
