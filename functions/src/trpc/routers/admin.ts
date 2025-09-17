import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { protectedProcedure, createTRPCRouter } from '../trpc';

// Input schema for makeAdmin procedure
const makeAdminInputSchema = z.object({
  targetUserId: z.string().min(1, 'Target user ID is required'),
});

// Admin router for administrative functions
export const adminRouter = createTRPCRouter({
  makeAdmin: protectedProcedure
    .input(makeAdminInputSchema)
    .mutation(async ({ ctx, input }) => {
      const { user, auth } = ctx;
      
      // Check if the caller is already an admin
      if (!user.customClaims?.admin) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only existing admins can grant admin privileges',
        });
      }

      try {
        // Set admin custom claim on the target user
        await auth.setCustomUserClaims(input.targetUserId, { admin: true });
        
        // Get the updated user to verify the claim was set
        const targetUser = await auth.getUser(input.targetUserId);
        
        // Log the admin action for audit purposes
        console.log(`Admin ${user.uid} granted admin privileges to user ${input.targetUserId}`);
        
        return {
          success: true,
          message: 'Admin privileges granted successfully',
          targetUserId: input.targetUserId,
          customClaims: targetUser.customClaims,
          grantedAt: new Date(),
        };
      } catch (error) {
        console.error('Error granting admin privileges:', error);
        
        // Handle specific Firebase Auth errors
        if (error instanceof Error) {
          if (error.message.includes('user-not-found')) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Target user not found',
            });
          }
          
          if (error.message.includes('invalid-uid')) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: 'Invalid user ID format',
            });
          }
        }
        
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to grant admin privileges',
        });
      }
    }),
});
