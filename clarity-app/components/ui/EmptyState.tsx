/**
 * EmptyState Component
 *
 * Displays when no content is available.
 */
export default function EmptyState({
  title = 'Nothing here yet',
  message = 'Upload a report to get started.',
  actionLabel,
  onAction,
}: {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="state-container state-container--empty">
      <div className="state-container__icon" aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="6" y="8" width="28" height="24" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 18H26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M14 24H22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <h2 className="state-container__title font-display">{title}</h2>
      <p className="state-container__message">{message}</p>
      {actionLabel && onAction && (
        <button onClick={onAction} className="state-container__action">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
