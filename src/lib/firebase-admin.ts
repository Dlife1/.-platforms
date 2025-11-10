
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

    // On Google Cloud (Cloud Run, Cloud Functions), the SDK automatically
    // detects the credentials from the environment. A simple initializeApp()
    // is all that is needed.
    if (admin.apps.length === 0) {
        admin.initializeApp();
    }
    
    dbInstance = admin.firestore();
    return dbInstance;
}
