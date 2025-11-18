
"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from "firebase/app-check";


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
    return Object.values(config).every(value => value && typeof value === 'string' && value.trim() !== '' && !value.includes('your-key-here'));
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let appCheck: AppCheck | null = null;

if (isFirebaseConfigValid(firebaseConfig)) {
    try {
        app = getApps().length ? getApp() : initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);

        if (typeof window !== 'undefined') {
            const reCaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
            if (reCaptchaSiteKey) {
                 appCheck = initializeAppCheck(app, {
                    provider: new ReCaptchaV3Provider(reCaptchaSiteKey),
                    isTokenAutoRefreshEnabled: true
                });
            } else {
                console.warn("Firebase App Check is not initialized. NEXT_PUBLIC_RECAPTCHA_SITE_KEY is missing.");
            }
        }

    } catch (error: any) {
        console.error("Firebase initialization failed:", error);
    }
} else {
    console.error(`
      --------------------------------------------------
      [LinkZ Platform] FIREBASE CONFIGURATION ERROR
      --------------------------------------------------
      Your Firebase environment variables are missing, invalid, or still contain placeholders.
      This is the cause of the 'auth/api-key-not-valid' error.

      ACTION REQUIRED:
      1. Ensure your .env file is correctly filled out with your live credentials.
      2. IMPORTANT: You must restart the Next.js development server to apply these changes.

      Missing or invalid variables have been detected.
      --------------------------------------------------
    `);
}


export { app, auth, db, appCheck };
