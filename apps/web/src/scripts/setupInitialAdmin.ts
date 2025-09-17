import { auth, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';

async function setupInitialAdmin() {
    try {
        // Sign in with existing account
        const { user } = await signInWithEmailAndPassword(auth, 'mukuka@hytel.io', 'your-password');

        // Set up admin privileges
        await setDoc(doc(db, 'admin_users', user.uid), {
            email: user.email,
            role: 'admin',
            permissions: ['*'],
            createdAt: new Date(),
            lastActive: new Date()
        });

        console.log('Admin privileges granted to:', user.email);
    } catch (error) {
        console.error('Error setting up admin:', error);
    }
}

// Run the setup
setupInitialAdmin();

