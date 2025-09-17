import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';
import { getAuth } from 'firebase/auth';

// Use any type to avoid complex router type issues
// @ts-ignore
export const trpc = createTRPCReact<any>();

/**
 * Get the API base URL based on environment
 */
const getApiUrl = () => {
  // Check if we have a specific API URL set
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Use the deployed Cloud Functions URL
  return 'https://us-central1-hytel-elixir.cloudfunctions.net/api/api/trpc';
};

/**
 * Create tRPC client configuration
 */
// @ts-ignore
export const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: getApiUrl(),
      headers: async () => {
        const headers: Record<string, string> = {};
        
        // Add Firebase Auth token if available
        if (typeof window !== 'undefined') {
          try {
            const auth = getAuth();
            const user = auth.currentUser;
            if (user) {
              const token = await user.getIdToken(true); // Force refresh token
              headers.authorization = `Bearer ${token}`;
              console.log('Adding auth token to request:', token.substring(0, 20) + '...');
            } else {
              console.log('No authenticated user found');
            }
          } catch (error) {
            console.error('Failed to get Firebase Auth token:', error);
          }
        }
        
        return headers;
      },
    }),
  ],
});
