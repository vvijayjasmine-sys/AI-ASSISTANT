import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  updateProfile as updateFirebaseProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';
import { firestoreService, FirestoreUserProfile } from '../services/firestoreService';

export interface UserProfile {
  id: number | string;
  uid: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  plan: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (usernameOrEmail: string, password: string) => Promise<UserProfile>;
  register: (payload: { name: string; username?: string; email?: string; password: string; avatar?: string }) => Promise<UserProfile>;
  loginWithGoogle: () => Promise<UserProfile>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Normalize email helper
  const normalizeEmail = (input: string): string => {
    const trimmed = input.trim();
    if (trimmed.includes('@')) {
      return trimmed.toLowerCase();
    }
    const cleanUsername = trimmed.toLowerCase().replace(/[^a-z0-9._-]/g, '');
    return `${cleanUsername || 'user'}@chatvj.ai`;
  };

  useEffect(() => {
    // 1. Check if user just completed Google Redirect sign-in
    if (typeof window !== 'undefined') {
      getRedirectResult(auth)
        .then(async (result) => {
          if (result && result.user) {
            const fbUser = result.user;
            localStorage.setItem('perassist_firebase_uid', fbUser.uid);
            await firestoreService.syncUserProfile({
              uid: fbUser.uid,
              name: fbUser.displayName || 'Google User',
              email: fbUser.email || '',
              avatar: fbUser.photoURL || '/chatvj-avatar.png',
              bio: 'Signed in via Google Account',
              plan: 'Pro Plan'
            });
          }
        })
        .catch((err) => {
          console.warn('Redirect auth result notice:', err);
        });
    }

    // 2. Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      try {
        if (fbUser) {
          if (typeof window !== 'undefined') {
            localStorage.setItem('perassist_firebase_uid', fbUser.uid);
          }

          let profile = await firestoreService.getUserProfile(fbUser.uid);
          if (!profile) {
            profile = await firestoreService.syncUserProfile({
              uid: fbUser.uid,
              name: fbUser.displayName || 'ChatVJ Member',
              email: fbUser.email || 'member@chatvj.ai',
              avatar: fbUser.photoURL || '/chatvj-avatar.png',
              bio: 'Productivity Architect & Autonomous AI User',
              plan: 'Pro Plan'
            });
          }

          const mappedUser: UserProfile = {
            id: profile.uid,
            uid: profile.uid,
            name: profile.name || fbUser.displayName || 'ChatVJ Member',
            email: profile.email || fbUser.email || '',
            avatar: profile.avatar || fbUser.photoURL || '/chatvj-avatar.png',
            bio: profile.bio || 'AI SaaS Architect & Productivity Enthusiast',
            plan: profile.plan || 'Pro Plan'
          };
          setUser(mappedUser);
        } else {
          // Check local stored session fallback
          const localUid = typeof window !== 'undefined' ? localStorage.getItem('perassist_firebase_uid') : null;
          if (localUid && localUid.startsWith('user_')) {
            const cachedProfile = await firestoreService.getUserProfile(localUid);
            if (cachedProfile) {
              setUser({
                id: cachedProfile.uid,
                uid: cachedProfile.uid,
                name: cachedProfile.name,
                email: cachedProfile.email,
                avatar: cachedProfile.avatar,
                bio: cachedProfile.bio,
                plan: cachedProfile.plan
              });
            } else {
              setUser(null);
            }
          } else {
            setUser(null);
          }
        }
      } catch (err) {
        console.error('Error syncing auth state with Firebase:', err);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (usernameOrEmail: string, password: string): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const email = normalizeEmail(usernameOrEmail);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;

      if (typeof window !== 'undefined') {
        localStorage.setItem('perassist_firebase_uid', fbUser.uid);
      }

      let profile = await firestoreService.getUserProfile(fbUser.uid);
      if (!profile) {
        profile = await firestoreService.syncUserProfile({
          uid: fbUser.uid,
          name: fbUser.displayName || usernameOrEmail.split('@')[0],
          email: fbUser.email || email,
          avatar: fbUser.photoURL || '/chatvj-avatar.png',
          bio: 'AI SaaS Architect & Productivity Enthusiast',
          plan: 'Pro Plan'
        });
      }

      const mappedUser: UserProfile = {
        id: profile.uid,
        uid: profile.uid,
        name: profile.name,
        email: profile.email,
        avatar: profile.avatar || '/chatvj-avatar.png',
        bio: profile.bio || '',
        plan: profile.plan || 'Pro Plan'
      };

      setUser(mappedUser);
      return mappedUser;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    payload: { name: string; username?: string; email?: string; password: string; avatar?: string }
  ): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const email = payload.email
        ? payload.email.trim().toLowerCase()
        : normalizeEmail(payload.username || payload.name);

      const userCredential = await createUserWithEmailAndPassword(auth, email, payload.password);
      const fbUser = userCredential.user;

      const userAvatar = payload.avatar || '/chatvj-avatar.png';

      // Update Firebase Auth profile
      await updateFirebaseProfile(fbUser, {
        displayName: payload.name,
        photoURL: userAvatar
      });

      if (typeof window !== 'undefined') {
        localStorage.setItem('perassist_firebase_uid', fbUser.uid);
      }

      // Sync user profile to Firestore
      const profile = await firestoreService.syncUserProfile({
        uid: fbUser.uid,
        name: payload.name,
        email: email,
        avatar: userAvatar,
        bio: 'Productivity Architect & AI Pioneer',
        plan: 'Pro Plan'
      });

      const mappedUser: UserProfile = {
        id: profile.uid,
        uid: profile.uid,
        name: profile.name,
        email: profile.email,
        avatar: profile.avatar,
        bio: profile.bio,
        plan: profile.plan
      };

      setUser(mappedUser);
      return mappedUser;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      let fbUser: FirebaseUser | null = null;

      try {
        const result = await signInWithPopup(auth, googleProvider);
        fbUser = result.user;
      } catch (popupErr: any) {
        console.warn('Popup auth notice:', popupErr?.code);
        // If popup is blocked by browser, fallback to redirect
        if (popupErr?.code === 'auth/popup-blocked') {
          await signInWithRedirect(auth, googleProvider);
          return {} as UserProfile;
        }
        throw popupErr;
      }

      if (!fbUser) {
        throw new Error('Google Sign-In was cancelled.');
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('perassist_firebase_uid', fbUser.uid);
      }

      const profile = await firestoreService.syncUserProfile({
        uid: fbUser.uid,
        name: fbUser.displayName || 'Google User',
        email: fbUser.email || '',
        avatar: fbUser.photoURL || '/chatvj-avatar.png',
        bio: 'Signed in via Google Account',
        plan: 'Pro Plan'
      });

      const mappedUser: UserProfile = {
        id: profile.uid,
        uid: profile.uid,
        name: profile.name,
        email: profile.email,
        avatar: profile.avatar || fbUser.photoURL || '/chatvj-avatar.png',
        bio: profile.bio,
        plan: profile.plan
      };

      setUser(mappedUser);
      return mappedUser;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    try {
      if (auth.currentUser) {
        await updateFirebaseProfile(auth.currentUser, {
          displayName: data.name || auth.currentUser.displayName,
          photoURL: data.avatar || auth.currentUser.photoURL
        });
      }

      const updated = await firestoreService.syncUserProfile({
        uid: user.uid,
        ...data
      });

      setUser({
        ...user,
        ...data,
        name: updated.name,
        avatar: updated.avatar,
        bio: updated.bio,
        plan: updated.plan
      });
    } catch (e) {
      console.warn('Profile update error:', e);
      setUser(prev => (prev ? { ...prev, ...data } : null));
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Firebase signOut error:', e);
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('perassist_firebase_uid');
      localStorage.removeItem('perassist_token');
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        loginWithGoogle,
        updateProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
