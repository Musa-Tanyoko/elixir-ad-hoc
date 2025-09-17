import { auth, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';

export async function setupAdminUser(email: string, password: string) {
    try {
        // Create the user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create admin user document in Firestore
        await setDoc(doc(db, 'admin_users', user.uid), {
            email: user.email,
            role: 'admin',
            permissions: ['*'],
            createdAt: new Date(),
            lastActive: new Date()
        });

        console.log('Admin user created successfully:', email);
        return user;
    } catch (error) {
        console.error('Error creating admin user:', error);
        throw error;
    }
}

