import React from 'react';
import {
  X,
  Clock,
  Play,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Sparkles
} from 'lucide-react';
import { Activity } from '../../types';
import { useApp } from '../../context/AppContext';
import { IconRenderer } from '../common/IconRenderer';
import {
  calculateEffectiveStreak,
  getStreakMilestone,
  formatHoursDisplay,
  formatDateString
} from '../../services/streakEngine';

interface ActivityDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: Activity | null;
  onEdit: (activity: Activity) => void;
  onOpenAddHours: (activity: Activity) => void;
}

export const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({
  isOpen,
  onClose,
  activity,
  onEdit,
  onOpenAddHours
}) => {
  const { categories, timeLogs, completionLogs, startTimer, deleteTimeLog, deleteActivity } = useApp();

  if (!isOpen || !activity) return null;

  const category = categories.find((c) => c.id === activity.categoryId);
  const effectiveStreak = calculateEffectiveStreak(activity, completionLogs);
  const milestone = getStreakMilestone(effectiveStreak);

  // Activity specific time logs
  const activityLogs = timeLogs
    .filter((l) => l.activityId === activity.id)
    .sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());

  // Past 30 Days Streak Matrix
  const today = new Date();
  const past30Days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDateString(d);
    const isDone = completionLogs.some((l) => l.activityId === activity.id && l.date === dateStr);
    past30Days.push({
      dateStr,
      dayNum: d.getDate(),
      month: d.toLocaleString('default', { month: 'short' }),
      isDone,
      isToday: i === 0
    });
  }

  const handleDeleteActivity = () => {
    if (confirm(`Are you sure you want to delete "${activity.name}" and all its history?`)) {
      deleteActivity(activity.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="glass-modal w-full max-w-2xl rounded-3xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with Icon, Name & Category */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-md">
            <IconRenderer name={activity.icon || 'Activity'} className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-[10px] uppercase font-extrabold tracking-wider rounded-md bg-slate-800 text-slate-300 border border-white/10">
                {category?.name || 'General'}
              </span>
              {activity.targetDailyHours && (
                <span className="text-xs text-cyan-400 font-semibold">
                  🎯 Target: {activity.targetDailyHours} hrs/day
                </span>
              )}
            </div>
            <h2 className="text-2xl font-black font-heading text-white">{activity.name}</h2>
            {activity.description && (
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{activity.description}</p>
            )}
          </div>
        </div>

        {/* Primary Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          
          {/* Current Streak */}
          <div className={`p-4 rounded-2xl border flex flex-col justify-between ${milestone.badgeBg}`}>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Current Streak</span>
              <span className="text-lg">{milestone.icon}</span>
            </div>
            <div className="flex items-baseline gap-1.5 my-1">
              <span className="text-3xl font-black font-heading text-white">{effectiveStreak}</span>
              <span className="text-xs font-bold text-slate-300">Days</span>
            </div>
            <span className="text-[10px] text-slate-400">Status: {milestone.label}</span>
          </div>

          {/* Longest Streak Record */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>All-Time Record</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-1.5 my-1">
              <span className="text-3xl font-black font-heading text-white font-mono">
                {activity.longestStreak || 0}
              </span>
              <span className="text-xs font-bold text-amber-400">Days Best</span>
            </div>
            <span className="text-[10px] text-slate-400">Personal milestone record</span>
          </div>

          {/* Total Accrued Hours */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Accrued Time</span>
              <Clock className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-1.5 my-1">
              <span className="text-3xl font-black font-heading text-white font-mono">
                {formatHoursDisplay(activity.totalHours || 0)}
              </span>
            </div>
            <span className="text-[10px] text-cyan-400">
              {activityLogs.length} total logged sessions
            </span>
          </div>

        </div>

        {/* 30-Day Activity Streak Heatmap */}
        <div className="mb-6 bg-slate-900/70 rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>30-Day Consistency Heatmap</span>
            </h3>
            <span className="text-[11px] text-slate-400">
              {past30Days.filter((d) => d.isDone).length} of 30 days active
            </span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
            {past30Days.map((cell) => (
              <div
                key={cell.dateStr}
                title={`${cell.dateStr}: ${cell.isDone ? 'Completed' : 'Missed'}`}
                className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  cell.isDone
                    ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400 shadow-sm shadow-emerald-500/20'
                    : cell.isToday
                    ? 'bg-cyan-500/10 border-dashed border-cyan-500/50 text-cyan-400'
                    : 'bg-slate-800/80 border-slate-700/40 text-slate-500'
                }`}
              >
                <span className="text-[8px] uppercase leading-none opacity-80">{cell.month}</span>
                <span className="text-xs font-bold leading-tight">{cell.dayNum}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Time Session History Logs */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Time Logs History</span>
            </h3>
            <button
              onClick={() => onOpenAddHours(activity)}
              className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Session</span>
            </button>
          </div>

          {activityLogs.length === 0 ? (
            <div className="text-center py-6 bg-slate-900/50 rounded-2xl border border-white/5 text-xs text-slate-500">
              No time logs recorded yet. Start tracking with the live timer or add hours manually.
            </div>
          ) : (
            <div className="bg-slate-900/60 rounded-2xl border border-white/10 overflow-hidden max-h-48 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-bold sticky top-0">
                  <tr className="border-b border-white/10">
                    <th className="p-3">Date</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Source</th>
                    <th className="p-3">Note</th>
                    <th className="p-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {activityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40">
                      <td className="p-3 font-mono text-slate-400 whitespace-nowrap">{log.date}</td>
                      <td className="p-3 font-mono font-bold text-cyan-300">
                        {formatHoursDisplay(log.durationHours)}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.source === 'timer'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : 'bg-purple-500/20 text-purple-300'
                          }`}
                        >
                          {log.source === 'timer' ? '⏱️ Live' : '✍️ Manual'}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400 truncate max-w-[140px]">
                        {log.note || '—'}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            if (confirm('Delete this entry and subtract hours from total?')) {
                              deleteTimeLog(log.id);
                            }
                          }}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(activity);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Edit Details</span>
            </button>

            <button
              onClick={handleDeleteActivity}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-xs font-semibold text-rose-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                startTimer(activity.id);
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 transition-all"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start Timer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
