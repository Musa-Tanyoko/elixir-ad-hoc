import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TRPCError } from '@trpc/server';
import { projectRouter } from './project';
import { createMockContext } from '../test-utils';

// Mock Firestore
const mockDb = {
  collection: vi.fn(),
  batch: vi.fn(),
};

const mockBatch = {
  delete: vi.fn(),
  set: vi.fn(),
  commit: vi.fn(),
};

const mockProjectDoc = {
  exists: true,
  data: () => ({
    projectId: 'test-project-123',
    name: 'Test Project',
    ownerUid: 'test-user-123', // Match the test user ID
    organizationId: 'test-org-123', // Match the test org ID
  }),
};

const mockUserStoriesSnapshot = {
  docs: [
    { ref: { id: 'story-1' } },
    { ref: { id: 'story-2' } },
  ],
};

describe('projectRouter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDb.batch.mockReturnValue(mockBatch);
    mockDb.collection.mockReturnValue({
      doc: vi.fn().mockReturnValue({
        get: vi.fn().mockResolvedValue(mockProjectDoc),
      }),
      where: vi.fn().mockReturnValue({
        get: vi.fn().mockResolvedValue(mockUserStoriesSnapshot),
      }),
    });
  });

  describe('delete', () => {
    it('should delete project from Firestore', async () => {
      const ctx = createMockContext({
        db: mockDb,
        user: { uid: 'test-user-123', org_id: 'test-org-123' },
      });

      const result = await projectRouter.createCaller(ctx).delete({
        projectId: 'test-project-123',
      });

      expect(result.success).toBe(true);
      expect(result.projectId).toBe('test-project-123');
      expect(result.deletedCount).toBe(3); // project + 2 user stories
      expect(mockBatch.commit).toHaveBeenCalled();
    });

    it('should return success response', async () => {
      const ctx = createMockContext({
        db: mockDb,
        user: { uid: 'test-user-123', org_id: 'test-org-123' },
      });

      const result = await projectRouter.createCaller(ctx).delete({
        projectId: 'test-project-123',
      });

      expect(result).toEqual({
        success: true,
        projectId: 'test-project-123',
        deletedCount: 3,
      });
    });

    it('should handle non-existent project gracefully', async () => {
      const mockNonExistentDoc = {
        exists: false,
        data: () => null,
      };

      mockDb.collection.mockReturnValue({
        doc: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue(mockNonExistentDoc),
        }),
      });

      const ctx = createMockContext({
        db: mockDb,
        user: { uid: 'test-user-123', org_id: 'test-org-123' },
      });

      await expect(
        projectRouter.createCaller(ctx).delete({
          projectId: 'non-existent-project',
        })
      ).rejects.toThrow(TRPCError);
    });

    it('should throw FORBIDDEN for unauthorized access', async () => {
      const mockUnauthorizedDoc = {
        exists: true,
        data: () => ({
          projectId: 'test-project-123',
          name: 'Test Project',
          ownerUid: 'different-user',
          organizationId: 'different-org',
        }),
      };

      mockDb.collection.mockReturnValue({
        doc: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue(mockUnauthorizedDoc),
        }),
      });

      const ctx = createMockContext({
        db: mockDb,
        user: { uid: 'test-user-123', org_id: 'test-org-123' },
      });

      await expect(
        projectRouter.createCaller(ctx).delete({
          projectId: 'test-project-123',
        })
      ).rejects.toThrow(TRPCError);
    });

    it('should create audit log entry for deletion', async () => {
      const ctx = createMockContext({
        db: mockDb,
        user: { uid: 'test-user-123', org_id: 'test-org-123' },
      });

      await projectRouter.createCaller(ctx).delete({
        projectId: 'test-project-123',
      });

      expect(mockBatch.set).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          action: 'delete',
          resourceType: 'project',
          resourceId: 'test-project-123',
        })
      );
    });
  });
});
