import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const envConfig: Partial<FirebaseConfig> = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

export function isFirebaseConfigured(): boolean {
  const localSavedConfig = localStorage.getItem('streaky_firebase_custom_config');
  if (localSavedConfig) {
    try {
      const cfg = JSON.parse(localSavedConfig);
      if (cfg.apiKey && cfg.projectId) return true;
    } catch {
      // ignore
    }
  }
  return Boolean(envConfig.apiKey && envConfig.projectId);
}

export function getActiveFirebaseConfig(): FirebaseConfig | null {
  const localSavedConfig = localStorage.getItem('streaky_firebase_custom_config');
  if (localSavedConfig) {
    try {
      return JSON.parse(localSavedConfig);
    } catch {
      // ignore
    }
  }
  if (envConfig.apiKey && envConfig.projectId) {
    return envConfig as FirebaseConfig;
  }
  return null;
}

export function initFirebase(): { auth: Auth | null; db: Firestore | null } {
  if (auth && db) return { auth, db };

  const config = getActiveFirebaseConfig();
  if (!config || !config.apiKey) {
    return { auth: null, db: null };
  }

  try {
    if (!getApps().length) {
      app = initializeApp(config);
    } else {
      app = getApps()[0];
    }
    auth = getAuth(app);
    db = getFirestore(app);
    return { auth, db };
  } catch (err) {
    console.warn('Firebase initialization skipped or failed:', err);
    return { auth: null, db: null };
  }
}

export function saveCustomFirebaseConfig(config: FirebaseConfig) {
  localStorage.setItem('streaky_firebase_custom_config', JSON.stringify(config));
  // Re-init
  app = null;
  auth = null;
  db = null;
  return initFirebase();
}

export function clearCustomFirebaseConfig() {
  localStorage.removeItem('streaky_firebase_custom_config');
  app = null;
  auth = null;
  db = null;
}
