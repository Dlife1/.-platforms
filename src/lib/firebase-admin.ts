
import * as admin from 'firebase-admin';

let dbInstance: admin.firestore.Firestore | null = null;

/**
 * Initializes and returns a singleton instance of the Firestore database.
 * This pattern ensures that initializeApp() is only called once per server instance.
 * @returns {admin.firestore.Firestore} The initialized Firestore instance.
 */
export function getFirebaseAdminDb(): admin.firestore.Firestore {
    if (dbInstance) {
        return dbInstance;
    }

    if (admin.apps.length === 0) {
        try {
            // In a serverless environment (like Cloud Run where Genkit flows execute),
            // using applicationDefault() allows the SDK to automatically find the credentials.
            admin.initializeApp({
                credential: admin.credential.applicationDefault(),
            });
        } catch (error) {
            console.error("Firebase admin initialization error", error);
            // Re-throw or handle as appropriate for your error strategy
            throw new Error("Failed to initialize Firebase Admin SDK");
        }
    }
    
    dbInstance = admin.firestore();
    return dbInstance;
}
