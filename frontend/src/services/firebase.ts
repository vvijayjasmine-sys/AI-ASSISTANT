import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyCt_raRGJX6rbR06fPcFQf9L4m7IsOsLes",
  authDomain: "result-e5462.firebaseapp.com",
  projectId: "result-e5462",
  storageBucket: "result-e5462.firebasestorage.app",
  messagingSenderId: "606973269792",
  appId: "1:606973269792:web:8ccd0b64aa430020baa945",
  measurementId: "G-C47QP2NNDE"
};

// Initialize Firebase (singleton pattern safe for Next.js SSR / Fast Refresh)
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Analytics client-side only
let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Analytics optional fallback
  });
}

export { analytics };
