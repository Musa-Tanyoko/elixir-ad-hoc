import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signOut } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyAIqSUqZP3yj1FeZMAmYSCqObhc3X2sNU0",
    authDomain: "hytel-elixir.firebaseapp.com",
    projectId: "hytel-elixir",
    storageBucket: "hytel-elixir.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
connectAuthEmulator(auth, "http://localhost:9099");

async function createAdminUser() {
    try {
        const email = "mukuka@hytel.io";
        const password = "admin123";

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        console.log("Admin user created successfully:", userCredential.user.email);

        // Sign out after creating the user
        await signOut(auth);
        console.log("Signed out successfully");

    } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
            console.log("Admin user already exists");
        } else {
            console.error("Error creating admin user:", error);
        }
    }
}

createAdminUser().then(() => process.exit(0)).catch(() => process.exit(1));