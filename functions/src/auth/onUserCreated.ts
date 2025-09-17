import * as functions from 'firebase-functions/v1';
import * as admin from 'firebase-admin';

interface AdminDoc {
    adminUids: string[];
    adminEmails: string[];
    createdAt: admin.firestore.Timestamp;
    updatedAt: admin.firestore.Timestamp;
}

export const onUserCreated = functions.auth.user().onCreate(async (user: admin.auth.UserRecord) => {
    try {
        const db = admin.firestore();
        const adminsRef = db.doc('users/admins');
        const adminsDoc = await adminsRef.get();

        if (!adminsDoc.exists) {
            console.log('Admins document does not exist. Creating...');
            await adminsRef.set({
                adminUids: [],
                adminEmails: ['mukuka@hytel.io', '*.hytel.io'],
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
        }

        // Check if user's email matches admin patterns
        const adminData = adminsDoc.data() as AdminDoc | undefined;
        const adminEmails = adminData?.adminEmails || [];
        const isAdmin = adminEmails.some((pattern: string) => {
            if (pattern.startsWith('*.')) {
                const domain = pattern.slice(1); // Remove *
                return user.email?.endsWith(domain);
            }
            return user.email === pattern;
        });

        if (isAdmin) {
            // Add user to admin UIDs
            await adminsRef.update({
                adminUids: admin.firestore.FieldValue.arrayUnion(user.uid),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

            // Set admin custom claim
            await admin.auth().setCustomUserClaims(user.uid, { admin: true });
        }

        // Create user document
        const userRef = db.doc(`users/${user.uid}`);
        await userRef.set({
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0],
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastSignInTime: admin.firestore.FieldValue.serverTimestamp(),
            isAdmin: isAdmin
        }, { merge: true });

    } catch (error) {
        console.error('Error in onUserCreated:', error);
    }
});