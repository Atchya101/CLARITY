'use client';

import { useCallback, useState, useRef } from 'react';
import UploadProgress from './UploadProgress';

type UploadState = 'idle' | 'staged' | 'uploading' | 'processing' | 'extracting' | 'complete' | 'error';

interface ReportUploaderProps {
  onComplete: (reportId: string) => void;
}

const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * ReportUploader Component
 *
 * Polished drag-and-drop + click-to-browse file upload interface.
 * Handles file validation, upload, and extraction pipeline.
 *
 * States: Idle → Uploading → Processing → Extracting → Complete → Error
 */
export default function ReportUploader({ onComplete }: ReportUploaderProps) {
  const [state, setState] = useState<UploadState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return 'Unsupported file type. Please upload a PDF, PNG, or JPEG file.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File is too large. Maximum file size is 10MB.';
    }
    return null;
  };

  const stageFile = (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setState('error');
      return;
    }

    setFileName(file.name);
    setStagedFile(file);
    setError(null);
    setState('staged');
  };

  const handleProcess = async () => {
    if (!stagedFile) return;

    try {
      // Stage 1: Uploading
      setState('uploading');

      const formData = new FormData();
      formData.append('file', stagedFile);

      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData,
      });

      // Stage 2: Processing
      setState('processing');

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment and try again.');
        }

        throw new Error(data.error || `Upload failed (${response.status})`);
      }

      // Stage 3: Extracting
      setState('extracting');

      const data = await response.json();

      // Stage 4: Complete
      setState('complete');

      // Brief delay to show completion state
      setTimeout(() => {
        onComplete(data.reportId);
      }, 1000);
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      stageFile(file);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      stageFile(file);
    }
  };

  const handleReset = () => {
    setState('idle');
    setError(null);
    setFileName(null);
    setStagedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (state !== 'idle' && state !== 'error' && state !== 'staged') {
    return (
      <UploadProgress
        state={state}
        fileName={fileName || ''}
      />
    );
  }

  return (
    <div className="report-uploader">
      {(state === 'idle' || state === 'error') && (
        <div
          className={`report-uploader__dropzone ${isDragging ? 'report-uploader__dropzone--active' : ''} ${state === 'error' ? 'report-uploader__dropzone--error' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        aria-label="Upload area. Drag and drop a file or click to browse."
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={handleFileSelect}
          className="sr-only"
          aria-label="Select file to upload"
          id="file-upload"
        />

        <div className="report-uploader__icon" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <path
              d="M24 32V16M24 16L18 22M24 16L30 22"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 32V36C8 38.2091 9.79086 40 12 40H36C38.2091 40 40 38.2091 40 36V32"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className="report-uploader__title font-display">
          {isDragging ? 'Drop your report here' : 'Upload your report'}
        </p>
        <p className="report-uploader__subtitle">
          Drag and drop a PDF or image, or click to browse
        </p>
        <p className="report-uploader__hint">
          Supported: PDF, PNG, JPEG · Max 10MB
        </p>
      </div>
      )}

      {state === 'staged' && (
        <div className="report-uploader__dropzone report-uploader__dropzone--staged" style={{ padding: '3rem 2rem', textAlign: 'center', border: '1px solid rgba(22,38,31,0.1)', borderRadius: '8px', backgroundColor: '#fff' }}>
          <div style={{ marginBottom: '1rem', color: 'var(--color-primary)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ margin: '0 auto' }}>
              <path d="M13 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V9L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="font-display" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Ready to process</p>
          <p style={{ color: 'var(--color-ink-soft)', marginBottom: '2rem' }}>{fileName}</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={handleReset} className="btn btn--secondary">Cancel</button>
            <button onClick={handleProcess} className="btn btn--primary">Process Document</button>
          </div>
        </div>
      )}

      {state === 'error' && error && (
        <div className="report-uploader__error" role="alert">
          <p>{error}</p>
          <button
            onClick={handleReset}
            className="report-uploader__retry-btn"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
