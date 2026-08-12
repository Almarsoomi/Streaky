import React, { useState, useEffect } from 'react';
import { X, Sparkles, Target, Tag, Palette } from 'lucide-react';
import { Activity, ActivityColor } from '../../types';
import { useApp } from '../../context/AppContext';
import { AVAILABLE_ICONS, IconRenderer } from '../common/IconRenderer';

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  activityToEdit?: Activity | null;
}

const COLOR_OPTIONS: { name: ActivityColor; label: string; bgClass: string; hex: string }[] = [
  { name: 'cyan', label: 'Cyan', bgClass: 'bg-cyan-500', hex: '#06b6d4' },
  { name: 'emerald', label: 'Emerald', bgClass: 'bg-emerald-500', hex: '#10b981' },
  { name: 'orange', label: 'Orange', bgClass: 'bg-orange-500', hex: '#f97316' },
  { name: 'violet', label: 'Violet', bgClass: 'bg-violet-500', hex: '#8b5cf6' },
  { name: 'rose', label: 'Rose', bgClass: 'bg-rose-500', hex: '#f43f5e' },
  { name: 'amber', label: 'Amber', bgClass: 'bg-amber-500', hex: '#f59e0b' },
  { name: 'blue', label: 'Blue', bgClass: 'bg-blue-500', hex: '#3b82f6' },
  { name: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-500', hex: '#6366f1' },
  { name: 'fuchsia', label: 'Fuchsia', bgClass: 'bg-fuchsia-500', hex: '#d946ef' }
];

export const ActivityModal: React.FC<ActivityModalProps> = ({
  isOpen,
  onClose,
  activityToEdit
}) => {
  const { categories, addActivity, updateActivity } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [color, setColor] = useState<ActivityColor>('cyan');
  const [icon, setIcon] = useState('Activity');
  const [targetDailyHours, setTargetDailyHours] = useState<string>('');
  const [targetWeeklyDays, setTargetWeeklyDays] = useState<string>('7');

  useEffect(() => {
    if (activityToEdit) {
      setName(activityToEdit.name);
      setDescription(activityToEdit.description || '');
      setCategoryId(activityToEdit.categoryId);
      setColor(activityToEdit.color || 'cyan');
      setIcon(activityToEdit.icon || 'Activity');
      setTargetDailyHours(activityToEdit.targetDailyHours ? String(activityToEdit.targetDailyHours) : '');
      setTargetWeeklyDays(activityToEdit.targetWeeklyDays ? String(activityToEdit.targetWeeklyDays) : '7');
    } else {
      setName('');
      setDescription('');
      setCategoryId(categories[0]?.id || 'cat_work');
      setColor('cyan');
      setIcon('Laptop');
      setTargetDailyHours('');
      setTargetWeeklyDays('7');
    }
  }, [activityToEdit, isOpen, categories]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      categoryId: categoryId || categories[0]?.id || 'cat_work',
      color,
      icon,
      targetDailyHours: targetDailyHours ? parseFloat(targetDailyHours) : undefined,
      targetWeeklyDays: targetWeeklyDays ? parseInt(targetWeeklyDays, 10) : undefined
    };

    if (activityToEdit) {
      updateActivity(activityToEdit.id, payload);
    } else {
      addActivity(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="glass-modal w-full max-w-lg rounded-3xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
              {activityToEdit ? 'Edit Activity' : 'New Habit / Project'}
            </span>
          </div>
          <h2 className="text-2xl font-black font-heading text-white">
            {activityToEdit ? 'Customize Activity' : 'Track New Activity'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Set up streak goals, categories, colors, and target hours.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Activity Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Activity Name <span className="text-cyan-400">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Full-Stack Web Development, Morning Cardio, Spanish..."
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note or motivation..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-cyan-400" />
              <span>Category / Group</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Color Palette Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-cyan-400" />
              <span>Theme Accent Color</span>
            </label>
            <div className="flex items-center gap-2.5 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setColor(c.name)}
                  className={`w-8 h-8 rounded-full ${c.bgClass} transition-transform flex items-center justify-center ${
                    color === c.name ? 'scale-125 ring-2 ring-white shadow-lg' : 'opacity-70 hover:opacity-100'
                  }`}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Icon Picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Select Icon
            </label>
            <div className="grid grid-cols-8 gap-2 p-2.5 rounded-2xl bg-slate-900/80 border border-white/10 max-h-32 overflow-y-auto">
              {AVAILABLE_ICONS.map((ic) => (
                <button
                  type="button"
                  key={ic}
                  onClick={() => setIcon(ic)}
                  className={`p-2 rounded-xl flex items-center justify-center transition-all ${
                    icon === ic
                      ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                  title={ic}
                >
                  <IconRenderer name={ic} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Target Goals (Optional) */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                <Target className="w-3 h-3 text-cyan-400" />
                <span>Daily Target (Hrs)</span>
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                max="24"
                value={targetDailyHours}
                onChange={(e) => setTargetDailyHours(e.target.value)}
                placeholder="e.g. 1.5"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Days / Week Goal
              </label>
              <select
                value={targetWeeklyDays}
                onChange={(e) => setTargetWeeklyDays(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                <option value="7">7 Days (Every Day)</option>
                <option value="6">6 Days / Week</option>
                <option value="5">5 Days (Weekdays)</option>
                <option value="4">4 Days / Week</option>
                <option value="3">3 Days / Week</option>
              </select>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-500 text-slate-950 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              {activityToEdit ? 'Save Changes' : 'Create Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
