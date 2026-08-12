import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { storageService, DEFAULT_USER_PROFILE } from '../services/storageService';
import { initFirebase, isFirebaseConfigured } from '../services/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  User as FirebaseUser
} from 'firebase/auth';

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  isFirebaseActive: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  switchToDemo: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => storageService.getUserProfile());
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isFirebaseActive, setIsFirebaseActive] = useState<boolean>(isFirebaseConfigured());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const { auth } = initFirebase();
    if (!auth) {
      setIsLoading(false);
      return;
    }

    setIsFirebaseActive(true);
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);
        const profile: UserProfile = {
          id: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          isDemo: false,
          theme: user?.theme || 'dark',
          soundEnabled: user?.soundEnabled ?? true,
          gracePeriodHours: user?.gracePeriodHours ?? 24,
          confettiEnabled: user?.confettiEnabled ?? true
        };
        setUser(profile);
        storageService.saveUserProfile(profile);
      } else {
        setFirebaseUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Theme synchronization with DOM
  useEffect(() => {
    if (user?.theme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  }, [user?.theme]);

  const loginWithEmail = async (email: string, pass: string) => {
    const { auth } = initFirebase();
    if (!auth) {
      throw new Error('Firebase is not configured yet. Configure Firebase in the Auth modal or continue in local/demo mode.');
    }
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    const profile: UserProfile = {
      id: cred.user.uid,
      email: cred.user.email || email,
      displayName: cred.user.displayName || email.split('@')[0],
      isDemo: false,
      theme: user?.theme || 'dark',
      soundEnabled: user?.soundEnabled ?? true,
      gracePeriodHours: user?.gracePeriodHours ?? 24,
      confettiEnabled: user?.confettiEnabled ?? true
    };
    setUser(profile);
    storageService.saveUserProfile(profile);
  };

  const signupWithEmail = async (email: string, pass: string, name: string) => {
    const { auth } = initFirebase();
    if (!auth) {
      throw new Error('Firebase is not configured yet. Configure Firebase in the Auth modal or continue in local/demo mode.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    const profile: UserProfile = {
      id: cred.user.uid,
      email: cred.user.email || email,
      displayName: name || email.split('@')[0],
      isDemo: false,
      theme: user?.theme || 'dark',
      soundEnabled: true,
      gracePeriodHours: 24,
      confettiEnabled: true
    };
    setUser(profile);
    storageService.saveUserProfile(profile);
  };

  const loginWithGoogle = async () => {
    const { auth } = initFirebase();
    if (!auth) {
      throw new Error('Firebase is not configured yet.');
    }
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const profile: UserProfile = {
      id: cred.user.uid,
      email: cred.user.email || '',
      displayName: cred.user.displayName || 'Google User',
      isDemo: false,
      theme: user?.theme || 'dark',
      soundEnabled: user?.soundEnabled ?? true,
      gracePeriodHours: user?.gracePeriodHours ?? 24,
      confettiEnabled: user?.confettiEnabled ?? true
    };
    setUser(profile);
    storageService.saveUserProfile(profile);
  };

  const logout = async () => {
    const { auth } = initFirebase();
    if (auth) {
      await signOut(auth);
    }
    setFirebaseUser(null);
    switchToDemo();
  };

  const switchToDemo = () => {
    const demoProfile = { ...DEFAULT_USER_PROFILE, isDemo: true };
    setUser(demoProfile);
    storageService.saveUserProfile(demoProfile);
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    storageService.saveUserProfile(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isFirebaseActive,
        isLoading,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        logout,
        switchToDemo,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
