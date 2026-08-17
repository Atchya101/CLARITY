import { ReportFlag } from '@/types';
import StatusDot from './StatusDot';

interface ReportSummaryProps {
  originalFilename: string;
  uploadedAt: string;
  status: string;
  totalMarkers: number;
  normalCount: number;
  borderlineCount: number;
  outOfRangeCount: number;
}

/**
 * ReportSummary Component
 *
 * Report header showing filename, date, status, and marker counts.
 */
export default function ReportSummary({
  originalFilename,
  uploadedAt,
  status,
  totalMarkers,
  normalCount,
  borderlineCount,
  outOfRangeCount,
}: ReportSummaryProps) {
  const formattedDate = new Date(uploadedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="report-summary">
      <div className="report-summary__header">
        <div>
          <h1 className="report-summary__title font-display">{originalFilename}</h1>
          <p className="report-summary__meta">
            Uploaded {formattedDate} · {totalMarkers} markers extracted
          </p>
        </div>
        <div className="report-summary__status">
          <span className={`report-summary__status-badge report-summary__status-badge--${status}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>
      </div>

      <div className="report-summary__counts">
        <div className="report-summary__count-item">
          <StatusDot flag="normal" size={8} />
          <span className="report-summary__count-number font-mono">{normalCount}</span>
          <span className="report-summary__count-label">Normal</span>
        </div>
        <div className="report-summary__count-item">
          <StatusDot flag="borderline" size={8} />
          <span className="report-summary__count-number font-mono">{borderlineCount}</span>
          <span className="report-summary__count-label">Borderline</span>
        </div>
        <div className="report-summary__count-item">
          <StatusDot flag="out_of_range" size={8} />
          <span className="report-summary__count-number font-mono">{outOfRangeCount}</span>
          <span className="report-summary__count-label">Out of range</span>
        </div>
      </div>
    </div>
  );
}
