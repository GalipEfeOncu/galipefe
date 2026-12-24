import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, browserSessionPersistence, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore/lite';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if credentials are set
const isFirebaseConfigured = Boolean(
    firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId
);

let app;
let auth;
let db;

if (isFirebaseConfigured) {
    try {
        app = initializeApp(firebaseConfig);
        // Same as getAuth(), minus popup sign-in: that loads a Google script the CSP blocks.
        auth = initializeAuth(app, {
            persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
        });
        db = getFirestore(app);
    } catch (error) {
        console.error('Failed to initialize Firebase:', error);
    }
} else {
    if (import.meta.env.DEV) {
        console.warn('Firebase credentials not configured. Please add VITE_FIREBASE_* variables to your .env file.');
    }
}

export { app, auth, db, isFirebaseConfigured };
