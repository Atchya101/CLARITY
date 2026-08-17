'use client';

type UploadState = 'uploading' | 'processing' | 'extracting' | 'complete';

interface UploadProgressProps {
  state: UploadState;
  fileName: string;
}

const STAGES: Record<UploadState, { label: string; description: string; progress: number }> = {
  uploading: {
    label: 'Uploading',
    description: 'Securely uploading your report…',
    progress: 25,
  },
  processing: {
    label: 'Processing',
    description: 'Preparing your document for analysis…',
    progress: 50,
  },
  extracting: {
    label: 'Extracting',
    description: 'Identifying laboratory values…',
    progress: 75,
  },
  complete: {
    label: 'Complete',
    description: 'Your report is ready to view.',
    progress: 100,
  },
};

/**
 * UploadProgress Component
 *
 * Visual progress indicator for the upload/extraction pipeline.
 * Shows current stage and animated progress bar.
 */
export default function UploadProgress({ state, fileName }: UploadProgressProps) {
  const stage = STAGES[state];

  return (
    <div className="upload-progress" role="status" aria-live="polite">
      <div className="upload-progress__icon" aria-hidden="true">
        {state === 'complete' ? (
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="20" stroke="var(--color-normal-flag)" strokeWidth="2" />
            <path
              d="M16 24L22 30L34 18"
              stroke="var(--color-normal-flag)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <div className="upload-progress__spinner" />
        )}
      </div>

      <p className="upload-progress__filename font-mono">{fileName}</p>
      <p className="upload-progress__label font-display">{stage.label}</p>
      <p className="upload-progress__description">{stage.description}</p>

      <div
        className="upload-progress__bar"
        role="progressbar"
        aria-valuenow={stage.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Upload progress: ${stage.progress}%`}
      >
        <div
          className="upload-progress__bar-fill"
          style={{ width: `${stage.progress}%` }}
        />
      </div>

      <p className="upload-progress__percent font-mono">{stage.progress}%</p>
    </div>
  );
}
