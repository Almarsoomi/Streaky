import {
  Activity,
  Category,
  TimeLog,
  CompletionLog,
  UserProfile,
  ActiveTimerState
} from '../types';
import { formatDateString, getTodayDateString } from './streakEngine';

const STORAGE_KEYS = {
  ACTIVITIES: 'streaky_activities_v1',
  CATEGORIES: 'streaky_categories_v1',
  TIME_LOGS: 'streaky_time_logs_v1',
  COMPLETION_LOGS: 'streaky_completion_logs_v1',
  USER_PROFILE: 'streaky_user_profile_v1',
  ACTIVE_TIMER: 'streaky_active_timer_v1',
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_work', name: 'Work & Code', color: 'cyan', icon: 'Code', isDefault: true },
  { id: 'cat_fitness', name: 'Fitness & Health', color: 'emerald', icon: 'Activity', isDefault: true },
  { id: 'cat_learning', name: 'Learning & Skills', color: 'orange', icon: 'BookOpen', isDefault: true },
  { id: 'cat_personal', name: 'Personal & Habits', color: 'violet', icon: 'Heart', isDefault: true },
  { id: 'cat_creative', name: 'Creative & Art', color: 'rose', icon: 'Palette', isDefault: true }
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'usr_guest',
  displayName: 'Alex Rivers',
  email: 'alex@streaky.app',
  isDemo: true,
  theme: 'dark',
  soundEnabled: true,
  gracePeriodHours: 24,
  confettiEnabled: true
};

/**
 * Generate initial sample data for new or demo users
 */
export function generateSeedData(): {
  activities: Activity[];
  completionLogs: CompletionLog[];
  timeLogs: TimeLog[];
} {
  const today = new Date();
  const todayStr = getTodayDateString();

  const activities: Activity[] = [
    {
      id: 'act_1',
      name: 'Full-Stack Web Development',
      description: 'Building modern apps, learning React patterns & backend architecture',
      categoryId: 'cat_work',
      color: 'cyan',
      icon: 'Laptop',
      currentStreak: 18,
      longestStreak: 24,
      lastCompletedDate: todayStr,
      totalHours: 128.5,
      targetDailyHours: 2.0,
      targetWeeklyDays: 6,
      createdAt: new Date(Date.now() - 35 * 86400000).toISOString()
    },
    {
      id: 'act_2',
      name: 'Morning Workout & Cardio',
      description: 'Strength training, 5km run or functional bodyweight movement',
      categoryId: 'cat_fitness',
      color: 'emerald',
      icon: 'Dumbbell',
      currentStreak: 14,
      longestStreak: 21,
      lastCompletedDate: todayStr,
      totalHours: 42.0,
      targetDailyHours: 1.0,
      targetWeeklyDays: 5,
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString()
    },
    {
      id: 'act_3',
      name: 'Conversational Spanish',
      description: 'Vocabulary flashcards, listening comprehension and speech practice',
      categoryId: 'cat_learning',
      color: 'orange',
      icon: 'Languages',
      currentStreak: 26,
      longestStreak: 26,
      lastCompletedDate: todayStr,
      totalHours: 35.5,
      targetDailyHours: 0.5,
      targetWeeklyDays: 7,
      createdAt: new Date(Date.now() - 40 * 86400000).toISOString()
    },
    {
      id: 'act_4',
      name: 'Deep Reading & Notes',
      description: 'Reading philosophy, tech engineering books, and distilling notes',
      categoryId: 'cat_personal',
      color: 'violet',
      icon: 'BookOpen',
      currentStreak: 7,
      longestStreak: 15,
      lastCompletedDate: undefined, // Needs completion today
      totalHours: 19.0,
      targetDailyHours: 0.75,
      targetWeeklyDays: 7,
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString()
    },
    {
      id: 'act_5',
      name: 'UI/UX Design Systems',
      description: 'Component architecture, micro-animations, and visual experiments',
      categoryId: 'cat_creative',
      color: 'rose',
      icon: 'Palette',
      currentStreak: 4,
      longestStreak: 12,
      lastCompletedDate: undefined, // Needs completion today
      totalHours: 28.5,
      targetDailyHours: 1.5,
      targetWeeklyDays: 4,
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString()
    }
  ];

  // Generate completion logs for the past 30 days
  const completionLogs: CompletionLog[] = [];
  const timeLogs: TimeLog[] = [];

  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDateString(d);

    // act_1 completed last 18 days
    if (i < 18) {
      completionLogs.push({
        id: `cl_1_${i}`,
        activityId: 'act_1',
        date: dateStr,
        completedAt: d.toISOString()
      });
      timeLogs.push({
        id: `tl_1_${i}`,
        activityId: 'act_1',
        startTime: d.toISOString(),
        endTime: d.toISOString(),
        durationMinutes: 120,
        durationHours: 2.0,
        date: dateStr,
        note: i === 0 ? 'Worked on Streaky interactive dashboard components' : 'Frontend UI improvements',
        source: i % 2 === 0 ? 'timer' : 'manual',
        createdAt: d.toISOString()
      });
    }

    // act_2 completed last 14 days
    if (i < 14) {
      completionLogs.push({
        id: `cl_2_${i}`,
        activityId: 'act_2',
        date: dateStr,
        completedAt: d.toISOString()
      });
    }

    // act_3 completed last 26 days
    if (i < 26) {
      completionLogs.push({
        id: `cl_3_${i}`,
        activityId: 'act_3',
        date: dateStr,
        completedAt: d.toISOString()
      });
    }
  }

  return { activities, completionLogs, timeLogs };
}

