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

// Use demo project for emulators, real project for production
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const firebaseConfig = {
    apiKey: isLocalhost ? 'demo-key' : import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: isLocalhost ? 'demo-hytel-elixir.firebaseapp.com' : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: isLocalhost ? 'https://demo-hytel-elixir-default-rtdb.firebaseio.com' : import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: isLocalhost ? 'demo-hytel-elixir' : import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: isLocalhost ? 'demo-hytel-elixir.appspot.com' : import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: isLocalhost ? '123456789' : import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: isLocalhost ? '1:123456789:web:demo' : import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: isLocalhost ? 'G-DEMO' : import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);
export const analytics = getAnalytics(app);

// Connect to emulators when running locally
if (isLocalhost) {
    console.log("Testing locally. Connecting to Firebase emulators...");
    
    // Connect to Auth emulator
    try {
        connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
        console.log("Connected to Auth emulator on port 9099");
    } catch (error) {
        console.warn("Auth emulator already connected or failed to connect:", error);
    }
    
    // Connect to Firestore emulator
    try {
        connectFirestoreEmulator(db, 'localhost', 8080);
        console.log("Connected to Firestore emulator on port 8080");
    } catch (error) {
        console.warn("Firestore emulator already connected or failed to connect:", error);
    }
    
    // Connect to Storage emulator
    try {
        connectStorageEmulator(storage, 'localhost', 9199);
        console.log("Connected to Storage emulator on port 9199");
    } catch (error) {
        console.warn("Storage emulator already connected or failed to connect:", error);
    }
    
    // Connect to Functions emulator
    try {
        connectFunctionsEmulator(functions, 'localhost', 5001);
        console.log("Connected to Functions emulator on port 5001");
    } catch (error) {
        console.warn("Functions emulator already connected or failed to connect:", error);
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