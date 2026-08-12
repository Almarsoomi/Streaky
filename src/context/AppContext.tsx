import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Activity,
  Category,
  TimeLog,
  CompletionLog,
  ActiveTimerState,
  SortOption,
  ViewMode
} from '../types';
import { storageService, DEFAULT_CATEGORIES } from '../services/storageService';
import {
  toggleTodayCompletion,
  getTodayDateString,
  reconcileActivityStreaks,
  createId
} from '../services/streakEngine';

/**
 * Elapsed seconds for a timer, derived from timestamps so that background-tab
 * throttling and page reloads cannot lose time.
 */
export function getElapsedSeconds(timer: ActiveTimerState | null): number {
  if (!timer) return 0;
  const inFlight =
    timer.isRunning && timer.runningSince !== null
      ? Math.max(0, Math.floor((Date.now() - timer.runningSince) / 1000))
      : 0;
  return timer.accumulatedSeconds + inFlight;
}
import { sounds } from '../services/soundEffects';
import { useAuth } from './AuthContext';

interface AppContextType {
  activities: Activity[];
  categories: Category[];
  timeLogs: TimeLog[];
  completionLogs: CompletionLog[];
  activeTimer: ActiveTimerState | null;
  activeTimerActivity: Activity | null;
  /** Live elapsed seconds for the active timer, derived from timestamps. */
  elapsedSeconds: number;
  selectedCategory: string;
  searchQuery: string;
  sortOption: SortOption;
  viewMode: ViewMode;
  
  // Actions
  setSelectedCategory: (id: string) => void;
  setSearchQuery: (q: string) => void;
  setSortOption: (sort: SortOption) => void;
  setViewMode: (mode: ViewMode) => void;

  addActivity: (activity: Omit<Activity, 'id' | 'createdAt' | 'currentStreak' | 'longestStreak' | 'totalHours'>) => Activity;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  toggleStreak: (id: string) => void;

