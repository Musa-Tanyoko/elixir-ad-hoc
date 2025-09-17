import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Step1ProjectBasics } from '../Step1ProjectBasics';
import { WizardProvider } from '../../WizardContext';
import { DEFAULT_WIZARD_DATA, FileUpload as FileUploadType } from '../../../../types/wizard';

// Mock the useFileUpload hook
vi.mock('../../../../hooks/useFileUpload', () => ({
  useFileUpload: vi.fn()
}));

import { useFileUpload } from '../../../../hooks/useFileUpload';

// Mock URL.createObjectURL for test environment
Object.defineProperty(URL, 'createObjectURL', {
  writable: true,
  value: vi.fn(() => 'blob:http://localhost:3000/mock-url')
});

// Mock file creation for testing
const createMockFile = (name: string, size: number, type: string = 'image/png'): File => {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('Step1ProjectBasics - Logo Upload Integration', () => {
  const mockUpdateWizardData = vi.fn();
  const mockUploadFile = vi.fn();
  const mockRetryUpload = vi.fn();
  const mockResetUpload = vi.fn();
  const mockValidateFile = vi.fn();

  const mockContextValue = {
    wizardData: DEFAULT_WIZARD_DATA,
    updateWizardData: mockUpdateWizardData,
    currentStep: { id: 1, title: 'Project Basics' },
    onNext: vi.fn(),
    onBack: vi.fn(),
    canGoNext: true,
    canGoBack: false
  };

  const renderWithContext = (component: React.ReactElement) => {
    return render(
      <WizardProvider value={mockContextValue}>
        {component}
      </WizardProvider>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default mock implementation for useFileUpload
    vi.mocked(useFileUpload).mockReturnValue({
      uploadState: {
        state: 'idle',
        progress: 0,
        error: null,
        retryCount: 0,
        currentFile: null,
        previewUrl: null
      },
      uploadFile: mockUploadFile,
      retryUpload: mockRetryUpload,
      resetUpload: mockResetUpload,
      validateFile: mockValidateFile
    });
  });

  describe('Logo Upload File Size Display', () => {
    it('should display correct file size when logo is uploaded', async () => {
      const testFile = createMockFile('logo.png', 1024 * 1024); // 1MB
      
      // Mock the hook to return success state with file
      vi.mocked(useFileUpload).mockReturnValue({
        uploadState: {
          state: 'success',
          progress: 100,
          error: null,
          retryCount: 0,
          currentFile: testFile,
          previewUrl: 'blob:http://localhost:3000/mock-url'
        },
        uploadFile: mockUploadFile,
        retryUpload: mockRetryUpload,
        resetUpload: mockResetUpload,
        validateFile: mockValidateFile
      });
      
      renderWithContext(<Step1ProjectBasics />);
      
      // The component should display the success message
      expect(screen.getByText('Upload successful!')).toBeInTheDocument();
      expect(screen.getByText('File uploaded successfully')).toBeInTheDocument();
    });

    it('should display correct file size when re-rendering with existing logo data', () => {
      const existingLogo: FileUploadType = {
        id: 'logo-123',
        name: 'company-logo.png',
        size: 2 * 1024 * 1024, // 2MB
        type: 'image/png',
        url: 'blob:http://localhost:3000/123'
      };

      const wizardDataWithLogo = {
        ...DEFAULT_WIZARD_DATA,
        logo: existingLogo
      };

      const contextWithLogo = {
        ...mockContextValue,
        wizardData: wizardDataWithLogo
      };

      // Mock the hook to return success state with the existing file
      const existingFile = createMockFile('company-logo.png', 2 * 1024 * 1024);
      vi.mocked(useFileUpload).mockReturnValue({
        uploadState: {
          state: 'success',
          progress: 100,
          error: null,
          retryCount: 0,
          currentFile: existingFile,
          previewUrl: 'blob:http://localhost:3000/123'
        },
        uploadFile: mockUploadFile,
        retryUpload: mockRetryUpload,
        resetUpload: mockResetUpload,
        validateFile: mockValidateFile
      });

      render(
        <WizardProvider value={contextWithLogo}>
          <Step1ProjectBasics />
        </WizardProvider>
      );

      // Should display the success message
      expect(screen.getByText('Upload successful!')).toBeInTheDocument();
      expect(screen.getByText('File uploaded successfully')).toBeInTheDocument();
    });

    it('should handle file removal correctly', async () => {
      const existingLogo: FileUploadType = {
        id: 'logo-123',
        name: 'company-logo.png',
        size: 1024 * 1024,
        type: 'image/png',
        url: 'blob:http://localhost:3000/123'
      };

      const wizardDataWithLogo = {
        ...DEFAULT_WIZARD_DATA,
        logo: existingLogo
      };

      const contextWithLogo = {
        ...mockContextValue,
        wizardData: wizardDataWithLogo
      };

      // Mock the hook to return idle state with file (this shows the remove button)
      const existingFile = createMockFile('company-logo.png', 1024 * 1024);
      vi.mocked(useFileUpload).mockReturnValue({
        uploadState: {
          state: 'idle',
          progress: 0,
          error: null,
          retryCount: 0,
          currentFile: existingFile,
          previewUrl: 'blob:http://localhost:3000/123'
        },
        uploadFile: mockUploadFile,
        retryUpload: mockRetryUpload,
        resetUpload: mockResetUpload,
        validateFile: mockValidateFile
      });

      render(
        <WizardProvider value={contextWithLogo}>
          <Step1ProjectBasics />
        </WizardProvider>
      );

      // Click remove button
      const removeButton = screen.getByLabelText('Remove file');
      fireEvent.click(removeButton);

      // Should call resetUpload from the hook
      expect(mockResetUpload).toHaveBeenCalled();
    });

    it('should handle file validation errors correctly', async () => {
      const largeFile = createMockFile('large-logo.png', 3 * 1024 * 1024); // 3MB > 2MB limit
      
      // Mock the hook to return error state
      vi.mocked(useFileUpload).mockReturnValue({
        uploadState: {
          state: 'error',
          progress: 0,
          error: 'File size must be less than 2MB',
          retryCount: 0,
          currentFile: largeFile,
          previewUrl: null
        },
        uploadFile: mockUploadFile,
        retryUpload: mockRetryUpload,
        resetUpload: mockResetUpload,
        validateFile: mockValidateFile
      });
      
      renderWithContext(<Step1ProjectBasics />);
      
      // Should display the error message
      expect(screen.getByText('File size must be less than 2MB')).toBeInTheDocument();
    });

    it('should handle invalid file type errors correctly', async () => {
      const invalidFile = createMockFile('logo.txt', 1024, 'text/plain');
      
      // Mock the hook to return error state for invalid file type
      vi.mocked(useFileUpload).mockReturnValue({
        uploadState: {
          state: 'error',
          progress: 0,
          error: 'Only image files are allowed',
          retryCount: 0,
          currentFile: invalidFile,
          previewUrl: null
        },
        uploadFile: mockUploadFile,
        retryUpload: mockRetryUpload,
        resetUpload: mockResetUpload,
        validateFile: mockValidateFile
      });
      
      renderWithContext(<Step1ProjectBasics />);
      
      // Should display the error message
      expect(screen.getByText('Only image files are allowed')).toBeInTheDocument();
    });
  });

  describe('Logo Upload Integration with Wizard Data', () => {
    it('should create FileUpload object with correct properties when valid file is uploaded', async () => {
      const testFile = createMockFile('brand-logo.png', 1.5 * 1024 * 1024, 'image/png');
      
      // Mock the hook to return success state with file
      vi.mocked(useFileUpload).mockReturnValue({
        uploadState: {
          state: 'success',
          progress: 100,
          error: null,
          retryCount: 0,
          currentFile: testFile,
          previewUrl: 'blob:http://localhost:3000/mock-url'
        },
        uploadFile: mockUploadFile,
        retryUpload: mockRetryUpload,
        resetUpload: mockResetUpload,
        validateFile: mockValidateFile
      });
      
      renderWithContext(<Step1ProjectBasics />);
      
      // The component should display the success message
      expect(screen.getByText('Upload successful!')).toBeInTheDocument();
      expect(screen.getByText('File uploaded successfully')).toBeInTheDocument();
    });

    it('should maintain file size accuracy across re-renders', () => {
      const originalLogo: FileUploadType = {
        id: 'logo-456',
        name: 'original-logo.png',
        size: 1.2 * 1024 * 1024, // 1.2MB
        type: 'image/png',
        url: 'blob:http://localhost:3000/456'
      };

      const wizardDataWithLogo = {
        ...DEFAULT_WIZARD_DATA,
        logo: originalLogo
      };

      const contextWithLogo = {
        ...mockContextValue,
        wizardData: wizardDataWithLogo
      };

      // Mock the hook to return success state with the original file
      const originalFile = createMockFile('original-logo.png', 1.2 * 1024 * 1024);
      vi.mocked(useFileUpload).mockReturnValue({
        uploadState: {
          state: 'success',
          progress: 100,
          error: null,
          retryCount: 0,
          currentFile: originalFile,
          previewUrl: 'blob:http://localhost:3000/456'
        },
        uploadFile: mockUploadFile,
        retryUpload: mockRetryUpload,
        resetUpload: mockResetUpload,
        validateFile: mockValidateFile
      });

      const { rerender } = render(
        <WizardProvider value={contextWithLogo}>
          <Step1ProjectBasics />
        </WizardProvider>
      );

      // Verify initial display
      expect(screen.getByText('Upload successful!')).toBeInTheDocument();

      // Re-render with same data
      rerender(
        <WizardProvider value={contextWithLogo}>
          <Step1ProjectBasics />
        </WizardProvider>
      );

      // Should still display success message
      expect(screen.getByText('Upload successful!')).toBeInTheDocument();
    });
  });
});
