"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wizardRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../trpc");
const shared_1 = require("@hytel/shared");
exports.wizardRouter = (0, trpc_1.createTRPCRouter)({
    /**
     * Saves wizard step data to allow users to resume progress
     */
    saveStep: trpc_1.publicProcedure
        .input(zod_1.z.object({
        stepId: zod_1.z.number().min(1).max(8),
        wizardData: shared_1.wizardDataSchema,
        userId: zod_1.z.string().optional() // Optional for anonymous saves
    }))
        .output(zod_1.z.object({
        success: zod_1.z.boolean(),
        stepId: zod_1.z.number(),
        savedAt: zod_1.z.date()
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
                stepId,
                savedAt: new Date()
            };
        }
        catch (error) {
            console.error('Error saving wizard step:', error);
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to save wizard step'
            });
        }
    }),
    /**
     * Retrieves saved wizard state for resuming progress
     */
    getState: trpc_1.publicProcedure
        .input(zod_1.z.object({
        userId: zod_1.z.string().optional()
    }))
        .output(zod_1.z.object({
        stepId: zod_1.z.number(),
        wizardData: shared_1.wizardDataSchema,
        savedAt: zod_1.z.date()
    }).nullable())
        .query(async ({ ctx, input }) => {
        var _a;
        // Require authentication for retrieving wizard state
        const user = ctx.requireAuth();
        try {
            const wizardStateDoc = await ctx.db.collection('wizardStates').doc(user.uid).get();
            if (!wizardStateDoc.exists) {
                return null;
            }
            const data = wizardStateDoc.data();
            return {
                stepId: (data === null || data === void 0 ? void 0 : data.stepId) || 1,
                wizardData: data === null || data === void 0 ? void 0 : data.wizardData,
                savedAt: ((_a = data === null || data === void 0 ? void 0 : data.savedAt) === null || _a === void 0 ? void 0 : _a.toDate()) || new Date()
            };
        }
        catch (error) {
            console.error('Error retrieving wizard state:', error);
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to retrieve wizard state'
            });
        }
    }),
    /**
     * Clears saved wizard state
     */
    clearState: trpc_1.publicProcedure
        .input(zod_1.z.object({
        userId: zod_1.z.string().optional()
    }))
        .output(zod_1.z.object({
        success: zod_1.z.boolean()
    }))
        .mutation(async ({ ctx, input }) => {
        // Require authentication for clearing wizard state
        const user = ctx.requireAuth();
        try {
            await ctx.db.collection('wizardStates').doc(user.uid).delete();
            return {
                success: true
            };
        }
        catch (error) {
            console.error('Error clearing wizard state:', error);
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to clear wizard state'
            });
        }
    })
});
//# sourceMappingURL=wizard.js.map