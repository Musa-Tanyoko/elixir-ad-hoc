import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useWizardSubmission } from '../useWizardSubmission';
import { WizardData } from '../../types/wizard';

// Mock tRPC
const mockMutateAsync = vi.fn();
vi.mock('../../lib/trpc', () => ({
  trpc: {
    project: {
      create: {
        useMutation: () => ({
          mutateAsync: mockMutateAsync
        })
      }
    }
  }
}));

// Mock react-router-dom
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn()
}));

// Mock ProjectContext
vi.mock('../../context/ProjectContext', () => ({
  useProjectContext: () => ({
    addWizardProject: vi.fn()
  })
}));

describe('useWizardSubmission', () => {
  const mockWizardData: WizardData = {
    projectName: 'Test Project',
    projectDescription: 'A test project description',
    logo: undefined,
    successMetrics: ['metric1', 'metric2'],
    selectedTemplates: ['template1'],
    selectedAIFeatures: ['feature1'],
    dataAccess: ['access1'],
    externalServices: ['service1'],
    rateLimit: '100',
    selectedAppTemplates: ['app1'],
    workflowData: { nodes: [], edges: [] },
    userStories: [{ id: '1', content: 'Test story', createdAt: new Date() }],
    currentStep: 8,
    completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
    lastUpdated: new Date()
  };

  const mockTrpcResponse = {
    projectId: 'test-project-123',
    userStoryCount: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should submit wizard data successfully via tRPC', async () => {
    // Mock successful tRPC response
    mockMutateAsync.mockResolvedValue(mockTrpcResponse);

    const { result } = renderHook(() => useWizardSubmission());

    let submissionResult;
    await act(async () => {
      submissionResult = await result.current.submitWizard(mockWizardData);
    });

    expect(submissionResult.success).toBe(true);
    expect(submissionResult.projectId).toBe('test-project-123');
    expect(submissionResult.userStoryCount).toBe(1);
  });

  it('should handle tRPC errors gracefully', async () => {
    // Mock tRPC error
    const mockError = new Error('Project creation failed');
    mockMutateAsync.mockRejectedValue(mockError);

    const { result } = renderHook(() => useWizardSubmission());

    let submissionResult;
    await act(async () => {
      submissionResult = await result.current.submitWizard(mockWizardData);
    });

    expect(submissionResult.success).toBe(false);
    expect(submissionResult.error).toBe('Project creation failed');
  });

  it('should validate required fields before submission', async () => {
    const invalidWizardData = {
      ...mockWizardData,
      projectName: '',
      projectDescription: '',
      userStories: []
    };

    const { result } = renderHook(() => useWizardSubmission());

    let submissionResult;
    await act(async () => {
      submissionResult = await result.current.submitWizard(invalidWizardData as WizardData);
    });

    expect(submissionResult.success).toBe(false);
    expect(submissionResult.error).toBe('Project name is required');
    
    // Verify tRPC was not called
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('should handle submission state correctly', async () => {
    mockMutateAsync.mockResolvedValue(mockTrpcResponse);

    const { result } = renderHook(() => useWizardSubmission());

    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.lastSubmissionResult).toBe(null);

    // Start submission
    act(() => {
      result.current.submitWizard(mockWizardData);
    });

    // Check loading state
    expect(result.current.isSubmitting).toBe(true);

    // Wait for completion
    await waitFor(() => {
      expect(result.current.isSubmitting).toBe(false);
    });

    expect(result.current.lastSubmissionResult?.success).toBe(true);
  });
});
