"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const server_1 = require("@trpc/server");
const admin_1 = require("./admin");
// Mock Firebase Admin
vitest_1.vi.mock('firebase-admin', () => ({
    auth: () => ({
        setCustomUserClaims: vitest_1.vi.fn(),
        getUser: vitest_1.vi.fn(),
    }),
    firestore: () => ({}),
}));
(0, vitest_1.describe)('Admin Router', () => {
    let mockContext;
    let mockAuth;
    (0, vitest_1.beforeEach)(() => {
        mockAuth = {
            setCustomUserClaims: vitest_1.vi.fn(),
            getUser: vitest_1.vi.fn(),
        };
        mockContext = {
            user: {
                uid: 'admin-user-123',
                customClaims: { admin: true },
            },
            auth: mockAuth,
            db: {},
        };
    });
    (0, vitest_1.describe)('makeAdmin', () => {
        (0, vitest_1.test)('should grant admin role to valid user', async () => {
            const targetUserId = 'target-user-456';
            const mockTargetUser = {
                uid: targetUserId,
                customClaims: { admin: true },
            };
            mockAuth.setCustomUserClaims.mockResolvedValue(undefined);
            mockAuth.getUser.mockResolvedValue(mockTargetUser);
            const result = await admin_1.adminRouter.createCaller(mockContext).makeAdmin({
                targetUserId,
            });
            (0, vitest_1.expect)(result.success).toBe(true);
            (0, vitest_1.expect)(result.targetUserId).toBe(targetUserId);
            (0, vitest_1.expect)(result.customClaims).toEqual({ admin: true });
            (0, vitest_1.expect)(mockAuth.setCustomUserClaims).toHaveBeenCalledWith(targetUserId, {
                admin: true,
            });
        });
        (0, vitest_1.test)('should reject unauthorized requests', async () => {
            const unauthorizedContext = Object.assign(Object.assign({}, mockContext), { user: null });
            await (0, vitest_1.expect)(admin_1.adminRouter.createCaller(unauthorizedContext).makeAdmin({
                targetUserId: 'some-user',
            })).rejects.toThrow(server_1.TRPCError);
        });
        (0, vitest_1.test)('should reject non-admin callers', async () => {
            const nonAdminContext = Object.assign(Object.assign({}, mockContext), { user: {
                    uid: 'regular-user-123',
                    customClaims: {}, // No admin claim
                } });
            await (0, vitest_1.expect)(admin_1.adminRouter.createCaller(nonAdminContext).makeAdmin({
                targetUserId: 'some-user',
            })).rejects.toThrow(server_1.TRPCError);
        });
        (0, vitest_1.test)('should handle invalid user IDs', async () => {
            const invalidUserId = 'invalid-user-id';
            mockAuth.setCustomUserClaims.mockRejectedValue(new Error('user-not-found'));
            await (0, vitest_1.expect)(admin_1.adminRouter.createCaller(mockContext).makeAdmin({
                targetUserId: invalidUserId,
            })).rejects.toThrow(server_1.TRPCError);
        });
        (0, vitest_1.test)('should validate admin level parameter', async () => {
            const emptyUserId = '';
            await (0, vitest_1.expect)(admin_1.adminRouter.createCaller(mockContext).makeAdmin({
                targetUserId: emptyUserId,
            })).rejects.toThrow(server_1.TRPCError);
        });
        (0, vitest_1.test)('should handle Firebase Auth errors gracefully', async () => {
            const targetUserId = 'target-user-456';
            mockAuth.setCustomUserClaims.mockRejectedValue(new Error('invalid-uid'));
            await (0, vitest_1.expect)(admin_1.adminRouter.createCaller(mockContext).makeAdmin({
                targetUserId,
            })).rejects.toThrow(server_1.TRPCError);
        });
        (0, vitest_1.test)('should log admin actions for audit purposes', async () => {
            const consoleSpy = vitest_1.vi.spyOn(console, 'log');
            const targetUserId = 'target-user-456';
            const mockTargetUser = {
                uid: targetUserId,
                customClaims: { admin: true },
            };
            mockAuth.setCustomUserClaims.mockResolvedValue(undefined);
            mockAuth.getUser.mockResolvedValue(mockTargetUser);
            await admin_1.adminRouter.createCaller(mockContext).makeAdmin({
                targetUserId,
            });
            (0, vitest_1.expect)(consoleSpy).toHaveBeenCalledWith(`Admin ${mockContext.user.uid} granted admin privileges to user ${targetUserId}`);
        });
    });
});
//# sourceMappingURL=admin.test.js.map