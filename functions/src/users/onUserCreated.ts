import * as functions from 'firebase-functions/v1';
import * as admin from 'firebase-admin';

export const onUserCreated = functions.auth.user().onCreate(async (user: admin.auth.UserRecord) => {
    try {
        const db = admin.firestore();
        const userRef = db.doc(`users/${user.uid}`);

        // Check if user is admin based on email
        const isAdmin = user.email === 'mukuka@hytel.io' ||
            (user.email && user.email.endsWith('@hytel.io'));

        // Set custom claims
        await admin.auth().setCustomUserClaims(user.uid, { admin: isAdmin });

        // Create user document
        await userRef.set({
            email: user.email,
            name: user.displayName || user.email?.split('@')[0] || 'Unknown User',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastSignInTime: admin.firestore.FieldValue.serverTimestamp(),
            projectCount: 0,
            isAdmin: isAdmin
        });

        console.log(`Created user document for ${user.email}`);
    } catch (error) {
        console.error('Error in onUserCreated:', error);
        throw error;
    }
});