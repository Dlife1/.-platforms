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
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Function to check if all necessary firebase config values are present
const isFirebaseConfigValid = (config: Record<string, any>): boolean => {
    return Object.values(config).every(value => value && typeof value === 'string' && value.trim() !== '');
}

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (isFirebaseConfigValid(firebaseConfig)) {
    try {
        app = getApps().length ? getApp() : initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
    } catch (error: any) {
        console.error("Firebase initialization failed:", error);
        // Set to nulls if initialization fails to prevent usage
        //@ts-ignore
        app = null;
        //@ts-ignore
        auth = null;
        //@ts-ignore
        db = null;
    }
} else {
    console.error("Firebase configuration is invalid. Please check your environment variables.");
    //@ts-ignore
    app = null;
    //@ts-ignore
    auth = null;
    //@ts-ignore
    db = null;
}


export { app, auth, db };
