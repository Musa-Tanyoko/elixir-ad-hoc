import React, { useState } from 'react';
import { ArrowPathIcon, CloudArrowUpIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { DesignService } from '../../services/designTasks';

interface DesignUploaderProps {
    taskId: string;
    onUploadComplete?: () => void;
}

export function DesignUploader({ taskId, onUploadComplete }: DesignUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileUpload = async (file: File) => {
        try {
            setError(null);
            setUploading(true);

            // Validate file size (10MB limit)
            const MAX_SIZE = 10 * 1024 * 1024; // 10MB in bytes
            if (file.size > MAX_SIZE) {
                throw new Error('File size must be less than 10MB');
            }

            // Validate file type
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
            if (!allowedTypes.includes(file.type)) {
                throw new Error('Only images (JPG, PNG, GIF, WEBP) and PDF files are allowed');
            }

            // Verify task exists first
            const exists = await DesignService.verifyTaskExists(taskId);
            if (!exists) {
                throw new Error('Task not found. Please refresh the page.');
            }

            // Upload file
            await DesignService.uploadMockup(taskId, file);
            onUploadComplete?.();
        } catch (error) {
            console.error('Upload error:', error);
            setError(error instanceof Error ? error.message : 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="relative">
            <label className="cursor-pointer group-hover:scale-105 transition-transform">
                <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,image/jpeg,image/png,image/gif,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                            handleFileUpload(file);
                        }
                        e.target.value = '';
                    }}
                    disabled={uploading}
                />
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 transition-all duration-300 backdrop-blur-sm">
                    {uploading ? (
                        <>
                            <ArrowPathIcon className="w-5 h-5 text-white/80 animate-spin" />
                            <span className="text-sm text-white/80">Uploading...</span>
                        </>
                    ) : (
                        <>
                            <CloudArrowUpIcon className="w-5 h-5 text-white/80" />
                            <span className="text-sm text-white/80">Upload Mockup (Image/PDF)</span>
                        </>
                    )}
                </div>
            </label>

            {error && (
                <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                    <div className="flex items-center gap-2 text-rose-300">
                        <XCircleIcon className="w-5 h-5 flex-shrink-0" />
                        <span className="text-sm">{error}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
