import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'nexus-ai-4842b',
};

let app = null;
let auth = null;
let googleProvider = null;

try {
  if (firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('your_')) {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    console.log('[Firebase Client] Initialized successfully');
  }
} catch (error) {
  console.warn('[Firebase Client Warning] Running in demo mode without live Firebase:', error.message);
}

export { auth, googleProvider };
