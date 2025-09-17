import React, { useCallback, useState } from 'react';
import { Upload, X, FileImage, Loader2, AlertCircle, CheckCircle, RotateCcw } from 'lucide-react';
import { useFileUpload } from '../../hooks/useFileUpload';

interface FileUploadProps {
  label: string;
  description?: string;
  accept?: string;
  maxSize?: number; // in MB
  onFileSelect: (file: File | null) => Promise<void> | void;
  currentFile?: File | null;
  size?: number; // Optional size prop to override currentFile.size
  className?: string;
  maxRetries?: number; // Maximum number of retry attempts
  retryDelay?: number; // Delay between retries in ms
  storagePath?: string; // Firebase Storage path for uploads
}

export function FileUpload({
  label,
  description,
  accept = "image/*",
  maxSize = 2,
  onFileSelect,
  currentFile,
  size,
  className = "",
  maxRetries = 3,
  retryDelay = 1000,
  storagePath = 'uploads'
}: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  
  const { uploadState, uploadFile, retryUpload, resetUpload, validateFile } = useFileUpload({
    maxSize: maxSize * 1024 * 1024, // Convert MB to bytes
    maxRetries,
    retryDelay,
    onSuccess: (downloadUrl, file) => {
      onFileSelect(file);
    },
    onError: (error, file) => {
      console.error('Upload failed:', error);
    }
  });


  const handleFileUpload = useCallback(async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      return;
    }

    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name}`;
    const fullStoragePath = `${storagePath}/${fileName}`;
    
    await uploadFile(file, fullStoragePath);
  }, [validateFile, uploadFile, storagePath]);

  const handleFile = useCallback((file: File) => {
    handleFileUpload(file);
  }, [handleFileUpload]);

  const handleRetry = useCallback(() => {
    retryUpload();
  }, [retryUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleRemoveFile = useCallback(() => {
    resetUpload();
    onFileSelect(null);
  }, [resetUpload, onFileSelect]);


  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderUploadState = () => {
    const isUploading = uploadState.state === 'uploading' || uploadState.state === 'retrying';
    const isError = uploadState.state === 'error';
    const isSuccess = uploadState.state === 'success';

    if (currentFile && !isUploading && !isError && !isSuccess) {
      // File selected state (normal) with preview
      return (
        <div className="border-2 border-white/20 rounded-lg p-6 bg-white/5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {uploadState.previewUrl ? (
                <img 
                  src={uploadState.previewUrl} 
                  alt="File preview" 
                  className="w-12 h-12 object-cover rounded-lg bg-white/10"
                />
              ) : (
                <FileImage className="w-8 h-8 text-blue-400" />
              )}
              <div>
                <p className="text-white font-medium">{currentFile.name}</p>
                <p className="text-white/60 text-sm">{formatFileSize(size ?? currentFile.size)}</p>
              </div>
            </div>
            <button
              onClick={handleRemoveFile}
              className="p-1 hover:bg-white/10 rounded-full transition-colors duration-200"
              aria-label="Remove file"
            >
              <X className="w-5 h-5 text-white/70 hover:text-white" />
            </button>
          </div>
        </div>
      );
    }

    if (isUploading) {
      // Upload in progress
      return (
        <div className="border-2 border-blue-400 rounded-lg p-6 bg-blue-500/10 backdrop-blur-sm">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 text-blue-400 animate-spin mb-3" />
            <p className="text-white font-medium mb-2">
              {uploadState.state === 'retrying' ? 'Retrying upload...' : 'Uploading...'}
            </p>
            <div className="w-full bg-white/20 rounded-full h-2 mb-2">
              <div 
                className="bg-blue-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadState.progress}%` }}
                role="progressbar"
                aria-valuenow={uploadState.progress}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
            <p className="text-white/60 text-sm">{Math.round(uploadState.progress)}%</p>
            {uploadState.state === 'retrying' && (
              <p className="text-yellow-400 text-sm mt-2">
                {uploadState.error}
              </p>
            )}
          </div>
        </div>
      );
    }

    if (isSuccess) {
      // Upload successful
      return (
        <div className="border-2 border-green-400 rounded-lg p-6 bg-green-500/10 backdrop-blur-sm">
          <div className="flex items-center justify-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-400" />
            <div className="text-center">
              <p className="text-white font-medium">Upload successful!</p>
              <p className="text-white/60 text-sm">File uploaded successfully</p>
            </div>
          </div>
        </div>
      );
    }

    if (isError) {
      // Upload failed
      return (
        <div className="border-2 border-red-400 rounded-lg p-6 bg-red-500/10 backdrop-blur-sm">
          <div className="text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-400 mb-3" />
            <p className="text-red-400 font-medium mb-2">Upload failed</p>
            <p className="text-red-300 text-sm mb-4">{uploadState.error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors duration-200"
            >
              <RotateCcw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        </div>
      );
    }

    // Default upload area
    return (
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer
          ${isDragOver 
            ? 'border-blue-400 bg-blue-500/10' 
            : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10'
          }
          backdrop-blur-sm
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById(`file-input-${label}`)?.click()}
      >
        <input
          id={`file-input-${label}`}
          type="file"
          accept={accept}
          onChange={handleFileInput}
          className="hidden"
        />
        
        <Upload className="mx-auto h-12 w-12 mb-4 text-white/70" />
        
        <p className="text-sm mb-2 text-white/70">
          {isDragOver 
            ? 'Drop your file here' 
            : 'Click to upload or drag and drop'
          }
        </p>
        
        {description && (
          <p className="text-xs text-white/50">
            {description}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className={className}>
      <label htmlFor={`file-input-${label}`} className="block text-sm font-medium text-white mb-2">
        {label}
      </label>

      {renderUploadState()}

      {/* Status announcements for screen readers */}
      {uploadState.state === 'uploading' && (
        <div role="status" className="sr-only">
          Uploading file, {Math.round(uploadState.progress)}% complete
        </div>
      )}
      {uploadState.state === 'success' && (
        <div role="status" className="sr-only">
          Upload successful
        </div>
      )}
      {uploadState.state === 'error' && (
        <div role="status" className="sr-only">
          Upload failed: {uploadState.error}
        </div>
      )}
    </div>
  );
}
