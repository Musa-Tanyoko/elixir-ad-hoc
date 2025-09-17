import * as admin from 'firebase-admin';
import { inferAsyncReturnType } from '@trpc/server';

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID || 'hytel-elixir'
  });
}

export const db = admin.firestore();
// Ensure Admin SDK has full access (bypasses security rules)
db.settings({ ignoreUndefinedProperties: true });
export const auth = admin.auth();

export interface CreateContextOptions {
  req: any;
}

/**
 * Creates the tRPC context with Firebase services and user authentication
 */
export const createContext = async ({ req }: CreateContextOptions) => {
  // Extract Authorization header
  const authHeader = req.headers.authorization;
  let user: admin.auth.DecodedIdToken | null = null;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      user = await auth.verifyIdToken(token);
    } catch (error) {
      console.error('Token verification failed:', error);
      // Don't throw here - let individual procedures handle auth requirements
    }
  }

  return {
    db,
    auth,
    user,
    // Helper to ensure user is authenticated
    requireAuth: () => {
      if (!user) {
        throw new Error('UNAUTHORIZED');
      }
      return user;
    }
  };
};

export type Context = inferAsyncReturnType<typeof createContext>;