  // Timer Actions
  startTimer: (activityId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: (note?: string) => void;
  discardTimer: () => void;

  // Manual Hour Logging
  addManualHours: (activityId: string, hours: number, date?: string, note?: string) => void;
  deleteTimeLog: (logId: string) => void;

  // Category Actions
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Data & Reset
  resetAllData: () => void;
  exportData: () => string;
  importData: (jsonStr: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const [categories, setCategories] = useState<Category[]>(() => storageService.getCategories());
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>(() => storageService.getTimeLogs());
  const [completionLogs, setCompletionLogs] = useState<CompletionLog[]>(() =>
    storageService.getCompletionLogs()
  );

  // Stored streak counters go stale whenever a day boundary passes with the app
  // closed, so reconcile them against the completion logs on load.
  const [activities, setActivities] = useState<Activity[]>(() =>
    reconcileActivityStreaks(storageService.getActivities(), storageService.getCompletionLogs())
  );

  // Filter & Navigation State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>('recent');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Active Timer state
  const [activeTimer, setActiveTimer] = useState<ActiveTimerState | null>(() =>
    storageService.getActiveTimer()
  );

  // Ticks once a second purely to re-render the live clock. The elapsed value
  // itself is always computed from timestamps, so a missed or throttled tick
  // costs nothing.
  const [, forceTick] = useState(0);

  useEffect(() => {
    if (!activeTimer?.isRunning) return;
    const id = window.setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [activeTimer?.isRunning]);

  // Persist whenever the timer's shape changes (start/pause/resume/stop).
  // No per-second writes are needed because elapsed time is derived.
  useEffect(() => {
    storageService.saveActiveTimer(activeTimer);
  }, [activeTimer]);

  const elapsedSeconds = getElapsedSeconds(activeTimer);

  // Persist activities on change
  useEffect(() => {
    storageService.saveActivities(activities);
  }, [activities]);

  useEffect(() => {
    storageService.saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    storageService.saveTimeLogs(timeLogs);
  }, [timeLogs]);

  useEffect(() => {
    storageService.saveCompletionLogs(completionLogs);
  }, [completionLogs]);

  // Add Activity
  const addActivity = (activityData: Omit<Activity, 'id' | 'createdAt' | 'currentStreak' | 'longestStreak' | 'totalHours'>): Activity => {
    const newActivity: Activity = {
      ...activityData,
      id: createId('act'),
      currentStreak: 0,
      longestStreak: 0,
      totalHours: 0,
      createdAt: new Date().toISOString()
    };
    setActivities((prev) => [newActivity, ...prev]);
    return newActivity;
  };

  // Update Activity
  const updateActivity = (id: string, updates: Partial<Activity>) => {
    setActivities((prev) =>
      prev.map((act) => (act.id === id ? { ...act, ...updates, updatedAt: new Date().toISOString() } : act))
    );
  };

  // Delete Activity
  const deleteActivity = (id: string) => {
    setActivities((prev) => prev.filter((act) => act.id !== id));
    setTimeLogs((prev) => prev.filter((log) => log.activityId !== id));
    setCompletionLogs((prev) => prev.filter((log) => log.activityId !== id));
    if (activeTimer && activeTimer.activityId === id) {
      discardTimer();
    }
  };

  // Toggle Streak
  const toggleStreak = (id: string) => {
    const activity = activities.find((a) => a.id === id);
    if (!activity) return;

    const result = toggleTodayCompletion(activity, completionLogs);
    
    setActivities((prev) =>
      prev.map((act) => (act.id === id ? result.updatedActivity : act))
    );
    setCompletionLogs(result.updatedLogs);

    if (result.completedNow) {
      if (user?.soundEnabled ?? true) {
        sounds.playStreakCheck();
      }
      if (user?.confettiEnabled ?? true) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.75 },
          colors: ['#06b6d4', '#10b981', '#f97316', '#8b5cf6', '#f59e0b']
        });
      }
    }
  };

  // Timer Management
  const startTimer = (activityId: string) => {
    if (user?.soundEnabled ?? true) {
      sounds.playTimerStart();
    }
    const now = Date.now();
    const newTimer: ActiveTimerState = {
      activityId,
      startTime: now,
      accumulatedSeconds: 0,
      runningSince: now,
      isRunning: true
    };
    setActiveTimer(newTimer);
  };

  // Pausing folds the in-flight span into the accumulator and clears the anchor.
  const pauseTimer = () => {
    setActiveTimer((prev) => {
      if (!prev || !prev.isRunning) return prev;
      return {
        ...prev,
        accumulatedSeconds: getElapsedSeconds(prev),
        runningSince: null,
        isRunning: false
      };
    });
  };

  const resumeTimer = () => {
    setActiveTimer((prev) => {
      if (!prev || prev.isRunning) return prev;
      return { ...prev, runningSince: Date.now(), isRunning: true };
    });
  };

  const stopTimer = (note?: string) => {
    if (!activeTimer) return;
    if (user?.soundEnabled ?? true) {
      sounds.playTimerStop();
    }

    const durationSeconds = getElapsedSeconds(activeTimer);
    const durationHours = Math.round((durationSeconds / 3600) * 100) / 100; // 2 decimals
    const durationMinutes = Math.round(durationSeconds / 60);

    if (durationSeconds > 10) { // Only log if at least 10 seconds
      const now = new Date();
      const newLog: TimeLog = {
        id: createId('tl'),
        activityId: activeTimer.activityId,
        startTime: new Date(now.getTime() - durationSeconds * 1000).toISOString(),
        endTime: now.toISOString(),
        durationMinutes: Math.max(1, durationMinutes),
        durationHours: Math.max(0.01, durationHours),
        date: getTodayDateString(),
        note: note || 'Tracked with live timer',
        source: 'timer',
        createdAt: now.toISOString()
      };

      setTimeLogs((prev) => [newLog, ...prev]);

      // Update activity total hours
      setActivities((prev) =>
        prev.map((act) => {
          if (act.id === activeTimer.activityId) {
            const updatedHours = Math.round(((act.totalHours || 0) + durationHours) * 100) / 100;
            return {
              ...act,
              totalHours: updatedHours,
              updatedAt: new Date().toISOString()
            };
          }
          return act;
        })
      );
    }

    setActiveTimer(null);
  };

  const discardTimer = () => {
    setActiveTimer(null);
  };

  // Manual Hour Logging
  const addManualHours = (activityId: string, hours: number, date?: string, note?: string) => {
    if (hours <= 0) return;
    const now = new Date();
    const logDate = date || getTodayDateString();
    const durationMinutes = Math.round(hours * 60);

    const newLog: TimeLog = {
      id: createId('tl'),
      activityId,
      startTime: now.toISOString(),
      endTime: now.toISOString(),
      durationMinutes,
      durationHours: Math.round(hours * 100) / 100,
      date: logDate,
      note: note || 'Manual hours logged',
      source: 'manual',
      createdAt: now.toISOString()
    };

    setTimeLogs((prev) => [newLog, ...prev]);

    setActivities((prev) =>
      prev.map((act) => {
        if (act.id === activityId) {
          const updatedHours = Math.round(((act.totalHours || 0) + hours) * 100) / 100;
          return {
            ...act,
            totalHours: updatedHours,
            updatedAt: new Date().toISOString()
          };
        }
        return act;
      })
    );

    if (user?.soundEnabled ?? true) {
      sounds.playStreakCheck();
    }
  };

  const deleteTimeLog = (logId: string) => {
    const log = timeLogs.find((l) => l.id === logId);
    if (!log) return;

    setTimeLogs((prev) => prev.filter((l) => l.id !== logId));

    // Deduct from activity total hours
    setActivities((prev) =>
      prev.map((act) => {
        if (act.id === log.activityId) {
          const updatedHours = Math.max(0, Math.round(((act.totalHours || 0) - log.durationHours) * 100) / 100);
          return {
            ...act,
            totalHours: updatedHours,
            updatedAt: new Date().toISOString()
          };
        }
        return act;
      })
    );
  };

  // Category Actions
  const addCategory = (categoryData: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...categoryData,
      id: createId('cat')
    };
    setCategories((prev) => [...prev, newCategory]);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...updates } : cat))
    );
  };

  const deleteCategory = (id: string) => {
    // Reassign activities in this category to first available
    const fallbackCategory = categories.find((c) => c.id !== id)?.id || 'cat_work';
    setActivities((prev) =>
      prev.map((act) => (act.categoryId === id ? { ...act, categoryId: fallbackCategory } : act))
    );
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  };

  const resetAllData = () => {
    storageService.resetToDefault();
    setActivities(storageService.getActivities());
    setCategories(DEFAULT_CATEGORIES);
    setTimeLogs(storageService.getTimeLogs());
    setCompletionLogs(storageService.getCompletionLogs());
    setActiveTimer(null);
  };

  const exportData = () => {
    return storageService.exportAllData();
  };

  const importData = (jsonStr: string): boolean => {
    const success = storageService.importAllData(jsonStr);
    if (success) {
      setActivities(storageService.getActivities());
      setCategories(storageService.getCategories());
      setTimeLogs(storageService.getTimeLogs());
      setCompletionLogs(storageService.getCompletionLogs());
    }
    return success;
  };

  const activeTimerActivity = activities.find((a) => a.id === activeTimer?.activityId) || null;

  return (
    <AppContext.Provider
      value={{
        activities,
        categories,
        timeLogs,
        completionLogs,
        activeTimer,
        activeTimerActivity,
        elapsedSeconds,
        selectedCategory,
        searchQuery,
        sortOption,
        viewMode,
        setSelectedCategory,
        setSearchQuery,
        setSortOption,
        setViewMode,
        addActivity,
        updateActivity,
        deleteActivity,
        toggleStreak,
        startTimer,
        pauseTimer,
        resumeTimer,
        stopTimer,
        discardTimer,
        addManualHours,
        deleteTimeLog,
        addCategory,
        updateCategory,
        deleteCategory,
        resetAllData,
        exportData,
        importData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
