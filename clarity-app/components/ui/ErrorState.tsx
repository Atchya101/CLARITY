/**
 * ErrorState Component
 *
 * Displays user-friendly error messages.
 */
export default function ErrorState({
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="state-container state-container--error" role="alert">
      <div className="state-container__icon" aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="18" stroke="var(--color-out-of-range-flag)" strokeWidth="1.5" />
          <path d="M20 12V22" stroke="var(--color-out-of-range-flag)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="28" r="1.5" fill="var(--color-out-of-range-flag)" />
        </svg>
      </div>
      <h2 className="state-container__title font-display">{title}</h2>
      <p className="state-container__message">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="state-container__action">
          Try again
        </button>
      )}
    </div>
  );
}
