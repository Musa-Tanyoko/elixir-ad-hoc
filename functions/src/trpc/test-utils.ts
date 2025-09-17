import { type Context } from './context';

export function createMockContext(overrides: Partial<Context> = {}): Context {
  return {
    db: {
      collection: vi.fn(),
      batch: vi.fn(),
    } as any,
    auth: {} as any,
    user: {
      uid: 'test-user-123',
      org_id: 'test-org-123',
    },
    requireAuth: vi.fn().mockReturnValue({
      uid: 'test-user-123',
      org_id: 'test-org-123',
    }),
    ...overrides,
  } as Context;
}
