import { describe, test, expect, vi, beforeEach } from 'vitest';
import { TRPCError } from '@trpc/server';
import { adminRouter } from './admin';

// Mock Firebase Admin
vi.mock('firebase-admin', () => ({
  auth: () => ({
    setCustomUserClaims: vi.fn(),
    getUser: vi.fn(),
  }),
  firestore: () => ({}),
}));

describe('Admin Router', () => {
  let mockContext: any;
  let mockAuth: any;

  beforeEach(() => {
    mockAuth = {
      setCustomUserClaims: vi.fn(),
      getUser: vi.fn(),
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

  describe('makeAdmin', () => {
    test('should grant admin role to valid user', async () => {
      const targetUserId = 'target-user-456';
      const mockTargetUser = {
        uid: targetUserId,
        customClaims: { admin: true },
      };

      mockAuth.setCustomUserClaims.mockResolvedValue(undefined);
      mockAuth.getUser.mockResolvedValue(mockTargetUser);

      const result = await adminRouter.createCaller(mockContext).makeAdmin({
        targetUserId,
      });

      expect(result.success).toBe(true);
      expect(result.targetUserId).toBe(targetUserId);
      expect(result.customClaims).toEqual({ admin: true });
      expect(mockAuth.setCustomUserClaims).toHaveBeenCalledWith(targetUserId, {
        admin: true,
      });
    });

    test('should reject unauthorized requests', async () => {
      const unauthorizedContext = {
        ...mockContext,
        user: null,
      };

      await expect(
        adminRouter.createCaller(unauthorizedContext).makeAdmin({
          targetUserId: 'some-user',
        })
      ).rejects.toThrow(TRPCError);
    });

    test('should reject non-admin callers', async () => {
      const nonAdminContext = {
        ...mockContext,
        user: {
          uid: 'regular-user-123',
          customClaims: {}, // No admin claim
        },
      };

      await expect(
        adminRouter.createCaller(nonAdminContext).makeAdmin({
          targetUserId: 'some-user',
        })
      ).rejects.toThrow(TRPCError);
    });

    test('should handle invalid user IDs', async () => {
      const invalidUserId = 'invalid-user-id';
      mockAuth.setCustomUserClaims.mockRejectedValue(
        new Error('user-not-found')
      );

      await expect(
        adminRouter.createCaller(mockContext).makeAdmin({
          targetUserId: invalidUserId,
        })
      ).rejects.toThrow(TRPCError);
    });

    test('should validate admin level parameter', async () => {
      const emptyUserId = '';
      
      await expect(
        adminRouter.createCaller(mockContext).makeAdmin({
          targetUserId: emptyUserId,
        })
      ).rejects.toThrow(TRPCError);
    });

    test('should handle Firebase Auth errors gracefully', async () => {
      const targetUserId = 'target-user-456';
      mockAuth.setCustomUserClaims.mockRejectedValue(
        new Error('invalid-uid')
      );

      await expect(
        adminRouter.createCaller(mockContext).makeAdmin({
          targetUserId,
        })
      ).rejects.toThrow(TRPCError);
    });

    test('should log admin actions for audit purposes', async () => {
      const consoleSpy = vi.spyOn(console, 'log');
      const targetUserId = 'target-user-456';
      const mockTargetUser = {
        uid: targetUserId,
        customClaims: { admin: true },
      };

      mockAuth.setCustomUserClaims.mockResolvedValue(undefined);
      mockAuth.getUser.mockResolvedValue(mockTargetUser);

      await adminRouter.createCaller(mockContext).makeAdmin({
        targetUserId,
      });

      expect(consoleSpy).toHaveBeenCalledWith(
        `Admin ${mockContext.user.uid} granted admin privileges to user ${targetUserId}`
      );
    });
  });
});
