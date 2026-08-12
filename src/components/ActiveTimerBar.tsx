import React, { useState } from 'react';
import { Play, Pause, Square, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IconRenderer } from './common/IconRenderer';

export const ActiveTimerBar: React.FC = () => {
  const {
    activeTimer,
    activeTimerActivity,
    elapsedSeconds,
    pauseTimer,
    resumeTimer,
    stopTimer,
    discardTimer
  } = useApp();
  const [stopNote, setStopNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);

  if (!activeTimer || !activeTimerActivity) return null;

  const totalSec = elapsedSeconds;
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const timeFormatted = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleStop = () => {
    stopTimer(stopNote.trim() || undefined);
    setStopNote('');
    setShowNoteInput(false);
  };

  return (
    <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-xl animate-bounce-subtle">
      <div className="glass-panel bg-slate-950/95 border-2 border-cyan-500/60 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-cyan-500/20 backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          
          {/* Left: Activity Info */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0">
              <IconRenderer name={activeTimerActivity.icon || 'Activity'} className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[9px] sm:text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                  Timer
                </span>
              </div>
              <h4 className="font-bold text-xs sm:text-sm text-white truncate max-w-[110px] sm:max-w-[200px]">
                {activeTimerActivity.name}
              </h4>
            </div>
          </div>

          {/* Center: Live Digital Clock */}
          <div className="flex items-center gap-1 sm:gap-2">
            <span className="text-base sm:text-2xl font-black font-mono tracking-wider text-cyan-300">
              {timeFormatted}
            </span>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            {activeTimer.isRunning ? (
              <button
                onClick={pauseTimer}
                className="p-1.5 sm:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10"
                title="Pause"
              >
                <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            ) : (
              <button
                onClick={resumeTimer}
                className="p-1.5 sm:p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold"
                title="Resume"
              >
                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            )}

            <button
              onClick={() => setShowNoteInput(!showNoteInput)}
              className={`p-1.5 sm:p-2 rounded-xl border transition-colors hidden sm:flex ${
                showNoteInput ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-800 border-white/10 text-slate-300'
              }`}
              title="Add Session Note"
            >
              {showNoteInput ? <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>

            <button
              onClick={handleStop}
              className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-[11px] sm:text-xs shadow-lg shadow-rose-500/25 transition-all"
              title="Stop & Record Hours"
            >
              <Square className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
              <span>Save & Stop</span>
            </button>

            <button
              onClick={discardTimer}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Discard Timer"
            >
              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Optional Session Note Expandable drawer */}
        {showNoteInput && (
          <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-white/10 flex gap-2">
            <input
              type="text"
              value={stopNote}
              onChange={(e) => setStopNote(e.target.value)}
              placeholder="Add optional session note..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={handleStop}
              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
            >
              Save Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
