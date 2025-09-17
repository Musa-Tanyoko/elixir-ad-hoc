import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SiteExamplesUpload } from '../SiteExamplesUpload';
import { SiteExample } from '../../../types/wizard';

// Mock the useFileUpload hook
vi.mock('../../../hooks/useFileUpload', () => ({
  useFileUpload: vi.fn()
}));

import { useFileUpload } from '../../../hooks/useFileUpload';

// Mock URL.createObjectURL and URL.revokeObjectURL for test environment
Object.defineProperty(URL, 'createObjectURL', {
  writable: true,
  value: vi.fn(() => 'blob:http://localhost:3000/mock-url')
});

Object.defineProperty(URL, 'revokeObjectURL', {
  writable: true,
  value: vi.fn()
});

// Mock file creation for testing
const createMockFile = (name: string, size: number, type: string = 'image/png'): File => {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('SiteExamplesUpload Component', () => {
  const mockOnChange = vi.fn();
  const mockUploadFile = vi.fn();
  const mockValidateFile = vi.fn();
  
  const defaultProps = {
    label: 'Reference Sites',
    description: 'Upload reference site screenshots',
    siteExamples: [],
    onChange: mockOnChange,
    maxFiles: 3,
    maxSizeBytes: 5 * 1024 * 1024, // 5MB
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
      retryUpload: vi.fn(),
      resetUpload: vi.fn(),
      validateFile: mockValidateFile
    });
  });

  describe('Basic Functionality', () => {
    it('should render upload area when no files are selected', () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      expect(screen.getByText('Reference Sites')).toBeInTheDocument();
      expect(screen.getByText('Upload reference site screenshots')).toBeInTheDocument();
      expect(screen.getByText('Click to browse')).toBeInTheDocument();
      expect(screen.getByText('or drag and drop')).toBeInTheDocument();
    });

    it('should display uploaded files correctly', () => {
      const mockFiles: SiteExample[] = [
        {
          id: '1',
          file: createMockFile('site1.png', 1024 * 1024),
          url: 'blob:mock-url-1',
          name: 'site1.png',
          size: 1024 * 1024,
          description: 'Homepage'
        }
      ];

      render(<SiteExamplesUpload {...defaultProps} siteExamples={mockFiles} />);
      
      expect(screen.getByText('site1.png')).toBeInTheDocument();
      expect(screen.getByText('1 MB')).toBeInTheDocument();
      expect(screen.getByText('Homepage')).toBeInTheDocument();
    });

    it('should handle file selection via input', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      // The component should call validateFile from the hook
      expect(mockValidateFile).toHaveBeenCalledWith(testFile);
    });

    it('should handle drag and drop file upload', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const dropZone = screen.getByText('Click to browse').closest('div');
      
      fireEvent.dragOver(dropZone!);
      expect(dropZone).toHaveClass('border-blue-400', 'bg-blue-500/10');
      
      fireEvent.drop(dropZone!, {
        dataTransfer: {
          files: [testFile],
        },
      });
      
      // The component should call validateFile from the hook
      expect(mockValidateFile).toHaveBeenCalledWith(testFile);
    });
  });

  describe('File Validation', () => {
    it('should show error when file size exceeds limit', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const largeFile = createMockFile('large.png', 6 * 1024 * 1024); // 6MB > 5MB limit
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [largeFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      await waitFor(() => {
        expect(screen.getByText(/large\.png is too large/i)).toBeInTheDocument();
      });
      
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should show error when file type is invalid', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const invalidFile = createMockFile('test.txt', 1024, 'text/plain');
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [invalidFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      await waitFor(() => {
        expect(screen.getByText(/test\.txt is not an image file/i)).toBeInTheDocument();
      });
      
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should show error when maximum files limit is exceeded', async () => {
      const existingFiles: SiteExample[] = [
        {
          id: '1',
          file: createMockFile('site1.png', 1024 * 1024),
          url: 'blob:mock-url-1',
          name: 'site1.png',
          size: 1024 * 1024,
          description: ''
        },
        {
          id: '2',
          file: createMockFile('site2.png', 1024 * 1024),
          url: 'blob:mock-url-2',
          name: 'site2.png',
          size: 1024 * 1024,
          description: ''
        },
        {
          id: '3',
          file: createMockFile('site3.png', 1024 * 1024),
          url: 'blob:mock-url-3',
          name: 'site3.png',
          size: 1024 * 1024,
          description: ''
        }
      ];

      render(<SiteExamplesUpload {...defaultProps} siteExamples={existingFiles} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      await waitFor(() => {
        expect(screen.getByText(/Maximum 3 images allowed/i)).toBeInTheDocument();
      });
      
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('Upload Reliability and Progress', () => {
    it('should show upload progress during file processing', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      // Should show progress indicator
      await waitFor(() => {
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
      });
      
      // Should eventually complete
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalled();
      }, { timeout: 3000 });
    });

    it('should display clear error message when upload fails', async () => {
      // Mock upload failure
      const mockOnChangeWithError = vi.fn().mockRejectedValue(new Error('Upload failed'));
      
      render(<SiteExamplesUpload {...defaultProps} onChange={mockOnChangeWithError} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      await waitFor(() => {
        expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
      });
    });

    it('should retry upload automatically on first failure', async () => {
      let attemptCount = 0;
      const mockOnChangeWithRetry = vi.fn().mockImplementation(() => {
        attemptCount++;
        if (attemptCount === 1) {
          throw new Error('Network error');
        }
        return Promise.resolve();
      });
      
      render(<SiteExamplesUpload {...defaultProps} onChange={mockOnChangeWithRetry} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      // Should show retrying state
      await waitFor(() => {
        expect(screen.getByText(/retrying/i)).toBeInTheDocument();
      });
      
      // Should eventually succeed
      await waitFor(() => {
        expect(attemptCount).toBe(2);
      }, { timeout: 5000 });
    });

    it('should show manual retry button after max retry attempts', async () => {
      const mockOnChangeWithPersistentError = vi.fn().mockRejectedValue(new Error('Persistent network error'));
      
      render(<SiteExamplesUpload {...defaultProps} onChange={mockOnChangeWithPersistentError} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      await waitFor(() => {
        expect(screen.getByText(/upload failed after/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
      }, { timeout: 10000 });
    });

    it('should handle multiple file uploads with individual progress tracking', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const testFiles = [
        createMockFile('site1.png', 1024 * 1024),
        createMockFile('site2.png', 1024 * 1024),
        createMockFile('site3.png', 1024 * 1024)
      ];
      
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: testFiles,
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      // Should show progress for each file
      await waitFor(() => {
        const progressBars = screen.getAllByRole('progressbar');
        expect(progressBars).toHaveLength(3);
      });
      
      // Should eventually complete all uploads
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalledWith(
          expect.arrayContaining([
            expect.objectContaining({ name: 'site1.png' }),
            expect.objectContaining({ name: 'site2.png' }),
            expect.objectContaining({ name: 'site3.png' })
          ])
        );
      }, { timeout: 5000 });
    });
  });


  describe('File Management', () => {
    it('should allow removing uploaded files', async () => {
      const mockFiles: SiteExample[] = [
        {
          id: '1',
          file: createMockFile('site1.png', 1024 * 1024),
          url: 'blob:mock-url-1',
          name: 'site1.png',
          size: 1024 * 1024,
          description: 'Homepage'
        }
      ];

      render(<SiteExamplesUpload {...defaultProps} siteExamples={mockFiles} />);
      
      // Find the remove button by its position (top-right corner of the image)
      const removeButton = document.querySelector('button[class*="bg-red-500"]');
      fireEvent.click(removeButton!);
      
      expect(mockOnChange).toHaveBeenCalledWith([]);
    });

    it('should allow editing file descriptions', async () => {
      const mockFiles: SiteExample[] = [
        {
          id: '1',
          file: createMockFile('site1.png', 1024 * 1024),
          url: 'blob:mock-url-1',
          name: 'site1.png',
          size: 1024 * 1024,
          description: 'Homepage'
        }
      ];

      render(<SiteExamplesUpload {...defaultProps} siteExamples={mockFiles} />);
      
      const descriptionInput = screen.getByDisplayValue('Homepage');
      fireEvent.change(descriptionInput, { target: { value: 'Updated Homepage' } });
      
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            description: 'Updated Homepage'
          })
        ])
      );
    });
  });

  describe('File Input Reset Behavior', () => {
    it('should call handleInputChange when file input changes', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      // Mock the files property
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: true,
        configurable: true,
      });
      
      fireEvent.change(fileInput);
      
      // Verify the file was processed
      expect(mockValidateFile).toHaveBeenCalledWith(testFile);
    });

    it('should have file input with proper attributes', () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      expect(fileInput).toBeInTheDocument();
      expect(fileInput.type).toBe('file');
      expect(fileInput.accept).toBe('image/*');
      expect(fileInput.multiple).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels', () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      expect(screen.getByText(/Reference Sites/)).toBeInTheDocument();
    });

    it('should handle file input changes', async () => {
      render(<SiteExamplesUpload {...defaultProps} />);
      
      const testFile = createMockFile('test.png', 1024 * 1024);
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      // The component should call validateFile from the hook
      expect(mockValidateFile).toHaveBeenCalledWith(testFile);
    });
  });
});
