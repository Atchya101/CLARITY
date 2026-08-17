/**
 * LoadingState Component
 *
 * Accessible loading indicator with customizable message.
 */
export default function LoadingState({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="state-container state-container--loading" role="status" aria-live="polite">
      <div className="state-container__spinner" aria-hidden="true" />
      <p className="state-container__message">{message}</p>
    </div>
  );
}
