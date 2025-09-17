import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import cors from 'cors';

// Initialize CORS middleware
const corsHandler = cors({
    origin: true, // Allow any origin in development
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
});

export const syncAllUsers = functions.https.onRequest((req, res) => {
    // Enable CORS using the 'cors' middleware
    return corsHandler(req, res, async () => {
        try {
            // Only allow POST requests
            if (req.method !== 'POST') {
                res.status(405).json({ error: 'Method Not Allowed' });
                return;
            }

            // Get all users from Firebase Auth
            const listUsersResult = await admin.auth().listUsers();
            const users = listUsersResult.users;

            // For each user, create or update their document in Firestore
            const batch = admin.firestore().batch();
            const timestamp = admin.firestore.FieldValue.serverTimestamp();

            for (const user of users) {
                const userRef = admin.firestore().collection('users').doc(user.uid);

                batch.set(userRef, {
                    email: user.email,
                    createdAt: timestamp,
                    lastSignInTime: timestamp,
                    projectCount: 0
                }, { merge: true }); // Use merge to preserve existing data
            }

            // Commit the batch
            await batch.commit();

            res.status(200).json({
                message: 'Successfully synced users',
                count: users.length
            });
        } catch (error: any) {
            console.error('Error syncing users:', error);
            res.status(500).json({
                error: 'Failed to sync users',
                details: error?.message || 'Unknown error occurred'
            });
        }
    });
});