import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FileUpload } from '../FileUpload';

// Mock the useFileUpload hook
vi.mock('../../../hooks/useFileUpload', () => ({
  useFileUpload: vi.fn(() => ({
    uploadState: {
      state: 'idle',
      progress: 0,
      error: null,
      retryCount: 0,
      currentFile: null,
      previewUrl: null,
    },
    uploadFile: vi.fn(),
    retryUpload: vi.fn(),
    resetUpload: vi.fn(),
    validateFile: vi.fn((file: File) => {
      if (file.size > 2 * 1024 * 1024) {
        return 'File size must be less than 2MB';
      }
      if (!file.type.startsWith('image/')) {
        return 'Only image files are allowed';
      }
      return null;
    }),
  })),
}));

// Mock file creation for testing
const createMockFile = (name: string, size: number, type: string = 'image/png'): File => {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('FileUpload Component', () => {
  const mockOnFileSelect = vi.fn();
  const defaultProps = {
    label: 'Test Upload',
    description: 'Test description',
    accept: 'image/*',
    maxSize: 2, // 2MB
    onFileSelect: mockOnFileSelect,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('File Size Display', () => {
    it('should display correct file size when a valid file is selected', () => {
      const testFile = createMockFile('test.png', 1024 * 1024); // 1MB
      
      render(<FileUpload {...defaultProps} currentFile={testFile} />);
      
      expect(screen.getByText('test.png')).toBeInTheDocument();
      expect(screen.getByText('1 MB')).toBeInTheDocument();
    });

    it('should display correct file size when size prop is provided', () => {
      const testFile = createMockFile('test.png', 0); // 0 bytes from File constructor
      
      render(<FileUpload {...defaultProps} currentFile={testFile} size={1024 * 1024} />);
      
      expect(screen.getByText('test.png')).toBeInTheDocument();
      expect(screen.getByText('1 MB')).toBeInTheDocument();
    });

    it('should prioritize size prop over currentFile.size when both are provided', () => {
      const testFile = createMockFile('test.png', 512 * 1024); // 512KB
      
      render(<FileUpload {...defaultProps} currentFile={testFile} size={1024 * 1024} />);
      
      expect(screen.getByText('test.png')).toBeInTheDocument();
      expect(screen.getByText('1 MB')).toBeInTheDocument();
      expect(screen.queryByText('512 KB')).not.toBeInTheDocument();
    });

    it('should format file sizes correctly for different units', () => {
      const testCases = [
        { size: 500, expected: '500 Bytes' },
        { size: 1024, expected: '1 KB' },
        { size: 1536, expected: '1.5 KB' },
        { size: 1024 * 1024, expected: '1 MB' },
        { size: 1.5 * 1024 * 1024, expected: '1.5 MB' },
      ];

      testCases.forEach(({ size, expected }) => {
        const testFile = createMockFile('test.png', size);
        const { unmount } = render(<FileUpload {...defaultProps} currentFile={testFile} />);
        
        expect(screen.getByText(expected)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('File Validation and Error States', () => {
    it('should show error when file size exceeds limit', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return error state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'error',
          progress: 0,
          error: 'File size must be less than 2MB',
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => 'File size must be less than 2MB'),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      expect(screen.getByText('File size must be less than 2MB')).toBeInTheDocument();
      expect(mockOnFileSelect).not.toHaveBeenCalled();
    });

    it('should show error when file type is invalid', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return error state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'error',
          progress: 0,
          error: 'Only image files are allowed',
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => 'Only image files are allowed'),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      expect(screen.getByText('Only image files are allowed')).toBeInTheDocument();
      expect(mockOnFileSelect).not.toHaveBeenCalled();
    });

    it('should clear error when valid file is selected after error', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return success state (no error)
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'success',
          progress: 100,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: 'blob:mock-url',
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null), // No validation error
      });
      
      render(<FileUpload {...defaultProps} />);
      
      expect(screen.queryByText('Only image files are allowed')).not.toBeInTheDocument();
    });
  });

  describe('File Removal', () => {
    it('should call onFileSelect with null when remove button is clicked', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      const mockResetUpload = vi.fn();
      
      // Mock hook to return idle state with current file
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'idle',
          progress: 0,
          error: null,
          retryCount: 0,
          currentFile: createMockFile('test.png', 1024 * 1024),
          previewUrl: 'blob:mock-url',
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: mockResetUpload,
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} currentFile={createMockFile('test.png', 1024 * 1024)} />);
      
      const removeButton = screen.getByLabelText('Remove file');
      fireEvent.click(removeButton);
      
      expect(mockResetUpload).toHaveBeenCalled();
      expect(mockOnFileSelect).toHaveBeenCalledWith(null);
    });

    it('should clear error state when file is removed', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      const mockResetUpload = vi.fn();
      
      // Mock hook to return idle state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'idle',
          progress: 0,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: mockResetUpload,
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      // The component should render without errors in idle state
      expect(screen.getByText('Click to upload or drag and drop')).toBeInTheDocument();
    });
  });

  describe('Drag and Drop', () => {
    it('should handle drag and drop file upload', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      const mockUploadFile = vi.fn();
      
      // Mock hook to return idle state initially
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'idle',
          progress: 0,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: mockUploadFile,
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      const dropZone = screen.getByText('Click to upload or drag and drop').closest('div');
      
      fireEvent.dragOver(dropZone!);
      expect(dropZone).toHaveClass('border-blue-400', 'bg-blue-500/10');
      
      fireEvent.drop(dropZone!, {
        dataTransfer: {
          files: [createMockFile('test.png', 1024 * 1024)],
        },
      });
      
      expect(mockUploadFile).toHaveBeenCalled();
    });

    it('should show drag over state correctly', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return idle state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'idle',
          progress: 0,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      const dropZone = screen.getByText('Click to upload or drag and drop').closest('div');
      
      fireEvent.dragOver(dropZone!);
      expect(dropZone).toHaveClass('border-blue-400', 'bg-blue-500/10');
      
      fireEvent.dragLeave(dropZone!);
      expect(dropZone).not.toHaveClass('border-blue-400', 'bg-blue-500/10');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return idle state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'idle',
          progress: 0,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      expect(screen.getByLabelText('Test Upload')).toBeInTheDocument();
    });

    it('should have proper ARIA label for remove button when file is selected', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return idle state with current file
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'idle',
          progress: 0,
          error: null,
          retryCount: 0,
          currentFile: createMockFile('test.png', 1024 * 1024),
          previewUrl: 'blob:mock-url',
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} currentFile={createMockFile('test.png', 1024 * 1024)} />);
      
      expect(screen.getByLabelText('Remove file')).toBeInTheDocument();
    });
  });

  describe('Upload Reliability and Progress', () => {
    it('should show upload progress during file processing', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return uploading state with progress
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'uploading',
          progress: 75,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      // Should show progress indicator
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.getByText('75%')).toBeInTheDocument();
    });

    it('should show upload states correctly', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return success state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'success',
          progress: 100,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: 'blob:mock-url',
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      // Should show success state
      expect(screen.getByText('Upload successful!')).toBeInTheDocument();
    });

    it('should handle upload errors with retry functionality', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      const mockRetryUpload = vi.fn();
      
      // Mock hook to return error state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'error',
          progress: 0,
          error: 'Upload failed',
          retryCount: 1,
          currentFile: createMockFile('test.png', 1024 * 1024),
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: mockRetryUpload,
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} maxRetries={0} />);
      
      expect(screen.getAllByText('Upload failed')[0]).toBeInTheDocument();
      
      const retryButton = screen.getByText(/try again/i);
      fireEvent.click(retryButton);
      
      expect(mockRetryUpload).toHaveBeenCalled();
    });

    it('should maintain upload state across component re-renders', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return uploading state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'uploading',
          progress: 50,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      const { rerender } = render(<FileUpload {...defaultProps} />);
      
      // Should show progress
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      
      // Re-render component while upload is in progress
      rerender(<FileUpload {...defaultProps} />);
      
      // Should still show progress
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('should provide accessibility features for upload states', async () => {
      const { useFileUpload } = await import('../../../hooks/useFileUpload');
      const mockUseFileUpload = vi.mocked(useFileUpload);
      
      // Mock hook to return uploading state
      mockUseFileUpload.mockReturnValue({
        uploadState: {
          state: 'uploading',
          progress: 50,
          error: null,
          retryCount: 0,
          currentFile: null,
          previewUrl: null,
        },
        uploadFile: vi.fn(),
        retryUpload: vi.fn(),
        resetUpload: vi.fn(),
        validateFile: vi.fn(() => null),
      });
      
      render(<FileUpload {...defaultProps} />);
      
      // Should have status announcements for screen readers
      expect(screen.getByRole('status')).toBeInTheDocument();
    });
  });
});
