import { collection, doc, setDoc, getDoc } from 'firebase/firestore';
// @ts-nocheck
import { db, auth } from '../lib/firebase';

export const syncUsers = async () => {
    try {
        // Get all users from Firebase Auth
        // @ts-ignore
        const users = await auth.getUsers();

        // For each user, create or update their document in Firestore
        for (const user of users) {
            const userRef = doc(db, 'users', user.uid);
            const userDoc = await getDoc(userRef);

            if (!userDoc.exists()) {
                // Create new user document
                await setDoc(userRef, {
                    email: user.email,
                    createdAt: user.metadata.creationTime,
                    lastSignInTime: user.metadata.lastSignInTime,
                    projectCount: 0
                });
                console.log(`Created document for user: ${user.email}`);
            }
        }

        console.log('User sync completed successfully');
    } catch (error) {
        console.error('Error syncing users:', error);
    }
};
