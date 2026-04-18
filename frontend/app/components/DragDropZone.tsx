"use client";

import { useState, useRef } from 'react';
import { Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { uploadEmails } from '@/lib/api';
import { EmailRaw } from '@/lib/types';

interface Props {
  onEmailsUploaded: (emails: EmailRaw[]) => void;
  disabled?: boolean;
}

export function DragDropZone({ onEmailsUploaded, disabled = false }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    success: number;
    errors: { file: string; error: string }[];
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    await handleFiles(files);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    await handleFiles(files);
    // Reset input so same file can be uploaded again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;

    // Validate file types
    const validFiles = files.filter(f => {
      const ext = f.name.split('.').pop()?.toLowerCase();
      return ['eml', 'txt', 'md'].includes(ext || '');
    });

    if (validFiles.length === 0) {
      setUploadStatus({
        success: 0,
        errors: [{ file: 'All files', error: 'Only .eml, .txt, and .md files are supported' }],
      });
      return;
    }

    setIsLoading(true);
    setUploadStatus(null);

    try {
      const result = await uploadEmails(validFiles);
      onEmailsUploaded(result.emails);
      setUploadStatus({
        success: result.count,
        errors: result.errors,
      });
    } catch (error) {
      setUploadStatus({
        success: 0,
        errors: [
          {
            file: 'Upload',
            error: error instanceof Error ? error.message : 'Failed to upload files',
          },
        ],
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Drag and Drop Zone */}
      <div
        className={`relative rounded-2xl border-2 border-dashed transition-all ${
          isDragging
            ? 'border-accent bg-accent/5'
            : 'border-border hover:border-accent/50 hover:bg-accent/2'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        style={{
          background: isDragging ? 'var(--accent-soft)' : 'var(--bg-surface)',
          borderColor: isDragging ? 'var(--accent)' : 'var(--border)',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".eml,.txt,.md"
          onChange={handleFileSelect}
          disabled={disabled || isLoading}
          className="hidden"
        />

        <div className="p-12 text-center">
          <div className="flex justify-center mb-4">
            <div
              className="p-3 rounded-xl"
              style={{ background: 'var(--accent-soft)' }}
            >
              <Upload className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            </div>
          </div>

          <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
            {isLoading ? 'Uploading...' : 'Drop email files here'}
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            or click to browse (.eml, .txt, or .md files)
          </p>

          {isLoading && (
            <div className="mt-4">
              <div className="inline-block">
                <div className="animate-spin">
                  <div
                    className="w-4 h-4 rounded-full border-2 border-transparent"
                    style={{
                      borderTopColor: 'var(--accent)',
                      borderRightColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Upload Status */}
      {uploadStatus && (
        <div className="space-y-2">
          {uploadStatus.success > 0 && (
            <div
              className="rounded-lg p-3 flex items-start gap-2"
              style={{ background: '#10b98120', border: '1px solid #10b981' }}
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#10b981' }} />
              <div>
                <p className="text-xs font-medium" style={{ color: '#10b981' }}>
                  Successfully uploaded {uploadStatus.success} file{uploadStatus.success !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )}

          {uploadStatus.errors.length > 0 && (
            <div className="space-y-1">
              {uploadStatus.errors.map((err, i) => (
                <div
                  key={i}
                  className="rounded-lg p-3 flex items-start gap-2"
                  style={{ background: '#ef444420', border: '1px solid #ef4444' }}
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#ef4444' }} />
                  <div>
                    <p className="text-xs font-medium" style={{ color: '#ef4444' }}>
                      {err.file}:
                    </p>
                    <p className="text-xs" style={{ color: '#ef4444' }}>
                      {err.error}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
