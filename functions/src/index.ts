import { onRequest } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';

// Create a simple test function first
export const api = onRequest(
  { cors: true, invoker: 'public' }, 
  async (req, res) => {
    // Set CORS headers
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    // Simple test response
    res.status(200).json({
      message: 'Hello from Firebase Functions!',
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path
    });
  }
);

// Initialize Firebase Admin
let app;
try {
  app = admin.app();
} catch {
  app = admin.initializeApp({
    projectId: 'hytel-elixir'
  });
}

// Export admin and additional functions
export { admin, app };
// Temporarily comment out these exports
// export { syncAllUsers, uploadFile };
