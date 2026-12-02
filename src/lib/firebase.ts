import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase config is loaded from environment variables injected by Vite at build time.
// Set these in your .env.local file. See .env.example for the full list.
const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
};

const firestoreDbId = import.meta.env.VITE_FIREBASE_FIRESTORE_DB_ID || "(default)";

// Only initialize Firebase when API key is provided
let db: ReturnType<typeof getFirestore> | null = null;

try {
  if (firebaseConfig.apiKey) {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app, firestoreDbId);
  }
} catch (err) {
  console.warn("Firebase initialization skipped (no config provided):", err);
}

export { db };
