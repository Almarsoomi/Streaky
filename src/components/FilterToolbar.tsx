import React from 'react';
import { Search, SlidersHorizontal, LayoutGrid, List, Tag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SortOption } from '../types';

interface FilterToolbarProps {
  onOpenCategoryManager: () => void;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({ onOpenCategoryManager }) => {
  const {
    categories,
    activities,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    viewMode,
    setViewMode
  } = useApp();

  const getCategoryCount = (catId: string) => {
    if (catId === 'all') return activities.length;
    return activities.filter((a) => a.categoryId === catId).length;
  };

  return (
    <div className="flex flex-col gap-4 mb-6">
      
      {/* Top Row: Search, Sort, View Layout */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search activities or habits..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Right Controls: Sort & Layout Toggle */}
        <div className="flex items-center gap-2.5 self-end md:self-auto w-full md:w-auto justify-between md:justify-end">
          
          {/* Sort Selector */}
          <div className="relative flex items-center">
            <SlidersHorizontal className="absolute left-3 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="pl-8 pr-8 py-2 rounded-xl bg-slate-900/70 border border-white/10 text-xs font-semibold text-slate-200 focus:outline-none focus:border-cyan-500 appearance-none cursor-pointer hover:border-white/20 transition-colors"
            >
              <option value="recent">Recently Active</option>
              <option value="streak-desc">🔥 Longest Streak First</option>
              <option value="streak-asc">🔥 Shortest Streak First</option>
              <option value="hours-desc">⏱️ Most Hours First</option>
              <option value="hours-asc">⏱️ Fewest Hours First</option>
              <option value="name-asc">🔤 Name (A - Z)</option>
              <option value="name-desc">🔤 Name (Z - A)</option>
            </select>
          </div>

          {/* Grid vs List View */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900/80 border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              title="Grid View"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('compact')}
              title="Compact List View"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'compact'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Manage Groups CTA */}
          <button
            onClick={onOpenCategoryManager}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/60 border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-300 hover:text-white transition-all"
          >
            <Tag className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Categories</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {/* All Tab */}
        <button
          onClick={() => setSelectedCategory('all')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
            selectedCategory === 'all'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'bg-slate-900/70 border border-white/10 text-slate-300 hover:border-white/20 hover:text-white'
          }`}
        >
          <span>All Activities</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              selectedCategory === 'all'
                ? 'bg-slate-950/20 text-slate-950 font-extrabold'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {getCategoryCount('all')}
          </span>
        </button>

        {/* Dynamic Categories */}
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = getCategoryCount(cat.id);

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-white text-slate-950 font-bold shadow-md shadow-white/10'
                  : 'bg-slate-900/70 border border-white/10 text-slate-300 hover:border-white/20 hover:text-white'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    cat.color === 'cyan'
                      ? '#06b6d4'
                      : cat.color === 'emerald'
                      ? '#10b981'
                      : cat.color === 'orange'
                      ? '#f97316'
                      : cat.color === 'violet'
                      ? '#8b5cf6'
                      : cat.color === 'rose'
                      ? '#f43f5e'
                      : cat.color === 'amber'
                      ? '#f59e0b'
                      : '#3b82f6'
                }}
              />
              <span>{cat.name}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isSelected
                    ? 'bg-slate-950/20 text-slate-950 font-extrabold'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
