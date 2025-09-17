import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import {
    getFirestore,
    enableIndexedDbPersistence,
    CACHE_SIZE_UNLIMITED,
    connectFirestoreEmulator
} from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { getAnalytics } from 'firebase/analytics';

// Use emulator configuration for local development
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-key",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "localhost:9099",
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://demo-project-default-rtdb.firebaseio.com/",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo-project",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "demo-project.appspot.com",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef123456",
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-XXXXXXXXXX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);
export const analytics = getAnalytics(app);

// Connect to emulators in development
if (import.meta.env.DEV) {
    try {
        // Connect to Auth emulator
        if (!auth.emulatorConfig) {
            connectAuthEmulator(auth, "http://localhost:9099");
        }
        
        // Connect to Firestore emulator
        connectFirestoreEmulator(db, 'localhost', 8080);
        
        // Connect to Storage emulator
        connectStorageEmulator(storage, 'localhost', 9199);
        
        // Connect to Functions emulator
        connectFunctionsEmulator(functions, 'localhost', 5001);
        
        console.log('Connected to Firebase emulators');
    } catch (error) {
        console.warn('Failed to connect to Firebase emulators:', error);
    }
}

// Enable offline persistence
enableIndexedDbPersistence(db, {
    forceOwnership: true
}).catch((err) => {
    if (err.code === 'failed-precondition') {
        console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
    } else if (err.code === 'unimplemented') {
        console.warn('The current browser does not support persistence.');
    }
});

// Log initialization
console.log('Firebase initialized with project:', {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain
});