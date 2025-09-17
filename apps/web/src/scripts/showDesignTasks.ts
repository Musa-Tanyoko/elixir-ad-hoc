import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyAIqSUqZP3yj1FeZMAmYSCqObhc3X2sNU0",
    authDomain: "hytel-elixir.firebaseapp.com",
    databaseURL: "https://hytel-elixir-default-rtdb.firebaseio.com",
    projectId: "hytel-elixir",
    storageBucket: "hytel-elixir.appspot.com",
    messagingSenderId: "972315209153",
    appId: "1:972315209153:web:c2cc9640b624247d6a9340"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function showDesignTasks() {
    try {
        // Sign in as admin
        await signInWithEmailAndPassword(auth, 'mukuka@hytel.io', 'P@ssword123');
        console.log('Signed in successfully');

        // Get all design tasks
        const designTasksRef = collection(db, 'design_tasks');
        const snapshot = await getDocs(designTasksRef);

        console.log('Found', snapshot.size, 'design tasks:');
        snapshot.forEach(doc => {
            console.log('Document ID:', doc.id);
            console.log('Data:', doc.data());
            console.log('---');
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

showDesignTasks();
