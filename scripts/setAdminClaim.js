const admin = require('firebase-admin');
const serviceAccount = require('../service-account-key.json');

// Initialize Firebase Admin
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

// Set admin claim for specific user
async function setAdminClaim() {
    try {
        const uid = 'TICjjOJm8tV2epqkNwyMPiIBZrz1'; // mukuka@hytel.io
        await admin.auth().setCustomUserClaims(uid, { admin: true });
        console.log('Successfully set admin claim for user:', uid);

        // Verify the claim was set
        const user = await admin.auth().getUser(uid);
        console.log('User custom claims:', user.customClaims);

        process.exit(0);
    } catch (error) {
        console.error('Error setting admin claim:', error);
        process.exit(1);
    }
}

setAdminClaim();
