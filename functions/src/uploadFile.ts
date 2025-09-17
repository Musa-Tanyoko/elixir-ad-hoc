import * as functions from 'firebase-functions/v2';
import * as admin from 'firebase-admin';
import cors from 'cors';

const corsHandler = cors({
    origin: true,
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400 // 24 hours
});

// Initialize admin if not already initialized
if (!admin.apps.length) {
    admin.initializeApp();
}

export const uploadFile = functions.https.onRequest(async (req, res) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        res.set('Access-Control-Allow-Origin', '*');
        res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.set('Access-Control-Max-Age', '86400');
        res.status(204).send('');
        return;
    }

    return corsHandler(req, res, async () => {
        try {
            if (req.method !== 'POST') {
                res.status(405).send('Method Not Allowed');
                return;
            }

            // Check authentication
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                res.status(401).send('Unauthorized');
                return;
            }

            const idToken = authHeader.split('Bearer ')[1];
            try {
                const decodedToken = await admin.auth().verifyIdToken(idToken);
                if (!decodedToken) {
                    res.status(401).send('Invalid token');
                    return;
                }
            } catch (error) {
                console.error('Token verification error:', error);
                res.status(401).send('Invalid token');
                return;
            }

            // Get file data from request
            const { taskId, filename, contentType, data } = req.body;

            if (!taskId || !filename || !contentType || !data) {
                res.status(400).send('Missing required fields');
                return;
            }

            try {
                // Convert base64 to buffer
                const base64Data = data.split(',')[1] || data;
                const buffer = Buffer.from(base64Data, 'base64');

                // Get bucket reference
                const bucket = admin.storage().bucket('hytel-elixir.appspot.com');

                // Create file in bucket
                const filePath = `mockups/${taskId}/${filename}`;
                const file = bucket.file(filePath);

                // Upload file
                await file.save(buffer, {
                    metadata: {
                        contentType,
                        metadata: {
                            taskId,
                            originalName: filename
                        }
                    }
                });

                // Make file public
                await file.makePublic();

                // Get public URL
                const publicUrl = `https://storage.googleapis.com/hytel-elixir.appspot.com/${filePath}`;

                res.status(200).json({ url: publicUrl });
            } catch (error) {
                console.error('File upload error:', error);
                res.status(500).send(`File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
                return;
            }
        } catch (error) {
            console.error('Upload error:', error);
            res.status(500).send(error instanceof Error ? error.message : 'Unknown error');
        }
    });
});