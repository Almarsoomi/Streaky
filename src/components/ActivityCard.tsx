import React, { useState } from 'react';
import {
  Clock,
  Play,
  Square,
  Pause,
  Plus,
  Check,
  MoreVertical,
  Calendar,
  Edit2,
  Trash2,
  Sparkles
} from 'lucide-react';
import { Activity } from '../types';
import { useApp } from '../context/AppContext';
import { IconRenderer } from './common/IconRenderer';
import {
  isCompletedToday,
  calculateEffectiveStreak,
  getStreakMilestone,
  formatHoursDisplay,
  formatDateString
} from '../services/streakEngine';

interface ActivityCardProps {
  activity: Activity;
  isCompact?: boolean;
  onEdit: (activity: Activity) => void;
  onOpenDetails: (activity: Activity) => void;
  onOpenAddHours: (activity: Activity) => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({
  activity,
  isCompact = false,
  onEdit,
  onOpenDetails,
  onOpenAddHours
}) => {
  const {
    categories,
    toggleStreak,
    activeTimer,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    deleteActivity,
    completionLogs,
    elapsedSeconds: activeElapsedSeconds
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);

  const category = categories.find((c) => c.id === activity.categoryId);
  const completedToday = isCompletedToday(activity);
  const effectiveStreak = calculateEffectiveStreak(activity, completionLogs);
  const milestone = getStreakMilestone(effectiveStreak);

  // Check if timer is running for this specific activity
  const isTimerForThisActivity = activeTimer?.activityId === activity.id;
  const isRunning = isTimerForThisActivity && activeTimer?.isRunning;
  const elapsedSeconds = isTimerForThisActivity ? activeElapsedSeconds : 0;

  // Format digital timer string: HH:MM:SS
  const formatTimerDigital = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Generate 7-day mini streak status
  const getLast7DaysStatus = () => {
    const result = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = formatDateString(d);
      const isDone = completionLogs.some((l) => l.activityId === activity.id && l.date === dateStr);
      const dayLetter = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()];
      result.push({ dateStr, isDone, dayLetter, isToday: i === 0 });
    }
    return result;
  };

  const last7Days = getLast7DaysStatus();

  // Color mapping helper
  const getColorBadge = (colorName: string) => {
    switch (colorName) {
      case 'cyan':
        return { border: 'hover:border-cyan-500/50', accentBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', glow: 'shadow-cyan-500/10' };
      case 'emerald':
        return { border: 'hover:border-emerald-500/50', accentBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', glow: 'shadow-emerald-500/10' };
      case 'orange':
        return { border: 'hover:border-orange-500/50', accentBg: 'bg-orange-500/10 text-orange-400 border-orange-500/20', glow: 'shadow-orange-500/10' };
      case 'violet':
        return { border: 'hover:border-violet-500/50', accentBg: 'bg-violet-500/10 text-violet-400 border-violet-500/20', glow: 'shadow-violet-500/10' };
      case 'rose':
        return { border: 'hover:border-rose-500/50', accentBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20', glow: 'shadow-rose-500/10' };
      case 'amber':
        return { border: 'hover:border-amber-500/50', accentBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20', glow: 'shadow-amber-500/10' };
      default:
        return { border: 'hover:border-blue-500/50', accentBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20', glow: 'shadow-blue-500/10' };
    }
  };

  const styleTheme = getColorBadge(activity.color || category?.color || 'cyan');

  if (isCompact) {
    // Compact row layout
    return (
      <div className={`glass-panel p-4 rounded-xl flex items-center justify-between gap-4 border border-white/5 transition-all ${styleTheme.border}`}>
        {/* Left: Icon, Name & Category */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            onClick={() => onOpenDetails(activity)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border cursor-pointer ${styleTheme.accentBg}`}
          >
            <IconRenderer name={activity.icon || 'Activity'} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3
              onClick={() => onOpenDetails(activity)}
              className="font-bold text-sm text-white hover:text-cyan-400 transition-colors truncate cursor-pointer"
            >
              {activity.name}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">
              {category?.name || 'General'}
            </span>
          </div>
        </div>

        {/* Center: Streak & Hours */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border ${milestone.badgeBg}`}>
            <span className="text-sm">{milestone.icon}</span>
            <span>{effectiveStreak}d</span>
          </div>
          <div className="flex items-center gap-1 text-slate-300 font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>{formatHoursDisplay(activity.totalHours || 0)}</span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Timer Quick Action */}
          {isTimerForThisActivity ? (
            <div className="flex items-center gap-1.5 bg-cyan-950/70 border border-cyan-500/40 px-2.5 py-1 rounded-lg">
              <span className="text-xs font-mono font-bold text-cyan-300 animate-pulse">
                {formatTimerDigital(elapsedSeconds)}
              </span>
              <button
                onClick={() => stopTimer()}
                className="p-1 rounded bg-rose-500 hover:bg-rose-600 text-white"
                title="Stop & Log Time"
              >
                <Square className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => startTimer(activity.id)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-white/10 hover:border-cyan-500/40 transition-colors"
              title="Start Timer"
            >
              <Play className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Quick Manual Add */}
          <button
            onClick={() => onOpenAddHours(activity)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition-colors"
            title="Log Hours Manually"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          {/* Checkmark Button */}
          <button
            onClick={() => toggleStreak(activity.id)}
            className={`p-2 rounded-lg font-bold border transition-all ${
              completedToday
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-400 border-white/10 hover:border-emerald-500/50 hover:text-emerald-400'
            }`}
            title={completedToday ? 'Completed Today!' : 'Mark Completed Today'}
          >
            <Check className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>
    );
  }

  // Full Grid Card Layout
  return (
    <div
      className={`glass-panel rounded-2xl p-5 relative transition-all duration-300 flex flex-col justify-between border border-white/10 ${styleTheme.border} hover:shadow-xl ${
        completedToday ? 'ring-1 ring-emerald-500/30' : ''
      }`}
    >
      {/* Top Bar: Icon, Name, Category & Dropdown Options */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div
              onClick={() => onOpenDetails(activity)}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center border cursor-pointer shadow-md transition-transform hover:scale-105 ${styleTheme.accentBg}`}
            >
              <IconRenderer name={activity.icon || 'Activity'} className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-white/5">
                  {category?.name || 'General'}
                </span>
                {activity.targetDailyHours && (
                  <span className="text-[10px] text-cyan-400 font-semibold">
                    🎯 {activity.targetDailyHours}h/day
                  </span>
                )}
              </div>
              <h3
                onClick={() => onOpenDetails(activity)}
                className="font-bold text-base text-white hover:text-cyan-300 transition-colors mt-0.5 cursor-pointer leading-tight line-clamp-1"
              >
                {activity.name}
              </h3>
            </div>
          </div>

          {/* More Options Dropdown */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl bg-slate-900 border border-white/10 shadow-2xl z-50 py-1.5 text-xs text-slate-200">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenDetails(activity);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    <span>View Calendar & Logs</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAddHours(activity);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Add Hours Manually</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(activity);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Edit Activity</span>
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      if (confirm(`Are you sure you want to delete "${activity.name}"?`)) {
                        deleteActivity(activity.id);
                      }
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-rose-500/20 text-rose-400 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Activity</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Description if present */}
        {activity.description && (
          <p className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed">
            {activity.description}
          </p>
        )}

        {/* Primary Metrics: Daily Streak & Total Hours */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          
          {/* Daily Streak Badge */}
          <div className={`p-3 rounded-xl border flex flex-col justify-between ${milestone.badgeBg}`}>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
              <span>Daily Streak</span>
              <span className="text-base">{milestone.icon}</span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black font-heading text-white">
                {effectiveStreak}
              </span>
              <span className="text-xs font-bold text-slate-300">Days</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
              <span>Best: {activity.longestStreak || effectiveStreak}d</span>
              {effectiveStreak >= 7 && <Sparkles className="w-3 h-3 text-amber-400" />}
            </div>
          </div>

          {/* Total Accrued Hours Badge */}
          <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
              <span>Accrued Time</span>
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black font-heading text-white font-mono">
                {formatHoursDisplay(activity.totalHours || 0)}
              </span>
            </div>
            <div className="text-[10px] text-cyan-400/90 mt-1 flex items-center justify-between">
              <span>Logged Total</span>
            </div>
          </div>

        </div>

        {/* 7-Day Mini Streak Calendar Indicator */}
        <div className="mb-4 bg-slate-950/40 rounded-xl p-2.5 border border-white/5">
          <div className="flex items-center justify-between mb-1.5 text-[10px] text-slate-400 font-semibold">
            <span>Last 7 Days</span>
            <span className={completedToday ? 'text-emerald-400' : 'text-slate-500'}>
              {completedToday ? 'Done Today' : 'Pending Today'}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {last7Days.map((day, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1">
                <span className="text-[9px] text-slate-500 font-bold">{day.dayLetter}</span>
                <div
                  title={`${day.dateStr}: ${day.isDone ? 'Completed' : 'Not completed'}`}
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold transition-all ${
                    day.isDone
                      ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/30'
                      : day.isToday
                      ? 'border border-dashed border-cyan-500/60 text-cyan-400 bg-cyan-500/5'
                      : 'bg-slate-800/80 text-slate-600'
                  }`}
                >
                  {day.isDone ? <Check className="w-3 h-3 stroke-[3]" /> : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer: Live Timer + Manual Add + Big Checkmark */}
      <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
        
        {/* Timer Control Bar */}
        {isTimerForThisActivity ? (
          <div className="flex items-center justify-between bg-cyan-950/70 border border-cyan-500/50 rounded-xl p-2 animate-pulse-glow">
            <div className="flex items-center gap-2 pl-2">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-base font-mono font-black text-cyan-300 tracking-wider">
                {formatTimerDigital(elapsedSeconds)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {isRunning ? (
                <button
                  onClick={pauseTimer}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10"
                  title="Pause Timer"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={resumeTimer}
                  className="p-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold"
                  title="Resume Timer"
                >
                  <Play className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={() => stopTimer()}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-md shadow-rose-500/20"
                title="Stop & Log Elapsed Hours"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop & Log</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* Start Live Timer Button */}
            <button
              onClick={() => startTimer(activity.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-900/80 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-500/40 text-xs font-bold text-slate-200 hover:text-cyan-300 transition-all shadow-sm group"
            >
              <Play className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span>Start Timer</span>
            </button>

            {/* Quick Add Hours Button */}
            <button
              onClick={() => onOpenAddHours(activity)}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 hover:border-white/20 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              title="Add manual hours"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Add Hours</span>
            </button>
          </div>
        )}

        {/* Prominent "Completed Today" Checkmark Action Button */}
        <button
          onClick={() => toggleStreak(activity.id)}
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
            completedToday
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/25 border border-emerald-400'
              : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-white/10 hover:border-emerald-500/40 hover:text-white'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
              completedToday
                ? 'bg-slate-950/20 border-slate-950/40 text-slate-950'
                : 'border-slate-500 text-transparent'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
          <span className="tracking-wide">
            {completedToday ? 'Completed Today! (Click to undo)' : 'Mark Completed Today'}
          </span>
        </button>

      </div>
    </div>
  );
};
