"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../trpc");
// Input schema for makeAdmin procedure
const makeAdminInputSchema = zod_1.z.object({
    targetUserId: zod_1.z.string().min(1, 'Target user ID is required'),
});
// Admin router for administrative functions
exports.adminRouter = (0, trpc_1.createTRPCRouter)({
    makeAdmin: trpc_1.protectedProcedure
        .input(makeAdminInputSchema)
        .mutation(async ({ ctx, input }) => {
        var _a;
        const { user, auth } = ctx;
        // Check if the caller is already an admin
        if (!((_a = user.customClaims) === null || _a === void 0 ? void 0 : _a.admin)) {
            throw new server_1.TRPCError({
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
        }
        catch (error) {
            console.error('Error granting admin privileges:', error);
            // Handle specific Firebase Auth errors
            if (error instanceof Error) {
                if (error.message.includes('user-not-found')) {
                    throw new server_1.TRPCError({
                        code: 'NOT_FOUND',
                        message: 'Target user not found',
                    });
                }
                if (error.message.includes('invalid-uid')) {
                    throw new server_1.TRPCError({
                        code: 'BAD_REQUEST',
                        message: 'Invalid user ID format',
                    });
                }
            }
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to grant admin privileges',
            });
        }
    }),
});
//# sourceMappingURL=admin.js.map