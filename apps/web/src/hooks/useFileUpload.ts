import { useState, useCallback, useRef, useEffect } from 'react';
import { ref, uploadBytesResumable, getDownloadURL, UploadTaskSnapshot } from 'firebase/storage';
import { storage } from '../lib/firebase';

export type UploadState = 'idle' | 'uploading' | 'success' | 'error' | 'retrying';

export interface UploadStatus {
  state: UploadState;
  progress: number;
  error: string | null;
  retryCount: number;
  currentFile: File | null;
  previewUrl: string | null;
}

export interface UseFileUploadOptions {
  maxSize?: number; // in bytes
  maxRetries?: number;
  retryDelay?: number; // in milliseconds
  onSuccess?: (downloadUrl: string, file: File) => void;
  onError?: (error: Error, file: File) => void;
}

export interface UseFileUploadReturn {
  uploadState: UploadStatus;
  uploadFile: (file: File, storagePath: string) => Promise<void>;
  retryUpload: () => Promise<void>;
  resetUpload: () => void;
  validateFile: (file: File) => string | null;
}

export function useFileUpload(options: UseFileUploadOptions = {}): UseFileUploadReturn {
  const {
    maxSize = 2 * 1024 * 1024, // 2MB default
    maxRetries = 3,
    retryDelay = 1000,
    onSuccess,
    onError,
  } = options;

  const [uploadState, setUploadState] = useState<UploadStatus>({
    state: 'idle',
    progress: 0,
    error: null,
    retryCount: 0,
    currentFile: null,
    previewUrl: null,
  });

  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentUploadRef = useRef<{ file: File; path: string } | null>(null);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
    if (uploadState.previewUrl && uploadState.previewUrl.startsWith('blob:') && typeof URL !== 'undefined' && URL.revokeObjectURL) {
      URL.revokeObjectURL(uploadState.previewUrl);
    }
  }, [uploadState.previewUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const validateFile = useCallback((file: File): string | null => {
    // Check file size
    if (file.size > maxSize) {
      const maxSizeMB = Math.round(maxSize / (1024 * 1024));
      return `File size must be less than ${maxSizeMB}MB`;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      return 'Only image files are allowed';
    }

    return null;
  }, [maxSize]);

  const getErrorMessage = useCallback((error: Error): string => {
    const message = error.message.toLowerCase();
    
    if (message.includes('storage/unauthorized')) {
      return 'You are not authorized to upload files. Please check your permissions.';
    }
    if (message.includes('storage/quota-exceeded')) {
      return 'Storage quota exceeded. Please contact support.';
    }
    if (message.includes('storage/object-not-found')) {
      return 'File not found. Please try uploading again.';
    }
    if (message.includes('network') || message.includes('fetch')) {
      return 'Network error. Please check your connection and try again.';
    }
    if (message.includes('timeout')) {
      return 'Upload timed out. Please try again.';
    }
    
    return `Upload failed: ${error.message}`;
  }, []);

  const uploadFile = useCallback(async (file: File, storagePath: string, isRetry = false): Promise<void> => {
    // Validate file
    const validationError = validateFile(file);
    if (validationError) {
      setUploadState(prev => ({
        ...prev,
        state: 'error',
        error: validationError,
        currentFile: file,
      }));
      return;
    }

    try {
      setUploadState(prev => ({
        ...prev,
        state: isRetry ? 'retrying' : 'uploading',
        progress: 0,
        error: null,
        currentFile: file,
        previewUrl: prev.previewUrl || (typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : null), // Create preview URL
      }));

      currentUploadRef.current = { file, path: storagePath };

      // Create storage reference
      const storageRef = ref(storage, storagePath);

      // Upload file with progress tracking
      const uploadTask = uploadBytesResumable(storageRef, file);

      // Set up progress tracking
      uploadTask.on('state_changed', 
        (snapshot: UploadTaskSnapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadState(prev => ({ ...prev, progress }));
        },
        (error) => {
          console.error('Upload error:', error);
          throw error;
        }
      );

      await uploadTask;

      // Get download URL
      const downloadUrl = await getDownloadURL(storageRef);

      setUploadState(prev => ({
        ...prev,
        state: 'success',
        progress: 100,
        error: null,
        retryCount: 0,
        previewUrl: downloadUrl, // Use the actual download URL
      }));

      onSuccess?.(downloadUrl, file);

    } catch (error) {
      const errorMessage = error instanceof Error ? error : new Error('Upload failed');
      const userFriendlyMessage = getErrorMessage(errorMessage);
      
      if (uploadState.retryCount < maxRetries) {
        // Retry with exponential backoff
        const delay = retryDelay * Math.pow(2, uploadState.retryCount);
        
        setUploadState(prev => ({
          ...prev,
          state: 'retrying',
          error: `Retrying... (${prev.retryCount + 1}/${maxRetries})`,
          retryCount: prev.retryCount + 1,
        }));

        retryTimeoutRef.current = setTimeout(() => {
          uploadFile(file, storagePath, true);
        }, delay);
      } else {
        // Max retries reached
        setUploadState(prev => ({
          ...prev,
          state: 'error',
          error: `Upload failed after ${maxRetries} attempts. ${userFriendlyMessage}`,
          retryCount: 0,
        }));

        onError?.(errorMessage, file);
      }
    }
  }, [validateFile, getErrorMessage, maxRetries, retryDelay, uploadState.retryCount, onSuccess, onError]);

  const retryUpload = useCallback(async (): Promise<void> => {
    if (currentUploadRef.current) {
      setUploadState(prev => ({ ...prev, retryCount: 0 }));
      await uploadFile(currentUploadRef.current.file, currentUploadRef.current.path);
    }
  }, [uploadFile]);

  const resetUpload = useCallback(() => {
    cleanup();
    setUploadState({
      state: 'idle',
      progress: 0,
      error: null,
      retryCount: 0,
      currentFile: null,
      previewUrl: null,
    });
    currentUploadRef.current = null;
  }, [cleanup]);

  return {
    uploadState,
    uploadFile,
    retryUpload,
    resetUpload,
    validateFile,
  };
}
