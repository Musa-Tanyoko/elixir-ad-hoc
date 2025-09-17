"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.agentPolicyRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../trpc");
exports.agentPolicyRouter = (0, trpc_1.createTRPCRouter)({
    /**
     * Updates agent policy with generated Rego code
     * This implements the epic requirement for agentPolicy.update tRPC endpoint
     */
    update: trpc_1.publicProcedure
        .input(zod_1.z.object({
        projectId: zod_1.z.string(),
        agentName: zod_1.z.string(),
        policyName: zod_1.z.string(),
        regoCode: zod_1.z.string(),
        metadata: zod_1.z.object({
            dataAccess: zod_1.z.array(zod_1.z.string()),
            externalServices: zod_1.z.array(zod_1.z.string()),
            rateLimit: zod_1.z.string(),
            selectedAIFeatures: zod_1.z.string()
        }).optional()
    }))
        .output(zod_1.z.object({
        success: zod_1.z.boolean(),
        policyId: zod_1.z.string(),
        updatedAt: zod_1.z.date()
    }))
        .mutation(async ({ ctx, input }) => {
        // Require authentication
        const user = ctx.requireAuth();
        const { projectId, agentName, policyName, regoCode, metadata } = input;
        try {
            // Validate that the user has access to the project
            const projectDoc = await ctx.db.collection('projects').doc(projectId).get();
            if (!projectDoc.exists) {
                throw new server_1.TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Project not found'
                });
            }
            const projectData = projectDoc.data();
            if ((projectData === null || projectData === void 0 ? void 0 : projectData.ownerUid) !== user.uid) {
                throw new server_1.TRPCError({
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
                        regoCode: regoCode.substring(0, 100) + '...',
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
        }
        catch (error) {
            console.error('Error updating agent policy:', error);
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to update agent policy'
            });
        }
    }),
    /**
     * Retrieves agent policies for a project
     */
    getByProject: trpc_1.publicProcedure
        .input(zod_1.z.object({
        projectId: zod_1.z.string()
    }))
        .output(zod_1.z.array(zod_1.z.object({
        policyId: zod_1.z.string(),
        agentName: zod_1.z.string(),
        policyName: zod_1.z.string(),
        regoCode: zod_1.z.string(),
        metadata: zod_1.z.any(),
        createdAt: zod_1.z.date(),
        updatedAt: zod_1.z.date(),
        version: zod_1.z.number(),
        isActive: zod_1.z.boolean()
    })))
        .query(async ({ ctx, input }) => {
        // Require authentication
        const user = ctx.requireAuth();
        const { projectId } = input;
        try {
            // Validate project access
            const projectDoc = await ctx.db.collection('projects').doc(projectId).get();
            if (!projectDoc.exists) {
                throw new server_1.TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Project not found'
                });
            }
            const projectData = projectDoc.data();
            if ((projectData === null || projectData === void 0 ? void 0 : projectData.ownerUid) !== user.uid) {
                throw new server_1.TRPCError({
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
            return policiesSnapshot.docs.map((doc) => {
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
        }
        catch (error) {
            console.error('Error retrieving agent policies:', error);
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to retrieve agent policies'
            });
        }
    }),
    /**
     * Deactivates an agent policy
     */
    deactivate: trpc_1.publicProcedure
        .input(zod_1.z.object({
        policyId: zod_1.z.string()
    }))
        .output(zod_1.z.object({
        success: zod_1.z.boolean()
    }))
        .mutation(async ({ ctx, input }) => {
        // Require authentication
        const user = ctx.requireAuth();
        const { policyId } = input;
        try {
            // Get the policy to validate access
            const policyDoc = await ctx.db.collection('agentPolicies').doc(policyId).get();
            if (!policyDoc.exists) {
                throw new server_1.TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Policy not found'
                });
            }
            const policyData = policyDoc.data();
            if (!policyData) {
                throw new server_1.TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Policy data not found'
                });
            }
            // Validate project access
            const projectDoc = await ctx.db.collection('projects').doc(policyData.projectId).get();
            if (!projectDoc.exists) {
                throw new server_1.TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Project not found'
                });
            }
            const projectData = projectDoc.data();
            if ((projectData === null || projectData === void 0 ? void 0 : projectData.ownerUid) !== user.uid) {
                throw new server_1.TRPCError({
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
        }
        catch (error) {
            console.error('Error deactivating agent policy:', error);
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to deactivate agent policy'
            });
        }
    })
});
//# sourceMappingURL=agentPolicy.js.map