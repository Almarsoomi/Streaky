import React, { useState } from 'react';
import { X, ShieldCheck, Mail, Lock, User, LogOut, Cloud, Database, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { saveCustomFirebaseConfig, clearCustomFirebaseConfig, getActiveFirebaseConfig } from '../../services/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    user,
    isFirebaseActive,
    loginWithEmail,
    signupWithEmail,
    loginWithGoogle,
    logout,
    switchToDemo,
    updateUserProfile
  } = useAuth();

  const [tab, setTab] = useState<'signin' | 'signup' | 'firebase'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Custom Firebase Config form
  const [apiKey, setApiKey] = useState(() => getActiveFirebaseConfig()?.apiKey || '');
  const [projectId, setProjectId] = useState(() => getActiveFirebaseConfig()?.projectId || '');
  const [authDomain] = useState(() => getActiveFirebaseConfig()?.authDomain || '');
  const [appId, setAppId] = useState(() => getActiveFirebaseConfig()?.appId || '');
  const [configSuccess, setConfigSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (tab === 'signin') {
        if (!isFirebaseActive) {
          // Local demo sign in
          updateUserProfile({ displayName: email.split('@')[0] || 'User', email, isDemo: false });
          onClose();
          return;
        }
        await loginWithEmail(email, password);
      } else if (tab === 'signup') {
        if (!isFirebaseActive) {
          updateUserProfile({ displayName: name || email.split('@')[0], email, isDemo: false });
          onClose();
          return;
        }
        await signupWithEmail(email, password, name);
      }
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFirebaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !projectId.trim()) {
      setError('API Key and Project ID are required.');
      return;
    }

    saveCustomFirebaseConfig({
      apiKey: apiKey.trim(),
      projectId: projectId.trim(),
      authDomain: authDomain.trim() || `${projectId.trim()}.firebaseapp.com`,
      storageBucket: `${projectId.trim()}.appspot.com`,
      messagingSenderId: '',
      appId: appId.trim()
    });

    setConfigSuccess(true);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const handleClearConfig = () => {
    clearCustomFirebaseConfig();
    window.location.reload();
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
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
              User Account & Database
            </span>
          </div>
          <h2 className="text-2xl font-black font-heading text-white">
            {user?.isDemo ? 'Streaky Account' : 'Profile & Sync'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Persist your streaks and accrued hours safely across devices.
          </p>
        </div>

        {/* Current Active Account Card */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h4 className="font-bold text-sm text-white">{user?.displayName || 'Guest User'}</h4>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                {user?.isDemo ? (
                  <span className="text-amber-400 font-semibold">Local Demo Session</span>
                ) : (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <Cloud className="w-3 h-3" /> Cloud Synced
                  </span>
                )}
              </p>
            </div>
          </div>

          {!user?.isDemo ? (
            <button
              onClick={logout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Demo
            </span>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-white/10 mb-5">
          <button
            onClick={() => { setTab('signin'); setError(null); }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'signin' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('signup'); setError(null); }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'signup' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign Up
          </button>
          <button
            onClick={() => { setTab('firebase'); setError(null); }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'firebase' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Cloud Config
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Sign In & Sign Up Tab Content */}
        {tab !== 'firebase' ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivers"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@streaky.app"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : tab === 'signin' ? 'Sign In to Streaky' : 'Create Streaky Account'}
            </button>

            {isFirebaseActive && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await loginWithGoogle();
                    onClose();
                  } catch (err: unknown) {
                    setError(err instanceof Error ? err.message : 'Google sign in failed');
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-slate-900 border border-white/10 hover:border-white/20 text-xs font-bold text-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <span>Continue with Google</span>
              </button>
            )}

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  switchToDemo();
                  onClose();
                }}
                className="text-xs font-semibold text-slate-400 hover:text-cyan-400 underline transition-colors"
              >
                Continue in Offline / Demo Mode
              </button>
            </div>
          </form>
        ) : (
          /* Firebase Configuration Tab */
          <form onSubmit={handleSaveFirebaseConfig} className="space-y-3.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 text-slate-300 space-y-1">
              <p className="font-semibold text-cyan-400 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" />
                <span>Optional Cloud Database Setup</span>
              </p>
              <p className="text-[11px] text-slate-400">
                You can connect your own Firebase project to sync activities in real-time across your phone and desktop.
              </p>
            </div>

            {configSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Config saved! Reloading application...</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-300 mb-1">API Key</label>
              <input
                type="text"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 font-mono text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Project ID</label>
              <input
                type="text"
                required
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="streaky-app-1234"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 font-mono text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">App ID (Optional)</label>
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="1:123456:web:abcd"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 font-mono text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
              >
                Save Firebase Settings
              </button>
              <button
                type="button"
                onClick={handleClearConfig}
                className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-slate-400 hover:text-rose-400 text-xs"
              >
                Clear
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
