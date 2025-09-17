import { renderHook, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { useWizardNavigation } from './useWizardNavigation';
import React from 'react';

// Mock React Router
const mockNavigate = vi.fn();
const mockUseParams = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockUseParams()
  };
});

// Mock useWizardData
const mockWizardData = {
  userStories: [],
  projectName: 'Test Project',
  projectDescription: 'Test Description',
  successMetrics: [],
  selectedTemplates: [],
  selectedAIFeatures: [],
  dataAccess: [],
  externalServices: [],
  rateLimit: '100 actions/hour',
  complianceRegions: [],
  complianceFrameworks: [],
  complianceConcerns: '',
  workflowData: null,
  currentStep: 1,
  completedSteps: [],
  lastUpdated: new Date(),
  version: 4
};

const mockUseWizardData = vi.fn(() => ({ wizardData: mockWizardData }));

vi.mock('./useWizardData', () => ({
  useWizardData: () => mockUseWizardData()
}));

describe('useWizardNavigation', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockUseParams.mockReturnValue({ step: '2' });
    // Reset mock wizard data
    mockWizardData.userStories = [];
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => 
    React.createElement(BrowserRouter, null, children);

  describe('navigation functions', () => {
    it('should navigate to next step when goNext is called', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      act(() => {
        result.current.goNext();
      });

      expect(mockNavigate).toHaveBeenCalledWith('/wizard/3');
    });

    it('should navigate to previous step when goBack is called', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      act(() => {
        result.current.goBack();
      });

      expect(mockNavigate).toHaveBeenCalledWith('/wizard/1');
    });

    it('should navigate to specific step when goToStep is called', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      act(() => {
        result.current.goToStep(5);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/wizard/5');
    });

    it('should not navigate beyond valid step range', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      act(() => {
        result.current.goToStep(10); // Invalid step
      });

      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe('step state', () => {
    it('should return correct current step from URL params', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.currentStepId).toBe(2);
    });

    it('should return correct navigation capabilities', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
      expect(result.current.canGoBack).toBe(true);
    });

    it('should return correct current step data', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.currentStep.id).toBe(2);
      expect(result.current.currentStep.title).toBe('Template Selection');
    });
  });

  describe('boundary conditions', () => {
    it('should handle step 1 navigation correctly', () => {
      // Mock step 1
      mockUseParams.mockReturnValue({ step: '1' });
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoBack).toBe(false);
      expect(result.current.canGoNext).toBe(true);
    });

    it('should handle last step navigation correctly', () => {
      // Mock step 8 (last step)
      mockUseParams.mockReturnValue({ step: '8' });
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(false);
      expect(result.current.canGoBack).toBe(true);
    });
  });

  describe('Step 7 User Stories validation', () => {
    beforeEach(() => {
      mockUseParams.mockReturnValue({ step: '7' });
    });

    it('should enable Next button when no user stories exist (optional)', () => {
      mockWizardData.userStories = [];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should enable Next button when valid user stories exist', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: 'As a user, I want to test the system',
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should enable Next button when user stories have empty content (optional)', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: '   ', // Only whitespace
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should enable Next button when user stories have undefined content (optional)', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: undefined as any, // Invalid content
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should enable Next button when some user stories have empty content (optional)', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: 'As a user, I want to test the system',
          createdAt: new Date()
        },
        {
          id: 'story-2',
          content: '', // Empty content
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should enable Next button when all user stories have valid content', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: 'As a user, I want to test the system',
          createdAt: new Date()
        },
        {
          id: 'story-2',
          content: 'As an admin, I want to manage users',
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should enable Next button with mixed valid and invalid user stories (optional)', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: 'As a user, I want to test the system',
          createdAt: new Date()
        },
        {
          id: 'story-2',
          content: '   ', // Only whitespace
          createdAt: new Date()
        },
        {
          id: 'story-3',
          content: 'As an admin, I want to manage users',
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });
  });

  describe('Step 7 navigation (user stories optional)', () => {
    beforeEach(() => {
      mockUseParams.mockReturnValue({ step: '7' });
    });

    it('should always allow navigation since user stories are optional', () => {
      mockWizardData.userStories = [];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should handle state changes without affecting navigation', () => {
      mockWizardData.userStories = [];
      
      const { result, rerender } = renderHook(() => useWizardNavigation(), { wrapper });

      // State changes should not affect navigation
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: 'As a user, I want to test the system',
          createdAt: new Date()
        }
      ];
      rerender();

      mockWizardData.userStories = [];
      rerender();

      expect(result.current.canGoNext).toBe(true);
    });
  });

  describe('Step 7 edge cases (user stories optional)', () => {
    beforeEach(() => {
      mockUseParams.mockReturnValue({ step: '7' });
    });

    it('should handle corrupted user stories data gracefully (optional)', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: 'As a user, I want to test the system',
          createdAt: new Date()
        },
        null as any, // Corrupted entry
        {
          id: 'story-3',
          content: 'As an admin, I want to manage users',
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      // Should always allow navigation since user stories are optional
      expect(result.current.canGoNext).toBe(true);
    });

    it('should handle user stories with very long content (optional)', () => {
      const longContent = 'As a user, I want to test the system with a very long user story that contains many details about what the user wants to accomplish and why they want to accomplish it, including all the specific requirements and acceptance criteria that would make this user story complete and comprehensive for the development team to understand and implement correctly.';
      
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: longContent,
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });

    it('should handle user stories with special characters (optional)', () => {
      mockWizardData.userStories = [
        {
          id: 'story-1',
          content: 'As a user, I want to test the system with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?',
          createdAt: new Date()
        }
      ];
      
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.canGoNext).toBe(true);
    });
  });
});