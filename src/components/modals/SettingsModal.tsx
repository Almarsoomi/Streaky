import React, { useRef, useState } from 'react';
import {
  X,
  Settings,
  Volume2,
  VolumeX,
  Sparkles,
  Download,
  Upload,
  RefreshCw,
  Sun,
  Moon,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { user, updateUserProfile } = useAuth();
  const { exportData, importData, resetAllData } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const jsonStr = exportData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `streaky-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importData(content);
        if (success) {
          setImportStatus('Backup restored successfully!');
          setTimeout(() => setImportStatus(null), 3000);
        } else {
          setImportStatus('Failed to parse backup JSON.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="glass-modal w-full max-w-md rounded-3xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto"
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
              <Settings className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
              Preferences & Storage
            </span>
          </div>
          <h2 className="text-2xl font-black font-heading text-white">App Settings</h2>
          <p className="text-xs text-slate-400 mt-1">
            Customize audio feedback, animations, and manage your data backups.
          </p>
        </div>

        <div className="space-y-5">
          {/* Theme Preference */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/80 border border-white/10">
            <div>
              <h4 className="font-bold text-xs text-white">App Theme</h4>
              <p className="text-[11px] text-slate-400">Choose light or dark visual aesthetic</p>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => updateUserProfile({ theme: 'dark' })}
                className={`p-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  user?.theme === 'dark' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
              <button
                onClick={() => updateUserProfile({ theme: 'light' })}
                className={`p-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  user?.theme === 'light' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
            </div>
          </div>

          {/* Sound Synthesizer Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/80 border border-white/10">
            <div>
              <h4 className="font-bold text-xs text-white flex items-center gap-1.5">
                {user?.soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                <span>Sound Effects</span>
              </h4>
              <p className="text-[11px] text-slate-400">Play chimes on streak checks and timers</p>
            </div>
            <button
              onClick={() => updateUserProfile({ soundEnabled: !user?.soundEnabled })}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                user?.soundEnabled ? 'bg-cyan-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  user?.soundEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Confetti Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/80 border border-white/10">
            <div>
              <h4 className="font-bold text-xs text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Celebration Confetti</span>
              </h4>
              <p className="text-[11px] text-slate-400">Burst particles on daily habit completion</p>
            </div>
            <button
              onClick={() => updateUserProfile({ confettiEnabled: !user?.confettiEnabled })}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                user?.confettiEnabled ? 'bg-amber-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  user?.confettiEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Data Backup & Restore */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300">
              Data Management & Backup
            </h4>

            {importStatus && (
              <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{importStatus}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleExport}
                className="p-3 rounded-xl bg-slate-950 border border-white/10 hover:border-cyan-500/40 text-slate-200 hover:text-cyan-300 font-bold text-xs flex flex-col items-center gap-1.5 transition-all"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span>Export JSON</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-3 rounded-xl bg-slate-950 border border-white/10 hover:border-emerald-500/40 text-slate-200 hover:text-emerald-300 font-bold text-xs flex flex-col items-center gap-1.5 transition-all"
              >
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>Restore JSON</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden"
              />
            </div>

            <div className="pt-2 border-t border-white/5">
              <button
                onClick={() => {
                  if (confirm('Reset all activities and history to default initial data?')) {
                    resetAllData();
                    onClose();
                  }
                }}
                className="w-full py-2 px-3 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset to Sample Data</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-5 mt-6 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
