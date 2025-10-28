import * as admin from 'firebase-admin';

let dbInstance: admin.firestore.Firestore | null = null;

/**
 * Initializes and returns a singleton instance of the Firestore database.
 * This pattern ensures that initializeApp() is only called once.
 * @returns {Promise<admin.firestore.Firestore>} A promise that resolves to the Firestore instance.
 */
export function getFirebaseAdminDb(): admin.firestore.Firestore {
    if (dbInstance) {
        return dbInstance;
    }

    if (admin.apps.length === 0) {
        try {
            // In a serverless environment (like Cloud Run where Genkit flows execute),
            // Google Application Default Credentials are used automatically.
            admin.initializeApp();
        } catch (error) {
            console.error("Firebase admin initialization error", error);
            // Re-throw or handle as appropriate for your error strategy
            throw new Error("Failed to initialize Firebase Admin SDK");
        }
    }
    
    dbInstance = admin.firestore();
    return dbInstance;
}

// For convenience, you can also export a ready-to-use db object.
// The function will ensure it's initialized on the first call.
export const db = getFirebaseAdminDb();
