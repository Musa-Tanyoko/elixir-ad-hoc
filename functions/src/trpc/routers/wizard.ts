import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, publicProcedure } from '../trpc';
import { wizardDataSchema } from '../../schemas';

export const wizardRouter = createTRPCRouter({
  /**
   * Saves wizard step data to allow users to resume progress
   */
  saveStep: publicProcedure
    .input(z.object({
      stepId: z.number().min(1).max(8),
      wizardData: wizardDataSchema,
      userId: z.string().optional() // Optional for anonymous saves
    }))
    .output(z.object({
      success: z.boolean(),
      stepId: z.number(),
      savedAt: z.date()
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication for saving wizard state
      const user = ctx.requireAuth();
      
      const { stepId, wizardData } = input;
      
      try {
        // Save wizard state to Firestore
        await ctx.db.collection('wizardStates').doc(user.uid).set({
          stepId,
          wizardData,
          userId: user.uid,
          savedAt: new Date(),
          updatedAt: new Date()
        }, { merge: true });

        return {
          success: true,
          stepId: stepId as number,
          savedAt: new Date()
        };
      } catch (error) {
        console.error('Error saving wizard step:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to save wizard step'
        });
      }
    }),

  /**
   * Retrieves saved wizard state for resuming progress
   */
  getState: publicProcedure
    .input(z.object({
      userId: z.string().optional()
    }))
    .output(z.object({
      stepId: z.number(),
      wizardData: wizardDataSchema,
      savedAt: z.date()
    }).nullable())
    .query(async ({ ctx, input }) => {
      // Require authentication for retrieving wizard state
      const user = ctx.requireAuth();
      
      try {
        const wizardStateDoc = await ctx.db.collection('wizardStates').doc(user.uid).get();
        
        if (!wizardStateDoc.exists) {
          return null;
        }

        const data = wizardStateDoc.data();
        return {
          stepId: data?.stepId || 1,
          wizardData: data?.wizardData,
          savedAt: data?.savedAt?.toDate() || new Date()
        };
      } catch (error) {
        console.error('Error retrieving wizard state:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve wizard state'
        });
      }
    }),

  /**
   * Clears saved wizard state
   */
  clearState: publicProcedure
    .input(z.object({
      userId: z.string().optional()
    }))
    .output(z.object({
      success: z.boolean()
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication for clearing wizard state
      const user = ctx.requireAuth();
      
      try {
        await ctx.db.collection('wizardStates').doc(user.uid).delete();
        
        return {
          success: true
        };
      } catch (error) {
        console.error('Error clearing wizard state:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to clear wizard state'
        });
      }
    })
});
