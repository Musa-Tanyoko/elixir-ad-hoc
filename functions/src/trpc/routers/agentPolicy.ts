import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, publicProcedure } from '../trpc';

export const agentPolicyRouter = createTRPCRouter({
  /**
   * Updates agent policy with generated Rego code
   * This implements the epic requirement for agentPolicy.update tRPC endpoint
   */
  update: publicProcedure
    .input(z.object({
      projectId: z.string(),
      agentName: z.string(),
      policyName: z.string(),
      regoCode: z.string(),
      metadata: z.object({
        dataAccess: z.array(z.string()),
        externalServices: z.array(z.string()),
        rateLimit: z.string(),
        selectedAIFeatures: z.string()
      }).optional()
    }))
    .output(z.object({
      success: z.boolean(),
      policyId: z.string(),
      updatedAt: z.date()
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();
      
      const { projectId, agentName, policyName, regoCode, metadata } = input;
      
      try {
        // Validate that the user has access to the project
        const projectDoc = await ctx.db.collection('projects').doc(projectId).get();
        if (!projectDoc.exists) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Project not found'
          });
        }
        
        const projectData = projectDoc.data();
        if (projectData?.ownerUid !== user.uid) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to project'
          });
        }
        
        // Generate a unique policy ID
        const policyId = `policy_${projectId}_${agentName}_${Date.now()}`;
        const now = new Date();
        
        // Save the policy to Firestore
        await ctx.db.collection('agentPolicies').doc(policyId).set({
          projectId,
          agentName,
          policyName,
          regoCode,
          metadata,
          createdBy: user.uid,
          createdAt: now,
          updatedAt: now,
          version: 1,
          isActive: true
        });
        
        // Create audit log entry
        await ctx.db.collection('auditLogs').add({
          userId: user.uid,
          action: 'agent_policy_updated',
          resourceType: 'agent_policy',
          resourceId: policyId,
          projectId,
          details: {
            agentName,
            policyName,
            changes: {
              regoCode: regoCode.substring(0, 100) + '...', // Truncate for audit log
              metadata
            }
          },
          timestamp: now
        });
        
        return {
          success: true,
          policyId,
          updatedAt: now
        };
      } catch (error) {
        console.error('Error updating agent policy:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update agent policy'
        });
      }
    }),

  /**
   * Retrieves agent policies for a project
   */
  getByProject: publicProcedure
    .input(z.object({
      projectId: z.string()
    }))
    .output(z.array(z.object({
      policyId: z.string(),
      agentName: z.string(),
      policyName: z.string(),
      regoCode: z.string(),
      metadata: z.any(),
      createdAt: z.date(),
      updatedAt: z.date(),
      version: z.number(),
      isActive: z.boolean()
    })))
    .query(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();
      
      const { projectId } = input;
      
      try {
        // Validate project access
        const projectDoc = await ctx.db.collection('projects').doc(projectId).get();
        if (!projectDoc.exists) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Project not found'
          });
        }
        
        const projectData = projectDoc.data();
        if (projectData?.ownerUid !== user.uid) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to project'
          });
        }
        
        // Get policies for the project
        const policiesSnapshot = await ctx.db
          .collection('agentPolicies')
          .where('projectId', '==', projectId)
          .where('isActive', '==', true)
          .orderBy('updatedAt', 'desc')
          .get();
        
        return policiesSnapshot.docs.map((doc: any) => {
          const data = doc.data();
          return {
            policyId: doc.id,
            agentName: data.agentName,
            policyName: data.policyName,
            regoCode: data.regoCode,
            metadata: data.metadata,
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
            version: data.version,
            isActive: data.isActive
          };
        });
      } catch (error) {
        console.error('Error retrieving agent policies:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve agent policies'
        });
      }
    }),

  /**
   * Deactivates an agent policy
   */
  deactivate: publicProcedure
    .input(z.object({
      policyId: z.string()
    }))
    .output(z.object({
      success: z.boolean()
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();
      
      const { policyId } = input;
      
      try {
        // Get the policy to validate access
        const policyDoc = await ctx.db.collection('agentPolicies').doc(policyId).get();
        if (!policyDoc.exists) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Policy not found'
          });
        }
        
        const policyData = policyDoc.data();
        if (!policyData) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Policy data not found'
          });
        }
        
        // Validate project access
        const projectDoc = await ctx.db.collection('projects').doc(policyData.projectId).get();
        if (!projectDoc.exists) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Project not found'
          });
        }
        
        const projectData = projectDoc.data();
        if (projectData?.ownerUid !== user.uid) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to project'
          });
        }
        
        // Deactivate the policy
        await ctx.db.collection('agentPolicies').doc(policyId).update({
          isActive: false,
          updatedAt: new Date()
        });
        
        return {
          success: true
        };
      } catch (error) {
        console.error('Error deactivating agent policy:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to deactivate agent policy'
        });
      }
    })
});
