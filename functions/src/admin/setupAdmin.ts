import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// This function will initialize the admin document if it doesn't exist
export const setupInitialAdmin = functions.https.onRequest(async (req, res) => {
    try {
        const db = admin.firestore();
        const adminsRef = db.doc('users/admins');

        // Check if admins document exists
        const doc = await adminsRef.get();

        if (!doc.exists) {
            // Create initial admins document with your email
            await adminsRef.set({
                adminUids: [], // Will be populated when users sign up
                adminEmails: ['mukuka@hytel.io', '*.hytel.io'], // Allowed admin email patterns
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

            res.json({ success: true, message: 'Initial admin document created' });
        } else {
            res.json({ success: true, message: 'Admin document already exists' });
        }
    } catch (error: unknown) {
        console.error('Error setting up admin document:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});