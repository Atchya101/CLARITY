'use client';

import { ReportFlag } from '@/types';

interface StatusDotProps {
  flag: ReportFlag;
  /** Size in pixels */
  size?: number;
  /** Whether to show the text label alongside the dot */
  showLabel?: boolean;
}

const FLAG_CONFIG = {
  normal: {
    color: '#4C8C6B',
    label: 'Normal',
    ariaLabel: 'Result is within normal range',
  },
  borderline: {
    color: '#C99A2E',
    label: 'Borderline',
    ariaLabel: 'Result is near the boundary of the reference range',
  },
  out_of_range: {
    color: '#A8443A',
    label: 'Out of range',
    ariaLabel: 'Result is outside the expected reference range',
  },
} as const;

/**
 * StatusDot Component
 *
 * Visual indicator for lab value status (normal, borderline, out_of_range).
 * Includes accessible text for screen readers — never relies solely on color.
 */
export default function StatusDot({ flag, size = 10, showLabel = false }: StatusDotProps) {
  const config = FLAG_CONFIG[flag];

  return (
    <span className="status-dot-wrapper" role="status" aria-label={config.ariaLabel}>
      <span
        className="status-dot"
        style={{
          width: size,
          height: size,
          backgroundColor: config.color,
          borderRadius: '50%',
          display: 'inline-block',
          flexShrink: 0,
        }}
        aria-hidden="true"
      />
      {showLabel && (
        <span
          className="status-dot-label font-mono text-xs ml-2"
          style={{ color: config.color }}
        >
          {config.label}
        </span>
      )}
      {/* Screen reader only text when label is not shown */}
      {!showLabel && (
        <span className="sr-only">{config.label}</span>
      )}
    </span>
  );
}
