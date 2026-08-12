import React, { useState, useMemo } from 'react';
import { useApp } from './context/AppContext';
import { Header } from './components/Header';
import { StatsBanner } from './components/StatsBanner';
import { FilterToolbar } from './components/FilterToolbar';
import { ActivityCard } from './components/ActivityCard';
import { ActiveTimerBar } from './components/ActiveTimerBar';
import { AnalyticsView } from './components/AnalyticsView';
import { ActivityModal } from './components/modals/ActivityModal';
import { ManualHoursModal } from './components/modals/ManualHoursModal';
import { ActivityDetailModal } from './components/modals/ActivityDetailModal';
import { CategoryManagerModal } from './components/modals/CategoryManagerModal';
import { AuthModal } from './components/modals/AuthModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { Activity } from './types';
import { Plus, Sparkles, FolderPlus } from 'lucide-react';
import { calculateEffectiveStreak } from './services/streakEngine';

export const App: React.FC = () => {
  const {
    activities,
    completionLogs,
    selectedCategory,
    searchQuery,
    sortOption,
    viewMode
  } = useApp();

  // Modals state
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityToEdit, setActivityToEdit] = useState<Activity | null>(null);

  const [isManualHoursModalOpen, setIsManualHoursModalOpen] = useState(false);
  const [activityForHours, setActivityForHours] = useState<Activity | null>(null);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [activityForDetail, setActivityForDetail] = useState<Activity | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Filter & Sort Activities
  const filteredActivities = useMemo(() => {
    return activities
      .filter((act) => {
        // Category filter
        if (selectedCategory !== 'all' && act.categoryId !== selectedCategory) {
          return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = act.name.toLowerCase().includes(q);
          const matchDesc = (act.description || '').toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const streakA = calculateEffectiveStreak(a, completionLogs);
        const streakB = calculateEffectiveStreak(b, completionLogs);

        switch (sortOption) {
          case 'streak-desc':
            return streakB - streakA;
          case 'streak-asc':
            return streakA - streakB;
          case 'hours-desc':
            return (b.totalHours || 0) - (a.totalHours || 0);
          case 'hours-asc':
            return (a.totalHours || 0) - (b.totalHours || 0);
          case 'name-asc':
            return a.name.localeCompare(b.name);
          case 'name-desc':
            return b.name.localeCompare(a.name);
          case 'recent':
          default:
            return (
              new Date(b.updatedAt || b.createdAt).getTime() -
              new Date(a.updatedAt || a.createdAt).getTime()
            );
        }
      });
  }, [activities, completionLogs, selectedCategory, searchQuery, sortOption]);

  const handleOpenEdit = (act: Activity) => {
    setActivityToEdit(act);
    setIsActivityModalOpen(true);
  };

  const handleOpenAddHours = (act: Activity) => {
    setActivityForHours(act);
    setIsManualHoursModalOpen(true);
  };

  const handleOpenDetails = (act: Activity) => {
    setActivityForDetail(act);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-cyan-500 selection:text-black">
      {/* Top Navigation Header */}
      <Header
        onOpenNewActivity={() => {
          setActivityToEdit(null);
          setIsActivityModalOpen(true);
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome & Motivational Banner */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-8 glass-panel border border-white/10 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-cyan-950/40">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-1/3 -mb-8 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-extrabold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Productivity & Habit Dashboard</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-white tracking-tight">
                Track your <span className="text-gradient-fire">Daily Streaks</span> & <span className="text-gradient">Accrued Hours</span>
              </h1>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Consistency compounds. Log your daily habit completions with one click, run live timers for deep work, or input offline hours.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setActivityToEdit(null);
                  setIsActivityModalOpen(true);
                }}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-500 text-slate-950 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-105 active:scale-95 transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>New Activity</span>
              </button>
            </div>
          </div>
        </div>

        {/* Global Dashboard Summary Stats */}
        <StatsBanner />

        {/* View Routing: Analytics vs Dashboard Activities */}
        {viewMode === 'analytics' ? (
          <AnalyticsView />
        ) : (
          <div>
            {/* Filter & Search Toolbar */}
            <FilterToolbar
              onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
            />

            {/* Activities Listing */}
            {filteredActivities.length === 0 ? (
              /* Empty State */
              <div className="glass-panel rounded-3xl p-12 text-center border border-white/10 max-w-lg mx-auto my-10">
                <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-white/10 flex items-center justify-center mx-auto mb-4 text-cyan-400">
                  <FolderPlus className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">No activities found</h3>
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  {searchQuery
                    ? `No activities matched "${searchQuery}". Try changing your search query or selected category filter.`
                    : 'Get started by creating your first activity to begin tracking daily streaks and hours!'}
                </p>
                <button
                  onClick={() => {
                    setActivityToEdit(null);
                    setIsActivityModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Add First Activity</span>
                </button>
              </div>
            ) : viewMode === 'compact' ? (
              /* Compact List View */
              <div className="space-y-2.5">
                {filteredActivities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    isCompact
                    onEdit={handleOpenEdit}
                    onOpenDetails={handleOpenDetails}
                    onOpenAddHours={handleOpenAddHours}
                  />
                ))}
              </div>
            ) : (
              /* Full Grid View */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredActivities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    onEdit={handleOpenEdit}
                    onOpenDetails={handleOpenDetails}
                    onOpenAddHours={handleOpenAddHours}
                  />
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Floating Active Timer Widget Bar */}
      <ActiveTimerBar />

      {/* Footer */}
      <footer className="w-full border-t border-white/5 py-6 mt-16 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-300 font-heading">STREAKY</span>
            <span>— Simple Streak & Hour Tracking</span>
          </div>
          <p className="text-[11px]">
            Designed for continuous momentum & focused execution.
          </p>
        </div>
      </footer>

      {/* All Modal Windows */}
      <ActivityModal
        isOpen={isActivityModalOpen}
        onClose={() => {
          setIsActivityModalOpen(false);
          setActivityToEdit(null);
        }}
        activityToEdit={activityToEdit}
      />

      <ManualHoursModal
        isOpen={isManualHoursModalOpen}
        onClose={() => {
          setIsManualHoursModalOpen(false);
          setActivityForHours(null);
        }}
        activity={activityForHours}
      />

      <ActivityDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setActivityForDetail(null);
        }}
        activity={activityForDetail}
        onEdit={(act) => {
          setIsDetailModalOpen(false);
          handleOpenEdit(act);
        }}
        onOpenAddHours={(act) => {
          setIsDetailModalOpen(false);
          handleOpenAddHours(act);
        }}
      />

      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </div>
  );
};
