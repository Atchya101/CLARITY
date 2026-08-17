import Link from 'next/link';
import { Activity } from 'lucide-react';

/**
 * Footer Component
 *
 * Site footer with Clarity branding, navigation, safety disclaimer,
 * and privacy/security messaging.
 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <span className="site-footer__logo font-display flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Clarity
          </span>
          <p className="site-footer__tagline">
            Understand your lab reports with confidence.
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer navigation">
          <Link href="/" className="site-footer__link">Home</Link>
          <Link href="/upload" className="site-footer__link">Upload</Link>
          <Link href="/auth" className="site-footer__link">Sign in</Link>
        </nav>

        <div className="site-footer__security">
          <h4 className="site-footer__section-title">Security & Privacy</h4>
          <ul className="site-footer__list">
            <li>Private, encrypted file storage</li>
            <li>Row-level security on all data</li>
            <li>Files accessible via short-lived signed URLs only</li>
            <li>AI explanations cached — not regenerated unnecessarily</li>
          </ul>
        </div>
      </div>

      <div className="site-footer__disclaimer">
        <p>
          Clarity is a health education tool, not a medical device. It does not diagnose diseases,
          prescribe treatments, or replace professional medical advice. Always consult a doctor
          or registered dietitian for medical decisions.
        </p>
      </div>

      <div className="site-footer__copyright">
        <p>&copy; {new Date().getFullYear()} Clarity. All rights reserved.</p>
      </div>
    </footer>
  );
}
