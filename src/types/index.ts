export type ActivityColor =
  | 'cyan'
  | 'emerald'
  | 'orange'
  | 'violet'
  | 'rose'
  | 'amber'
  | 'blue'
  | 'indigo'
  | 'fuchsia';

export interface Category {
  id: string;
  name: string;
  color: ActivityColor;
  icon?: string;
  isDefault?: boolean;
}

export interface TimeLog {
  id: string;
  activityId: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  durationMinutes: number;
  durationHours: number;
  date: string;      // YYYY-MM-DD
  note?: string;
  source: 'timer' | 'manual';
  createdAt: string;
}

export interface CompletionLog {
  id: string;
  activityId: string;
  date: string;      // YYYY-MM-DD
  completedAt: string; // ISO string
  notes?: string;
}

export interface Activity {
  id: string;
  userId?: string;
  name: string;
  description?: string;
  categoryId: string;
  color: ActivityColor;
  icon: string; // Lucide icon name
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate?: string; // YYYY-MM-DD
  totalHours: number;         // Total accrued hours
  targetDailyHours?: number;  // Optional goal in hours e.g. 1.5
  targetWeeklyDays?: number;  // Optional goal e.g. 5 days/week
  archived?: boolean;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Timer state is stored as timestamps rather than a tick counter, so elapsed
 * time stays correct across background-tab throttling and page reloads.
 *
 * Total elapsed = accumulatedSeconds + (now - runningSince) when running.
 */
export interface ActiveTimerState {
  activityId: string;
  startTime: number;          // Date.now() when the session first began
  accumulatedSeconds: number; // completed (paused) time from earlier spans
  runningSince: number | null;// Date.now() when the current span started; null when paused
  isRunning: boolean;
}

export interface UserProfile {
  id: string;
  email?: string;
  displayName: string;
  isDemo?: boolean;
  theme: 'dark' | 'light' | 'system';
  soundEnabled: boolean;
  gracePeriodHours: number; // e.g. 24 hours grace
  confettiEnabled: boolean;
}

export type SortOption =
  | 'streak-desc'
  | 'streak-asc'
  | 'hours-desc'
  | 'hours-asc'
  | 'name-asc'
  | 'name-desc'
  | 'recent';

export type ViewMode = 'grid' | 'compact' | 'analytics';
