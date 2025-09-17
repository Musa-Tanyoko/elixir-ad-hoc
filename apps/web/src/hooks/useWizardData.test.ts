import { renderHook, act } from '@testing-library/react';
import { useWizardData } from './useWizardData';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('useWizardData', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    localStorageMock.removeItem.mockClear();
  });

  describe('step synchronization', () => {
    it('should update currentStep when syncCurrentStep is called', () => {
      const { result } = renderHook(() => useWizardData());

      act(() => {
        result.current.syncCurrentStep(3);
      });

      expect(result.current.wizardData.currentStep).toBe(3);
    });

    it('should persist currentStep updates to localStorage', () => {
      const { result } = renderHook(() => useWizardData());

      act(() => {
        result.current.syncCurrentStep(5);
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'hytel-wizard-data',
        expect.stringContaining('"currentStep":5')
      );
    });

    it('should not update currentStep for invalid step numbers', () => {
      const { result } = renderHook(() => useWizardData());
      const initialStep = result.current.wizardData.currentStep;

      act(() => {
        result.current.syncCurrentStep(0); // Invalid
      });

      expect(result.current.wizardData.currentStep).toBe(initialStep);

      act(() => {
        result.current.syncCurrentStep(10); // Invalid
      });

      expect(result.current.wizardData.currentStep).toBe(initialStep);
    });
  });

  describe('data persistence', () => {
    it('should save wizard data to localStorage on updates', () => {
      const { result } = renderHook(() => useWizardData());

      act(() => {
        result.current.updateWizardData({
          projectName: 'Test Project'
        });
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'hytel-wizard-data',
        expect.stringContaining('"projectName":"Test Project"')
      );
    });

    it('should update lastUpdated timestamp on changes', () => {
      const { result } = renderHook(() => useWizardData());
      const initialTimestamp = result.current.wizardData.lastUpdated;

      act(() => {
        result.current.updateWizardData({
          projectName: 'Updated Project'
        });
      });

      expect(result.current.wizardData.lastUpdated.getTime()).toBeGreaterThan(
        initialTimestamp.getTime()
      );
    });
  });

  describe('step completion tracking', () => {
    it('should mark steps as completed', () => {
      const { result } = renderHook(() => useWizardData());

      act(() => {
        result.current.markStepCompleted(2);
      });

      expect(result.current.wizardData.completedSteps).toContain(2);
    });

    it('should not duplicate completed steps', () => {
      const { result } = renderHook(() => useWizardData());

      act(() => {
        result.current.markStepCompleted(2);
        result.current.markStepCompleted(2); // Duplicate
      });

      const completedSteps = result.current.wizardData.completedSteps.filter(s => s === 2);
      expect(completedSteps).toHaveLength(1);
    });
  });

  describe('data reset', () => {
    it('should reset wizard data to defaults', () => {
      const { result } = renderHook(() => useWizardData());

      // First, modify some data
      act(() => {
        result.current.updateWizardData({
          projectName: 'Test Project',
          currentStep: 5
        });
      });

      // Then reset
      act(() => {
        result.current.resetWizardData();
      });

      expect(result.current.wizardData.projectName).toBe('');
      expect(result.current.wizardData.currentStep).toBe(1);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('hytel-wizard-data');
    });
  });
});