import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, signInWithEmailAndPassword } from 'firebase/auth';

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

// Connect to Auth emulator
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

async function signIn() {
    try {
        const email = "mukuka@hytel.io";
        const password = "admin123";

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("Signed in successfully:", userCredential.user.email);
    } catch (error: any) {
        console.error("Error signing in:", error);
    }
}

signIn().then(() => process.exit(0)).catch(() => process.exit(1));