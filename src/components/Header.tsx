import React from 'react';
import { Plus, Sun, Moon, BarChart3, Settings, ShieldCheck, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { isCompletedToday } from '../services/streakEngine';
// Imported rather than referenced by absolute path so Vite rewrites the URL
// with the configured base. A literal "/icon-128.png" resolves against the
// domain root, which 404s on project Pages sites served from a subpath.
// Sized at 128px for a 44px render target (3x DPR); the 1024px original was
// 423 KB shipped to draw a thumbnail.
import iconUrl from '../assets/icon-128.png';

interface HeaderProps {
  onOpenNewActivity: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenCategoryManager?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenNewActivity,
  onOpenAuth,
  onOpenSettings
}) => {
  const { user, updateUserProfile } = useAuth();
  const { activities, viewMode, setViewMode } = useApp();

  const completedTodayCount = activities.filter((a) => isCompletedToday(a)).length;
  const totalActivitiesCount = activities.length;
  const totalHoursSum = activities.reduce((acc, a) => acc + (a.totalHours || 0), 0);

  const toggleTheme = () => {
    const nextTheme = user?.theme === 'light' ? 'dark' : 'light';
    updateUserProfile({ theme: nextTheme });
  };

  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand & Logo */}
        <div
          className="flex items-center gap-2.5 sm:gap-3.5 cursor-pointer select-none"
          onClick={() => setViewMode('grid')}
        >
          <div className="relative group flex items-center justify-center">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-emerald-500 to-orange-500 rounded-xl sm:rounded-2xl blur-[2px] opacity-70 group-hover:opacity-100 transition duration-300"></div>
            <img
              src={iconUrl}
              alt="Streaky Icon"
              className="relative w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl object-cover border border-white/20 shadow-md shadow-cyan-500/20"
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-lg sm:text-2xl font-black tracking-tight text-white font-heading">
                STREAKY
              </span>
              <span className="px-1.5 sm:px-2 py-0.2 sm:py-0.5 text-[9px] sm:text-[10px] uppercase font-bold tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                PRO
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium hidden md:block">
              Simple Streak & Hour Tracking
            </p>
          </div>
        </div>

        {/* Center Quick Live Tickers (Desktop) */}
        <div className="hidden xl:flex items-center gap-6 px-4 py-1.5 rounded-full bg-slate-900/60 border border-white/5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-slate-400">Today:</span>
            <span className="font-bold text-white font-mono">
              {completedTodayCount} / {totalActivitiesCount} done
            </span>
          </div>
          <div className="h-3 w-px bg-white/10"></div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Accrued:</span>
            <span className="font-bold text-cyan-300 font-mono">
              {totalHoursSum.toFixed(1)} hrs
            </span>
          </div>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* View Mode Switcher (Grid / Analytics) */}
          <button
            onClick={() => setViewMode(viewMode === 'analytics' ? 'grid' : 'analytics')}
            title="View Analytics & Heatmaps"
            className={`p-2 sm:p-2.5 rounded-xl border transition-all flex items-center gap-1.5 text-xs sm:text-sm font-medium ${
              viewMode === 'analytics'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                : 'bg-slate-900/60 text-slate-300 border-white/10 hover:border-white/20 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden lg:inline">Analytics</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={`Switch to ${user?.theme === 'light' ? 'Dark' : 'Light'} Mode`}
            className="p-2 sm:p-2.5 rounded-xl bg-slate-900/60 text-slate-300 border border-white/10 hover:border-white/20 hover:text-white transition-colors"
          >
            {user?.theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Settings Modal */}
          <button
            onClick={onOpenSettings}
            title="Settings & Backup"
            className="p-2 sm:p-2.5 rounded-xl bg-slate-900/60 text-slate-300 border border-white/10 hover:border-white/20 hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* User Account / Profile Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 sm:gap-2 p-1.5 sm:pl-2 sm:pr-3 sm:py-1.5 rounded-xl bg-slate-900/80 border border-white/10 hover:border-cyan-500/40 transition-all text-xs font-medium text-slate-200"
          >
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow-inner">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="text-left hidden sm:block">
              <p className="font-semibold leading-tight truncate max-w-[80px]">
                {user?.displayName || 'Guest'}
              </p>
              <p className="text-[9px] text-slate-400 flex items-center gap-0.5">
                {user?.isDemo ? (
                  <span className="text-amber-400">Demo</span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-0.5">
                    <ShieldCheck className="w-2.5 h-2.5 inline" /> Sync
                  </span>
                )}
              </p>
            </div>
          </button>

          {/* + New Activity Primary CTA */}
          <button
            onClick={onOpenNewActivity}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-500 text-slate-950 shadow-md sm:shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Add Activity</span>
          </button>
        </div>
      </div>
    </header>
  );
};