export const storageService = {
  getActivities(): Activity[] {
    const data = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
    if (!data) {
      const seed = generateSeedData();
      this.saveActivities(seed.activities);
      this.saveCompletionLogs(seed.completionLogs);
      this.saveTimeLogs(seed.timeLogs);
      return seed.activities;
    }
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveActivities(activities: Activity[]) {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
  },

  getCategories(): Category[] {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!data) {
      this.saveCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    try {
      return JSON.parse(data);
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  saveCategories(categories: Category[]) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  },

  getTimeLogs(): TimeLog[] {
    const data = localStorage.getItem(STORAGE_KEYS.TIME_LOGS);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveTimeLogs(logs: TimeLog[]) {
    localStorage.setItem(STORAGE_KEYS.TIME_LOGS, JSON.stringify(logs));
  },

  getCompletionLogs(): CompletionLog[] {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLETION_LOGS);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveCompletionLogs(logs: CompletionLog[]) {
    localStorage.setItem(STORAGE_KEYS.COMPLETION_LOGS, JSON.stringify(logs));
  },

  getUserProfile(): UserProfile {
    const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    if (!data) {
      this.saveUserProfile(DEFAULT_USER_PROFILE);
      return DEFAULT_USER_PROFILE;
    }
    try {
      return JSON.parse(data);
    } catch {
      return DEFAULT_USER_PROFILE;
    }
  },

  saveUserProfile(profile: UserProfile) {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  },

  getActiveTimer(): ActiveTimerState | null {
    const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_TIMER);
    if (!data) return null;
    try {
      const parsed = JSON.parse(data);
      // Reject timers written before the timestamp-based shape landed; an old
      // tick-counter value cannot be converted into a trustworthy duration.
      if (typeof parsed?.accumulatedSeconds !== 'number') return null;
      return parsed as ActiveTimerState;
    } catch {
      return null;
    }
  },

  saveActiveTimer(timer: ActiveTimerState | null) {
    if (!timer) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
      return;
    }
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TIMER, JSON.stringify(timer));
  },

  exportAllData(): string {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      activities: this.getActivities(),
      categories: this.getCategories(),
      timeLogs: this.getTimeLogs(),
      completionLogs: this.getCompletionLogs(),
      userProfile: this.getUserProfile()
    };
    return JSON.stringify(data, null, 2);
  },

  importAllData(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      if (data.activities) this.saveActivities(data.activities);
      if (data.categories) this.saveCategories(data.categories);
      if (data.timeLogs) this.saveTimeLogs(data.timeLogs);
      if (data.completionLogs) this.saveCompletionLogs(data.completionLogs);
      if (data.userProfile) this.saveUserProfile(data.userProfile);
      return true;
    } catch (e) {
      console.error('Failed to import data:', e);
      return false;
    }
  },

  resetToDefault() {
    // Only clear keys we own — localStorage.clear() would also wipe unrelated
    // origin state such as the user's saved Firebase configuration.
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    const seed = generateSeedData();
    this.saveActivities(seed.activities);
    this.saveCategories(DEFAULT_CATEGORIES);
    this.saveCompletionLogs(seed.completionLogs);
    this.saveTimeLogs(seed.timeLogs);
    this.saveUserProfile(DEFAULT_USER_PROFILE);
  }
};
