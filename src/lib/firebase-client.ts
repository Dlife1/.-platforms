"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyC0qR8Jz4oqSt2a1G4S1sL1E8T7b6t4H2Y",
    authDomain: "linkz-ai-music-platform.firebaseapp.com",
    projectId: "linkz-ai-music-platform",
    storageBucket: "linkz-ai-music-platform.appspot.com",
    messagingSenderId: "1010101010101",
    appId: "1:1010101010101:web:a1b2c3d4e5f6a7b8c9d0e1",
    measurementId: "G-A1B2C3D4E5"
};

const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export { app, auth, db };
