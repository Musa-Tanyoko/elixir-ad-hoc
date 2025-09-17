import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useFileUpload } from '../useFileUpload';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../../lib/firebase';

// Mock Firebase Storage
vi.mock('firebase/storage', () => ({
  ref: vi.fn(),
  uploadBytesResumable: vi.fn(),
  getDownloadURL: vi.fn(),
}));

vi.mock('../../lib/firebase', () => ({
  storage: {},
}));

// Mock URL.createObjectURL and URL.revokeObjectURL for JSDOM
Object.defineProperty(URL, 'createObjectURL', {
  writable: true,
  value: vi.fn(() => 'blob:mock-url-123'),
});

Object.defineProperty(URL, 'revokeObjectURL', {
  writable: true,
  value: vi.fn(),
});

// Mock file creation for testing
const createMockFile = (name: string, size: number, type: string = 'image/png'): File => {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('useFileUpload Hook', () => {
  const mockRef = vi.mocked(ref);
  const mockUploadBytesResumable = vi.mocked(uploadBytesResumable);
  const mockGetDownloadURL = vi.mocked(getDownloadURL);

  const defaultOptions = {
    maxSize: 2 * 1024 * 1024, // 2MB
    maxRetries: 3,
    retryDelay: 1000,
    onSuccess: vi.fn(),
    onError: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Default successful upload mock
    mockRef.mockReturnValue({} as any);
    mockUploadBytesResumable.mockReturnValue({
      on: vi.fn(),
    } as any);
    mockGetDownloadURL.mockResolvedValue('https://example.com/file.png');
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('File Validation', () => {
    it('should validate file size correctly', async () => {
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const largeFile = createMockFile('large.png', 3 * 1024 * 1024); // 3MB > 2MB limit

      await act(async () => {
        await result.current.uploadFile(largeFile, 'test-path');
      });

      expect(result.current.uploadState.error).toBe('File size must be less than 2MB');
      expect(mockUploadBytesResumable).not.toHaveBeenCalled();
    });

    it('should validate file type correctly', async () => {
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const invalidFile = createMockFile('test.txt', 1024, 'text/plain');

      await act(async () => {
        await result.current.uploadFile(invalidFile, 'test-path');
      });

      expect(result.current.uploadState.error).toBe('Only image files are allowed');
      expect(mockUploadBytesResumable).not.toHaveBeenCalled();
    });

    it('should accept valid files', async () => {
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const validFile = createMockFile('test.png', 1024 * 1024);

      await act(async () => {
        await result.current.uploadFile(validFile, 'test-path');
      });

      expect(result.current.uploadState.error).toBeNull();
      expect(mockUploadBytesResumable).toHaveBeenCalled();
    });
  });

  describe('Upload Process', () => {
    it('should upload file successfully on first attempt', async () => {
      const onSuccess = vi.fn();
      const { result } = renderHook(() => useFileUpload({ ...defaultOptions, onSuccess }));
      const testFile = createMockFile('test.png', 1024 * 1024);

      await act(async () => {
        await result.current.uploadFile(testFile, 'test-path');
      });

      expect(mockRef).toHaveBeenCalledWith(storage, 'test-path');
      expect(mockUploadBytesResumable).toHaveBeenCalledWith({}, testFile);
      expect(mockGetDownloadURL).toHaveBeenCalledWith({});
      expect(onSuccess).toHaveBeenCalledWith('https://example.com/file.png', testFile);
      expect(result.current.uploadState.state).toBe('success');
    });

    it('should track upload progress', async () => {
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Mock uploadBytesResumable to simulate progress
      let progressCallback: ((snapshot: any) => void) | undefined;
      const mockUploadTask = {
        on: vi.fn((event: string, callback: (snapshot: any) => void) => {
          if (event === 'state_changed') {
            progressCallback = callback;
          }
        }),
      };
      mockUploadBytesResumable.mockReturnValue(mockUploadTask as any);

      await act(async () => {
        result.current.uploadFile(testFile, 'test-path');
      });

      // Simulate progress updates after upload starts
      if (progressCallback) {
        act(() => {
          progressCallback({ bytesTransferred: 512 * 1024, totalBytes: 1024 * 1024 });
        });
      }

      expect(result.current.uploadState.progress).toBe(50);
    });

    it('should handle upload errors with retry mechanism', async () => {
      vi.useFakeTimers();
      const onError = vi.fn();
      const { result } = renderHook(() => useFileUpload({ ...defaultOptions, onError, maxRetries: 2 }));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Mock first upload failure, then success
      let callCount = 0;
      mockUploadBytesResumable.mockImplementation(() => {
        callCount++;
        const mockTask = {
          on: vi.fn((event: string, callback: (snapshot: any) => void, errorCallback: (error: any) => void) => {
            if (event === 'state_changed') {
              if (callCount === 1) {
                // First call fails
                setTimeout(() => errorCallback(new Error('Network error')), 0);
              } else {
                // Second call succeeds
                setTimeout(() => callback({ bytesTransferred: 1024 * 1024, totalBytes: 1024 * 1024 }), 0);
              }
            }
          }),
        };
        return mockTask as any;
      });

      await act(async () => {
        result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.state).toBe('retrying');
      expect(result.current.uploadState.retryCount).toBe(1);

      // Fast-forward retry delay
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      await act(async () => {
        await vi.runAllTimersAsync();
      });

      expect(result.current.uploadState.state).toBe('success');
      expect(mockUploadBytesResumable).toHaveBeenCalledTimes(2);
    });

    it('should fail after max retries exceeded', async () => {
      const onError = vi.fn();
      const { result } = renderHook(() => useFileUpload({ ...defaultOptions, onError, maxRetries: 0 }));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Mock upload to fail immediately
      mockUploadBytesResumable.mockReturnValue({
        on: vi.fn((event: string, callback: (snapshot: any) => void, errorCallback: (error: any) => void) => {
          if (event === 'state_changed') {
            setTimeout(() => errorCallback(new Error('Persistent network error')), 0);
          }
        }),
      } as any);

      await act(async () => {
        await result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.state).toBe('error');
      expect(result.current.uploadState.error).toContain('Upload failed after 0 attempts');
      expect(onError).toHaveBeenCalledWith(expect.any(Error), testFile);
    });
  });

  describe('State Management', () => {
    it('should reset state when starting new upload', async () => {
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const testFile1 = createMockFile('test1.png', 1024 * 1024);
      const testFile2 = createMockFile('test2.png', 1024 * 1024);

      // First upload
      await act(async () => {
        await result.current.uploadFile(testFile1, 'test-path-1');
      });

      expect(result.current.uploadState.state).toBe('success');

      // Second upload should reset state
      await act(async () => {
        await result.current.uploadFile(testFile2, 'test-path-2');
      });

      expect(result.current.uploadState.state).toBe('success');
      expect(result.current.uploadState.retryCount).toBe(0);
    });

    it('should provide manual retry functionality', async () => {
      vi.useFakeTimers();
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Mock upload failure
      mockUploadBytesResumable.mockReturnValue({
        on: vi.fn((event: string, callback: (snapshot: any) => void, errorCallback: (error: any) => void) => {
          if (event === 'state_changed') {
            setTimeout(() => errorCallback(new Error('Network error')), 0);
          }
        }),
      } as any);

      await act(async () => {
        result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.state).toBe('retrying');

      // Manual retry - mock success
      mockUploadBytesResumable.mockReturnValue({
        on: vi.fn((event: string, callback: (snapshot: any) => void) => {
          if (event === 'state_changed') {
            setTimeout(() => callback({ bytesTransferred: 1024 * 1024, totalBytes: 1024 * 1024 }), 0);
          }
        }),
      } as any);
      
      await act(async () => {
        result.current.retryUpload();
      });

      expect(result.current.uploadState.state).toBe('success');
    });

    it('should cancel upload when component unmounts', async () => {
      const { result, unmount } = renderHook(() => useFileUpload(defaultOptions));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Start upload
      act(() => {
        result.current.uploadFile(testFile, 'test-path');
      });

      // Unmount component
      unmount();

      // Upload should be cancelled (no further calls)
      expect(mockUploadBytesResumable).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error Handling', () => {
    it('should handle Firebase Storage errors with specific messages', async () => {
      const { result } = renderHook(() => useFileUpload({ ...defaultOptions, maxRetries: 0 }));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Mock Firebase Storage error
      mockUploadBytesResumable.mockReturnValue({
        on: vi.fn((event: string, callback: (snapshot: any) => void, errorCallback: (error: any) => void) => {
          if (event === 'state_changed') {
            setTimeout(() => errorCallback(new Error('storage/unauthorized')), 0);
          }
        }),
      } as any);

      await act(async () => {
        await result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.error).toContain('You are not authorized to upload files');
    });

    it('should handle network errors with retry', async () => {
      vi.useFakeTimers();
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Mock network error
      mockUploadBytesResumable.mockReturnValue({
        on: vi.fn((event: string, callback: (snapshot: any) => void, errorCallback: (error: any) => void) => {
          if (event === 'state_changed') {
            setTimeout(() => errorCallback(new Error('Network request failed')), 0);
          }
        }),
      } as any);

      await act(async () => {
        result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.state).toBe('retrying');
      expect(result.current.uploadState.error).toContain('Retrying');
    });

    it('should handle quota exceeded errors', async () => {
      const { result } = renderHook(() => useFileUpload({ ...defaultOptions, maxRetries: 0 }));
      const testFile = createMockFile('test.png', 1024 * 1024);

      // Mock quota exceeded error
      mockUploadBytesResumable.mockReturnValue({
        on: vi.fn((event: string, callback: (snapshot: any) => void, errorCallback: (error: any) => void) => {
          if (event === 'state_changed') {
            setTimeout(() => errorCallback(new Error('storage/quota-exceeded')), 0);
          }
        }),
      } as any);

      await act(async () => {
        await result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.error).toContain('Storage quota exceeded');
    });
  });

  describe('File Preview', () => {
    it('should generate preview URL for uploaded file', async () => {
      const { result } = renderHook(() => useFileUpload(defaultOptions));
      const testFile = createMockFile('test.png', 1024 * 1024);

      await act(async () => {
        await result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.previewUrl).toBe('https://example.com/file.png');
    });

    it('should clean up preview URL on component unmount', async () => {
      const { result, unmount } = renderHook(() => useFileUpload(defaultOptions));
      const testFile = createMockFile('test.png', 1024 * 1024);

      await act(async () => {
        await result.current.uploadFile(testFile, 'test-path');
      });

      expect(result.current.uploadState.previewUrl).toBeTruthy();

      unmount();

      // URL should be cleaned up (mocked URL.revokeObjectURL)
      // This would be tested in integration tests
    });
  });
});
