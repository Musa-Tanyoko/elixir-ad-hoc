import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { useWizardData } from '../useWizardData';
import { WizardData } from '../../types/wizard';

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
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  it('should initialize with default data when no localStorage data exists', () => {
    const { result } = renderHook(() => useWizardData());
    
    expect(result.current.wizardData).toEqual(
      expect.objectContaining({
        projectName: '',
        projectDescription: '',
        selectedTemplates: [],
        version: 2
      })
    );
  });

  it('should migrate old data structure without version', () => {
    const oldData = {
      projectName: 'Old Project',
      selectedTemplates: ['saas'],
      selectedAppTemplates: ['crm'],
      complianceRegion: 'US',
      version: undefined
    };
    
    localStorageMock.getItem.mockReturnValue(JSON.stringify(oldData));
    
    const { result } = renderHook(() => useWizardData());
    
    expect(result.current.wizardData).toEqual(
      expect.objectContaining({
        projectName: 'Old Project',
        selectedTemplates: ['saas', 'crm'], // Combined templates
        complianceRegions: ['US'], // Migrated from complianceRegion
        version: 2
      })
    );
  });

  it('should migrate old data structure with old version', () => {
    const oldData = {
      projectName: 'Old Project',
      selectedTemplates: ['saas'],
      selectedAppTemplates: ['crm', 'erp'],
      complianceRegion: 'US',
      version: 1
    };
    
    localStorageMock.getItem.mockReturnValue(JSON.stringify(oldData));
    
    const { result } = renderHook(() => useWizardData());
    
    expect(result.current.wizardData).toEqual(
      expect.objectContaining({
        projectName: 'Old Project',
        selectedTemplates: ['saas', 'crm'], // Only first 2 templates kept
        complianceRegions: ['US'],
        version: 2
      })
    );
  });

  it('should preserve current version data without migration', () => {
    const currentData = {
      projectName: 'Current Project',
      selectedTemplates: ['saas', 'crm'],
      complianceRegions: ['US'],
      version: 2
    };
    
    localStorageMock.getItem.mockReturnValue(JSON.stringify(currentData));
    
    const { result } = renderHook(() => useWizardData());
    
    expect(result.current.wizardData).toEqual(
      expect.objectContaining({
        projectName: 'Current Project',
        selectedTemplates: ['saas', 'crm'],
        complianceRegions: ['US'],
        version: 2
      })
    );
  });

  it('should save data with version to localStorage', () => {
    const { result } = renderHook(() => useWizardData());
    
    act(() => {
      result.current.updateWizardData({ projectName: 'Test Project' });
    });
    
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'hytel-wizard-data',
      expect.stringContaining('"version":2')
    );
  });

  it('should handle corrupted localStorage data gracefully', () => {
    localStorageMock.getItem.mockReturnValue('invalid json');
    
    const { result } = renderHook(() => useWizardData());
    
    expect(result.current.wizardData).toEqual(
      expect.objectContaining({
        projectName: '',
        version: 2
      })
    );
  });

  it('should limit combined templates to maximum of 2', () => {
    const oldData = {
      projectName: 'Test Project',
      selectedTemplates: ['saas', 'crm', 'erp'],
      selectedAppTemplates: ['elearning', 'crowdsourcing'],
      version: 1
    };
    
    localStorageMock.getItem.mockReturnValue(JSON.stringify(oldData));
    
    const { result } = renderHook(() => useWizardData());
    
    expect(result.current.wizardData.selectedTemplates).toHaveLength(2);
    expect(result.current.wizardData.selectedTemplates).toEqual(['saas', 'crm']);
  });
});
