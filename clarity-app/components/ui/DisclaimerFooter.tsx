/**
 * DisclaimerFooter Component
 *
 * Persistent medical disclaimer for report and diet pages.
 * Visually noticeable but not alarming.
 */
export default function DisclaimerFooter() {
  return (
    <div className="disclaimer-footer" role="contentinfo" aria-label="Medical disclaimer">
      <div className="disclaimer-footer__inner">
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          className="disclaimer-footer__icon"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 6V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="14" r="0.75" fill="currentColor" />
        </svg>
        <p className="disclaimer-footer__text">
          This is general health education, not a medical diagnosis or personalized treatment plan.
          Consult a doctor or registered dietitian.
        </p>
      </div>
    </div>
  );
}
