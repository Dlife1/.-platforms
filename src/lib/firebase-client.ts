"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if all necessary Firebase config values are present
const isFirebaseConfigValid = 
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith('AIza') && // Check against the placeholder start
    firebaseConfig.authDomain &&
    firebaseConfig.projectId;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

// Only initialize if the config is valid
if (isFirebaseConfigValid) {
    try {
        app = getApps().length ? getApp() : initializeApp(firebaseConfig);
        if (app) {
            auth = getAuth(app);
            db = getFirestore(app);
        }
    } catch (e) {
        console.error("Firebase initialization failed:", e);
    }
} else {
    // This will help in debugging if the config is still not valid
    console.error("Firebase configuration is invalid. Please check your environment variables.", firebaseConfig);
}

export { app, auth, db };
