'use client';

import { useState } from 'react';
import { ReportFlag, ExplanationSection } from '@/types';
import StatusDot from './StatusDot';
import ExplanationPanel from './ExplanationPanel';

interface ReportLineProps {
  testName: string;
  value: string | number;
  unit: string;
  refRangeLow: number | null;
  refRangeHigh: number | null;
  flag: ReportFlag;
  /** Pre-loaded explanation (optional) */
  explanation?: ExplanationSection | null;
  /** Whether this line is expandable */
  expandable?: boolean;
  /** Callback when expanded (for lazy loading explanation) */
  onExpand?: () => void;
}

/**
 * ReportLine Component
 *
 * The signature UI pattern of Clarity. Every laboratory value throughout
 * the entire application uses this component.
 *
 * Layout:
 *   Desktop: [Test Name]  [Value + Unit]  [Reference Range]  [Status Dot]
 *   Mobile:  Stacked layout with clear visual hierarchy
 *
 * Expandable variant shows ExplanationPanel when clicked.
 */
export default function ReportLine({
  testName,
  value,
  unit,
  refRangeLow,
  refRangeHigh,
  flag,
  explanation,
  expandable = false,
  onExpand,
}: ReportLineProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const rangeDisplay = formatRange(refRangeLow, refRangeHigh, unit);

  const handleClick = () => {
    if (!expandable) return;
    if (!isExpanded && onExpand) {
      onExpand();
    }
    setIsExpanded(!isExpanded);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!expandable) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const Component = expandable ? 'button' : 'div';

  return (
    <div className="report-line-container">
      <Component
        className={`report-line ${expandable ? 'report-line--expandable' : ''} ${isExpanded ? 'report-line--expanded' : ''}`}
        onClick={expandable ? handleClick : undefined}
        onKeyDown={expandable ? handleKeyDown : undefined}
        aria-expanded={expandable ? isExpanded : undefined}
        aria-label={expandable ? `${testName}: ${value} ${unit}. ${flag.replace('_', ' ')}. Click to ${isExpanded ? 'collapse' : 'expand'} explanation.` : undefined}
        type={expandable ? 'button' : undefined}
      >
        {/* Desktop layout */}
        <div className="report-line__content">
          <span className="report-line__test-name">{testName}</span>
          <span className="report-line__value">
            <span className="report-line__value-number">{value}</span>
            <span className="report-line__value-unit">{unit}</span>
          </span>
          <span className="report-line__range">{rangeDisplay}</span>
          <span className="report-line__status">
            <StatusDot flag={flag} showLabel />
          </span>
        </div>

        {/* Expand indicator */}
        {expandable && (
          <span className="report-line__chevron" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className={`report-line__chevron-icon ${isExpanded ? 'report-line__chevron-icon--open' : ''}`}
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
      </Component>

      {/* Expandable explanation panel */}
      {expandable && isExpanded && (
        <ExplanationPanel
          testName={testName}
          explanation={explanation}
          flag={flag}
        />
      )}
    </div>
  );
}

function formatRange(low: number | null, high: number | null, unit: string): string {
  if (low !== null && high !== null) {
    return `${low}–${high} ${unit}`;
  }
  if (low !== null) {
    return `≥${low} ${unit}`;
  }
  if (high !== null) {
    return `≤${high} ${unit}`;
  }
  return '—';
}
