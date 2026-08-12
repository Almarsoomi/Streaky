import React, { useState } from 'react';
import { X, Clock, Plus, Calendar, FileText } from 'lucide-react';
import { Activity } from '../../types';
import { useApp } from '../../context/AppContext';
import { getTodayDateString } from '../../services/streakEngine';

interface ManualHoursModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: Activity | null;
}

const PRESET_OPTIONS = [
  { label: '+15m', hours: 0.25 },
  { label: '+30m', hours: 0.5 },
  { label: '+45m', hours: 0.75 },
  { label: '+1 hr', hours: 1.0 },
  { label: '+1.5 hrs', hours: 1.5 },
  { label: '+2 hrs', hours: 2.0 },
  { label: '+3 hrs', hours: 3.0 }
];

export const ManualHoursModal: React.FC<ManualHoursModalProps> = ({
  isOpen,
  onClose,
  activity
}) => {
  const { addManualHours } = useApp();

  const [hoursInput, setHoursInput] = useState<string>('1.0');
  const [date, setDate] = useState<string>(getTodayDateString());
  const [note, setNote] = useState<string>('');

  if (!isOpen || !activity) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(hoursInput);
    if (isNaN(parsed) || parsed <= 0) return;

    addManualHours(activity.id, parsed, date, note.trim() || undefined);
    onClose();
  };

  const handleApplyPreset = (h: number) => {
    setHoursInput(String(h));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="glass-modal w-full max-w-md rounded-3xl p-6 sm:p-7 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
              <Clock className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              Log Time Manually
            </span>
          </div>
          <h2 className="text-2xl font-black font-heading text-white truncate">
            {activity.name}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Add offline work or manual hours to your accumulated total.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Quick Add Presets
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_OPTIONS.map((p) => (
                <button
                  type="button"
                  key={p.label}
                  onClick={() => handleApplyPreset(p.hours)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    parseFloat(hoursInput) === p.hours
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-900 border border-white/10 text-slate-300 hover:text-white hover:border-white/20'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Precise Hours Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
              <span>Time in Hours <span className="text-cyan-400">*</span></span>
              <span className="text-[11px] text-slate-400 font-mono">
                {parseFloat(hoursInput) ? `${Math.round(parseFloat(hoursInput) * 60)} minutes` : ''}
              </span>
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.05"
                min="0.05"
                max="24"
                required
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
                placeholder="e.g. 1.5"
                className="w-full pl-4 pr-16 py-3 rounded-xl bg-slate-900 border border-white/10 text-base font-bold font-mono text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 uppercase">
                Hours
              </span>
            </div>
          </div>

          {/* Date Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Date Completed</span>
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            />
          </div>

          {/* Note / Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Session Note (Optional)</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Deep study session, gym leg day workout..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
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
              className="px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add to Total Hours</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
