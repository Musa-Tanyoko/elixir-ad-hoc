import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, Image, AlertCircle } from 'lucide-react';
import { SiteExample } from '../../types/wizard';
import { useFileUpload } from '../../hooks/useFileUpload';

interface SiteExamplesUploadProps {
  label: string;
  description?: string;
  siteExamples: SiteExample[];
  onChange: (siteExamples: SiteExample[]) => void;
  maxFiles?: number;
  maxSizeBytes?: number;
  error?: string;
  warning?: string;
}

export function SiteExamplesUpload({
  label,
  description,
  siteExamples,
  onChange,
  maxFiles = 3,
  maxSizeBytes = 5 * 1024 * 1024, // 5MB default
  error,
  warning,
}: SiteExamplesUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set());

  // Use the shared hook for upload functionality
  const { uploadState, uploadFile, retryUpload, validateFile } = useFileUpload({
    maxSize: maxSizeBytes,
    maxRetries: 2,
    onSuccess: (downloadUrl, file) => {
      console.log('Upload success for:', file.name, 'URL:', downloadUrl);
      // Handle successful upload - create SiteExample object
      const siteExample: SiteExample = {
        id: `site-example-${Date.now()}-${Math.random()}`,
        file,
        url: downloadUrl, // Use the Firebase Storage URL instead of blob URL
        name: file.name,
        size: file.size,
        description: '',
      };
      
      onChange([...siteExamples, siteExample]);
      
      // Remove from uploading set
      setUploadingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(file.name);
        return newSet;
      });
    },
    onError: (error, file) => {
      console.error('Upload error for:', file.name, 'Error:', error);
      setUploadError(`Failed to upload ${file.name}: ${error.message}`);
      
      // Remove from uploading set
      setUploadingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(file.name);
        return newSet;
      });
    }
  });

  // Use upload state from hook for UI updates
  const isUploading = uploadState.state === 'uploading' || uploadState.state === 'retrying';
  const hasError = uploadState.state === 'error' || uploadError;
  const errorMessage = uploadState.error || uploadError;

  const handleFiles = useCallback(async (files: FileList) => {
    console.log('handleFiles called with:', files.length, 'files');
    setUploadError(null);

    // Check if adding these files would exceed the limit
    if (siteExamples.length + files.length > maxFiles) {
      console.log('File limit exceeded');
      setUploadError(`Maximum ${maxFiles} images allowed`);
      return;
    }

    // Process each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      console.log('Processing file:', file.name, 'size:', file.size);

      // Validate file using the shared hook
      const validationError = validateFile(file);
      if (validationError) {
        console.log('Validation error:', validationError);
        setUploadError(`${file.name}: ${validationError}`);
        continue;
      }

      // Add to uploading set
      setUploadingFiles(prev => new Set(prev).add(file.name));
      console.log('Added to uploading set:', file.name);

      // Upload file using the shared hook
      const timestamp = Date.now();
      const fileName = `${timestamp}-${file.name}`;
      const storagePath = `site-examples/${fileName}`;
      
      console.log('Starting upload for:', file.name, 'to path:', storagePath);
      try {
        await uploadFile(file, storagePath);
        console.log('Upload completed successfully for:', file.name);
      } catch (error) {
        console.error('Upload error for', file.name, ':', error);
        // Remove from uploading set on error
        setUploadingFiles(prev => {
          const newSet = new Set(prev);
          newSet.delete(file.name);
          return newSet;
        });
      }
    }
  }, [siteExamples.length, maxFiles, validateFile, uploadFile]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('handleInputChange called with files:', e.target.files?.length || 0);
    
    if (e.target.files && e.target.files.length > 0) {
      console.log('Processing files:', Array.from(e.target.files).map(f => f.name));
      await handleFiles(e.target.files);
    }
    
    // Reset the input value to allow re-selecting the same file
    // This must be done after processing the files
    setTimeout(() => {
      if (fileInputRef.current) {
        console.log('Resetting file input value');
        fileInputRef.current.value = '';
      }
    }, 0);
  };

  const handleRemove = useCallback((id: string) => {
    const updatedExamples = siteExamples.filter((example) => {
      if (example.id === id) {
        // Clean up blob URLs if they exist (for backward compatibility)
        if (example.url.startsWith('blob:')) {
          URL.revokeObjectURL(example.url);
        }
        return false;
      }
      return true;
    });
    onChange(updatedExamples);
    setUploadError(null);
  }, [siteExamples, onChange]);

  const handleDescriptionChange = (id: string, description: string) => {
    const updatedExamples = siteExamples.map((example) =>
      example.id === id ? { ...example, description } : example
    );
    onChange(updatedExamples);
  };

  const canAddMore = siteExamples.length + uploadingFiles.size < maxFiles;

  return (
    <div>
      <label className="block text-sm font-medium text-white mb-2">
        {label} {siteExamples.length < 1 && "*"}
      </label>
      {description && (
        <p className="text-sm text-white/70 mb-4">{description}</p>
      )}

      {/* Upload Area */}
      {canAddMore && (
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer ${
            dragActive
              ? 'border-blue-400 bg-blue-500/10'
              : error || uploadError
              ? 'border-red-400 bg-red-500/5'
              : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <div className="flex flex-col items-center">
            <Upload className="w-12 h-12 text-white/40 mb-4" />
            <p className="text-white/70 mb-2">
              <span className="font-medium text-blue-400">Click to browse</span> or drag and drop
            </p>
            <p className="text-sm text-white/50">
              PNG, JPG up to {Math.round(maxSizeBytes / 1024 / 1024)}MB each
            </p>
            <p className="text-xs text-white/40 mt-2">
              {siteExamples.length} of {maxFiles} images uploaded
              {uploadingFiles.size > 0 && ` (${uploadingFiles.size} uploading...)`}
            </p>
          </div>
        </div>
      )}

      {/* Error Messages */}
      {hasError && (
        <div className="mt-2 flex items-center text-red-400 text-sm">
          <AlertCircle size={16} className="mr-2" />
          {errorMessage}
          {uploadState.state === 'error' && uploadState.retryCount < 2 && (
            <button
              onClick={retryUpload}
              className="ml-2 px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded transition-colors duration-200"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Retry Status */}
      {uploadState.state === 'retrying' && (
        <div className="mt-2 flex items-center text-yellow-400 text-sm">
          <AlertCircle size={16} className="mr-2" />
          Retrying... ({uploadState.retryCount}/2)
        </div>
      )}

      {/* Progress Bar */}
      {isUploading && (
        <div className="mt-2">
          <div className="flex items-center justify-between text-sm text-white/70 mb-1">
            <span>Uploading {uploadState.currentFile?.name}...</span>
            <span>{Math.round(uploadState.progress)}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadState.progress}%` }}
              role="progressbar"
              aria-valuenow={uploadState.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      )}

      {warning && !error && !uploadError && (
        <div className="mt-2 text-yellow-400 text-sm">
          {warning}
        </div>
      )}

      {/* Image Gallery */}
      {siteExamples.length > 0 && (
        <div className="mt-6 space-y-4">
          <h4 className="text-sm font-medium text-white">Reference Images</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {siteExamples.map((example, index) => (
              <div
                key={example.id}
                className="bg-white/5 border border-white/10 rounded-lg p-4 backdrop-blur-sm"
              >
                <div className="relative mb-3">
                  <img
                    src={example.url}
                    alt={`Site example ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg bg-white/5"
                  />
                  <button
                    onClick={() => handleRemove(example.id)}
                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors duration-200"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center text-xs text-white/60">
                    <Image size={12} className="mr-1" />
                    <span className="truncate">{example.name}</span>
                  </div>
                  <input
                    type="text"
                    value={example.description || ''}
                    onChange={(e) => handleDescriptionChange(example.id, e.target.value)}
                    placeholder="Optional note about this example..."
                    className="w-full px-2 py-1 text-xs bg-white/10 border border-white/20 rounded text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Helper Text */}
      {siteExamples.length === 0 && (
        <div className="mt-4 p-3 bg-blue-500/10 rounded border border-blue-400/20">
          <p className="text-xs text-blue-400">
            💡 Upload 1-3 images of websites you admire for style, layout, or functionality reference
          </p>
        </div>
      )}
    </div>
  );
}
