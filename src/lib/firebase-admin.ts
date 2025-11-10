
import * as admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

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

    if (getApps().length === 0) {
        if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
            try {
                const serviceAccount = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount)
                });
                console.log("Firebase Admin SDK successfully initialized with explicit credentials.");
            } catch (e) {
                 console.error("Failed to parse service account credentials, falling back to default init.", e);
                 admin.initializeApp();
            }
        } else {
             // On Google Cloud (Cloud Run, Cloud Functions), the SDK automatically
            // detects the credentials from the environment. A simple initializeApp()
            // is all that is needed.
            console.log("No explicit credentials found, attempting default initialization.");
            admin.initializeApp();
        }
    }
    
    dbInstance = admin.firestore();
    return dbInstance;
}
