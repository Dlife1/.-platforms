"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// This is a public configuration and is safe to be exposed on the client.
// Security is enforced by Firebase Security Rules.
const firebaseConfig = {
    apiKey: "AIzaSyC0qR8Jz4oqSt2a1G4S1sL1E8T7b6t4H2Y",
    authDomain: "linkz-ai-music-platform.firebaseapp.com",
    projectId: "linkz-ai-music-platform",
    storageBucket: "linkz-ai-music-platform.appspot.com",
    messagingSenderId: "1010101010101",
    appId: "1:1010101010101:web:a1b2c3d4e5f6a7b8c9d0e1",
    measurementId: "G-A1B2C3D4E5"
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

try {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
} catch (error: any) {
    console.error("Firebase initialization failed:", error);
    // In case of error, we provide non-functional stubs to prevent crashes.
    // The login page will show an error.
    app = null as any; 
    auth = null as any;
    db = null as any;
}


export { app, auth, db };
