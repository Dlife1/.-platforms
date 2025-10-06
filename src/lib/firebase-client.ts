"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// Check if all necessary Firebase config values are present
const isFirebaseConfigValid = firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY';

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
    console.error("Firebase configuration is invalid. Please check your environment variables.", { apiKey: firebaseConfig.apiKey ? 'Exists' : 'Missing or placeholder' });
}

export { app, auth, db };
