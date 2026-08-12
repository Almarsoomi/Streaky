import React from 'react';
import { Flame, Clock, CheckCircle2, Trophy, TrendingUp, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  isCompletedToday,
  calculateEffectiveStreak,
  shiftDateString,
  getTodayDateString
} from '../services/streakEngine';

export const StatsBanner: React.FC = () => {
  const { activities, timeLogs, completionLogs } = useApp();

  const totalActivities = activities.length;
  const completedTodayList = activities.filter((a) => isCompletedToday(a));
  const completedTodayCount = completedTodayList.length;

  const completionPercentage =
    totalActivities > 0 ? Math.round((completedTodayCount / totalActivities) * 100) : 0;

  // Active streaks count
  const activeStreaksCount = activities.filter(
    (a) => calculateEffectiveStreak(a, completionLogs) > 0
  ).length;

  // Total Hours sum
  const totalAccruedHours = activities.reduce((acc, a) => acc + (a.totalHours || 0), 0);

  // Best streak habit
  const topHabit = [...activities].sort((a, b) => (b.longestStreak || 0) - (a.longestStreak || 0))[0];

  // Hours logged this week. Compared as YYYY-MM-DD strings — `new Date(log.date)`
  // would parse as UTC midnight and shift the window for non-UTC timezones.
  const weekStart = shiftDateString(getTodayDateString(), -6);
  const weeklyHours = timeLogs
    .filter((log) => log.date >= weekStart)
    .reduce((acc, log) => acc + (log.durationHours || 0), 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
      
      {/* 1. Daily Streaks Active */}
      <div className="glass-panel p-3.5 sm:p-5 rounded-2xl relative overflow-hidden group hover:border-orange-500/40">
        <div className="absolute top-0 right-0 w-20 sm:w-24 h-20 sm:h-24 bg-orange-500/10 rounded-full blur-2xl group-hover:bg-orange-500/20 transition-all"></div>
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Active Streaks
          </span>
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
            <Flame className="w-4 h-4 sm:w-5 sm:h-5 animate-flame" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
            {activeStreaksCount}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-400">
            of {totalActivities} alive
          </span>
        </div>
        <div className="mt-2 sm:mt-3 flex items-center gap-1 text-[10px] sm:text-xs text-orange-400 font-medium truncate">
          <Sparkles className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">Keep momentum blazing!</span>
        </div>
      </div>

      {/* 2. Total Hours Logged */}
      <div className="glass-panel p-3.5 sm:p-5 rounded-2xl relative overflow-hidden group hover:border-cyan-500/40">
        <div className="absolute top-0 right-0 w-20 sm:w-24 h-20 sm:h-24 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all"></div>
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Accrued Time
          </span>
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1 sm:gap-1.5">
          <span className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
            {totalAccruedHours.toFixed(1)}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-cyan-400">hours</span>
        </div>
        <div className="mt-2 sm:mt-3 flex items-center gap-1 text-[10px] sm:text-xs text-slate-400 truncate">
          <TrendingUp className="w-3 h-3 text-emerald-400 flex-shrink-0" />
          <span className="truncate">
            <strong className="text-emerald-400 font-mono">+{weeklyHours.toFixed(1)}h</strong> 7-day
          </span>
        </div>
      </div>

      {/* 3. Today's Completion Rate */}
      <div className="glass-panel p-3.5 sm:p-5 rounded-2xl relative overflow-hidden group hover:border-emerald-500/40">
        <div className="absolute top-0 right-0 w-20 sm:w-24 h-20 sm:h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Today's Progress
          </span>
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1 sm:gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
                {completionPercentage}%
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
              {completedTodayCount}/{totalActivities} completed
            </p>
          </div>

          {/* Mini Radial Ring */}
          <div className="relative w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center">
            <svg className="w-9 h-9 sm:w-12 sm:h-12 -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-emerald-400 transition-all duration-700 ease-out"
                strokeDasharray={`${completionPercentage}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-[8px] sm:text-[10px] font-bold text-white font-mono">
              {completedTodayCount}/{totalActivities}
            </span>
          </div>
        </div>
        <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-2 sm:mt-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* 4. Best Streak Record */}
      <div className="glass-panel p-3.5 sm:p-5 rounded-2xl relative overflow-hidden group hover:border-purple-500/40">
        <div className="absolute top-0 right-0 w-20 sm:w-24 h-20 sm:h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all"></div>
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Longest Streak
          </span>
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1 sm:gap-1.5">
          <span className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
            {topHabit ? topHabit.longestStreak || 0 : 0}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-purple-400">days record</span>
        </div>
        <p className="mt-2 sm:mt-3 text-[10px] sm:text-xs text-slate-300 truncate font-medium flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0"></span>
          <span className="truncate">{topHabit ? topHabit.name : 'No activities yet'}</span>
        </p>
      </div>

    </div>
  );
};
