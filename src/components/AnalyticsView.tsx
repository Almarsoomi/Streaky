import React, { useState } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  Award,
  Layers,
  Trash2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatHoursDisplay,
  formatDateString,
  getStreakMilestone,
  calculateEffectiveStreak
} from '../services/streakEngine';

export const AnalyticsView: React.FC = () => {
  const { activities, categories, timeLogs, completionLogs, deleteTimeLog } = useApp();
  const [selectedActivityId, setSelectedActivityId] = useState<string>('all');

  // Last 7 days hour breakdown
  const today = new Date();
  const past7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDateString(d);
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];

    const dayHours = timeLogs
      .filter((l) => l.date === dateStr && (selectedActivityId === 'all' || l.activityId === selectedActivityId))
      .reduce((sum, l) => sum + (l.durationHours || 0), 0);

    past7Days.push({ dateStr, dayName, hours: Math.round(dayHours * 10) / 10 });
  }

  const maxDayHours = Math.max(...past7Days.map((d) => d.hours), 1);

  // Category distribution
  const categoryHours = categories.map((cat) => {
    const catActivities = activities.filter((a) => a.categoryId === cat.id);
    const totalHours = catActivities.reduce((sum, a) => sum + (a.totalHours || 0), 0);
    return {
      category: cat,
      totalHours,
      activityCount: catActivities.length
    };
  }).filter((c) => c.totalHours > 0 || c.activityCount > 0);

  const totalAllHours = Math.max(activities.reduce((sum, a) => sum + (a.totalHours || 0), 0), 0.1);

  // 30 Days Heatmap Grid for activities
  const past30Days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDateString(d);
    
    const completionsOnDate = completionLogs.filter(
      (l) => l.date === dateStr && (selectedActivityId === 'all' || l.activityId === selectedActivityId)
    );

    past30Days.push({
      dateStr,
      dayNum: d.getDate(),
      month: d.toLocaleString('default', { month: 'short' }),
      count: completionsOnDate.length
    });
  }

  // Filtered recent logs
  const filteredTimeLogs = timeLogs
    .filter((l) => selectedActivityId === 'all' || l.activityId === selectedActivityId)
    .sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime())
    .slice(0, 15);

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      
      {/* Top Selector Bar */}
      <div className="glass-panel p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold font-heading text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <span>Productivity & Streak Analytics</span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Insights on daily momentum, cumulative hours, and consistency trends.
          </p>
        </div>

        {/* Filter by Activity dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">Focus:</span>
          <select
            value={selectedActivityId}
            onChange={(e) => setSelectedActivityId(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="all">🌟 All Activities</option>
            {activities.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 1: Weekly Hours Bar Chart + Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        
        {/* Weekly Hours Bar Chart */}
        <div className="glass-panel p-4 sm:p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>Hours Logged (Last 7 Days)</span>
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400">Daily time tracking distribution</p>
            </div>
            <div className="text-right">
              <span className="text-lg sm:text-xl font-extrabold text-cyan-300 font-mono">
                {past7Days.reduce((s, d) => s + d.hours, 0).toFixed(1)} hrs
              </span>
              <p className="text-[9px] sm:text-[10px] text-slate-500 font-semibold uppercase">7-Day Total</p>
            </div>
          </div>

          {/* Bar Chart Visual */}
          <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-44 sm:h-48 pt-4 sm:pt-6 border-b border-white/10 px-1 sm:px-2">
            {past7Days.map((d, i) => {
              const heightPercent = Math.max(8, Math.round((d.hours / maxDayHours) * 100));
              const isToday = i === past7Days.length - 1;

              return (
                <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-1.5 sm:gap-2 h-full justify-end group">
                  <span className="text-[10px] sm:text-[11px] font-bold font-mono text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {d.hours > 0 ? `${d.hours}h` : '0'}
                  </span>
                  <div className="w-full max-w-[32px] sm:max-w-[40px] bg-slate-800/80 rounded-t-xl overflow-hidden flex flex-col justify-end h-full">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-700 ease-out ${
                        isToday
                          ? 'bg-gradient-to-t from-cyan-600 via-teal-400 to-emerald-400 shadow-md shadow-cyan-500/20'
                          : 'bg-gradient-to-t from-cyan-900 to-cyan-500/80 group-hover:from-cyan-700 group-hover:to-cyan-400'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className={`text-[10px] sm:text-xs font-semibold ${isToday ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}>
                    {d.dayName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Hours Distribution */}
        <div className="glass-panel p-4 sm:p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Time Spent by Category</span>
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400">All-time hours logged per group</p>
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
              {categories.length} Categories
            </span>
          </div>

          <div className="space-y-3.5">
            {categoryHours.map((item) => {
              const percent = Math.round((item.totalHours / totalAllHours) * 100);
              return (
                <div key={item.category.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            item.category.color === 'cyan' ? '#06b6d4' :
                            item.category.color === 'emerald' ? '#10b981' :
                            item.category.color === 'orange' ? '#f97316' :
                            item.category.color === 'violet' ? '#8b5cf6' :
                            item.category.color === 'rose' ? '#f43f5e' : '#f59e0b'
                        }}
                      />
                      {item.category.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono text-[11px]">{item.totalHours.toFixed(1)} hrs</span>
                      <span className="font-bold text-slate-200 font-mono text-[11px]">{percent}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-1.5 sm:h-2 overflow-hidden border border-white/5">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${percent}%`,
                        backgroundColor:
                          item.category.color === 'cyan' ? '#06b6d4' :
                          item.category.color === 'emerald' ? '#10b981' :
                          item.category.color === 'orange' ? '#f97316' :
                          item.category.color === 'violet' ? '#8b5cf6' :
                          item.category.color === 'rose' ? '#f43f5e' : '#f59e0b'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Row 2: 30-Day Streak Consistency Heatmap Grid */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4 sm:mb-6">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-400" />
              <span>30-Day Streak Consistency Matrix</span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400">
              Visual frequency of habit completions over the past month
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>Less</span>
            <span className="w-3 h-3 rounded bg-slate-800"></span>
            <span className="w-3 h-3 rounded bg-emerald-900"></span>
            <span className="w-3 h-3 rounded bg-emerald-600"></span>
            <span className="w-3 h-3 rounded bg-emerald-400"></span>
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Squares */}
        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 lg:grid-cols-30 gap-1.5 sm:gap-2">
          {past30Days.map((cell) => {
            const getColor = (cnt: number) => {
              if (cnt === 0) return 'bg-slate-800/80 border-slate-700/40 text-slate-500';
              if (cnt === 1) return 'bg-emerald-900/90 border-emerald-700/60 text-emerald-300 font-bold';
              if (cnt === 2) return 'bg-emerald-700 border-emerald-500 text-emerald-100 font-bold';
              return 'bg-emerald-400 border-emerald-300 text-slate-950 font-black shadow-md shadow-emerald-500/20';
            };

            return (
              <div
                key={cell.dateStr}
                title={`${cell.dateStr}: ${cell.count} completion${cell.count === 1 ? '' : 's'}`}
                className={`aspect-square rounded-lg sm:rounded-xl border flex flex-col items-center justify-center p-0.5 sm:p-1 cursor-default transition-all hover:scale-110 ${getColor(
                  cell.count
                )}`}
              >
                <span className="text-[7px] sm:text-[9px] opacity-70 leading-none">{cell.month}</span>
                <span className="text-[10px] sm:text-xs font-bold leading-none">{cell.dayNum}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 3: Streak Hall of Fame & Recent Time Session Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        
        {/* Streak Hall of Fame Leaderboard */}
        <div className="glass-panel p-4 sm:p-6 rounded-2xl">
          <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-yellow-400" />
            <span>Streak Leaderboard</span>
          </h3>

          <div className="space-y-2.5">
            {[...activities]
              .map((act) => ({ act, streak: calculateEffectiveStreak(act, completionLogs) }))
              .sort((a, b) => b.streak - a.streak)
              .map(({ act, streak }, index) => {
                const milestone = getStreakMilestone(streak);
                return (
                  <div
                    key={act.id}
                    className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-900/60 border border-white/5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold font-mono text-slate-500 w-4">
                        #{index + 1}
                      </span>
                      <div>
                        <h4 className="font-bold text-xs text-white truncate max-w-[130px] sm:max-w-[150px]">
                          {act.name}
                        </h4>
                        <span className="text-[10px] text-slate-400">
                          Best: {act.longestStreak}d
                        </span>
                      </div>
                    </div>

                    <div className={`px-2 py-0.5 rounded-lg border text-xs font-bold flex items-center gap-1 ${milestone.badgeBg}`}>
                      <span>{milestone.icon}</span>
                      <span>{streak}d</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Recent Time Session Logs (2 Columns) */}
        <div className="glass-panel p-4 sm:p-6 rounded-2xl lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Recent Time Sessions Log</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              {filteredTimeLogs.length} sessions
            </span>
          </div>

          {filteredTimeLogs.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              No time logs recorded yet. Start a timer or log hours manually!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-white/10 font-bold">
                    <th className="pb-2.5">Date</th>
                    <th className="pb-2.5">Activity</th>
                    <th className="pb-2.5">Duration</th>
                    <th className="pb-2.5">Type</th>
                    <th className="pb-2.5">Note</th>
                    <th className="pb-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredTimeLogs.map((log) => {
                    const act = activities.find((a) => a.id === log.activityId);
                    return (
                      <tr key={log.id} className="hover:bg-slate-900/40 text-slate-200">
                        <td className="py-2.5 font-mono text-slate-400 whitespace-nowrap">{log.date}</td>
                        <td className="py-2.5 font-semibold text-white truncate max-w-[130px]">
                          {act?.name || 'Deleted Activity'}
                        </td>
                        <td className="py-2.5 font-mono font-bold text-cyan-300">
                          {formatHoursDisplay(log.durationHours)}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.source === 'timer'
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : 'bg-purple-500/20 text-purple-300'
                            }`}
                          >
                            {log.source === 'timer' ? '⏱️ Timer' : '✍️ Manual'}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-400 truncate max-w-[140px]">
                          {log.note || '—'}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() => {
                              if (confirm('Delete this time entry and subtract hours from total?')) {
                                deleteTimeLog(log.id);
                              }
                            }}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                            title="Delete Log"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
