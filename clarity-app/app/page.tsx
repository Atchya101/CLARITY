import Link from 'next/link';
import type { Metadata } from 'next';
import LandingSampleReport from '@/components/landing/LandingSampleReport';

export const metadata: Metadata = {
  description:
    'Upload your laboratory report, understand your results in plain language, and explore education-focused diet guidance based on predefined nutrition rules.',
};

export default function LandingPage() {
  return (
    <main>
      {/* ─── Hero ──────────────────────────────────────────────────────── */}
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero__inner">
          <div className="hero__content">
            <p className="hero__eyebrow">Medical Report Education</p>
            <h1 id="hero-heading" className="hero__title font-display">
              Upload your report.<br />
              Understand your results.<br />
              Make more informed<br />
              everyday choices.
            </h1>
            <p className="hero__subtitle">
              Clarity extracts and explains your lab values in plain language,
              then provides education-focused dietary guidance — without ever
              claiming to diagnose or prescribe.
            </p>
            <div className="hero__actions">
              <Link href="/upload" className="btn btn--primary" id="hero-upload-cta">
                Upload a report
              </Link>
              <a href="#how-it-works" className="btn btn--secondary" id="hero-learn-cta">
                See how it works
              </a>
            </div>
          </div>
          <div className="hero__visual" aria-hidden="true">
            <div className="hero__report-card">
              <div className="hero__report-header">
                <span className="hero__report-dot hero__report-dot--normal" />
                <span className="hero__report-dot hero__report-dot--borderline" />
                <span className="hero__report-dot hero__report-dot--out-of-range" />
              </div>
              <div className="hero__report-lines">
                <div className="hero__report-line" />
                <div className="hero__report-line hero__report-line--short" />
                <div className="hero__report-line" />
                <div className="hero__report-line hero__report-line--medium" />
                <div className="hero__report-line hero__report-line--short" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── How It Works ──────────────────────────────────────────────── */}
      <section className="how-it-works" id="how-it-works" aria-labelledby="hiw-heading">
        <div className="how-it-works__inner">
          <h2 id="hiw-heading" className="section-heading font-display">How it works</h2>

          <div className="how-it-works__steps">
            <div className="how-it-works__step">
              <span className="how-it-works__step-number font-mono">01</span>
              <h3 className="how-it-works__step-title font-display">Upload</h3>
              <p className="how-it-works__step-desc">
                Upload your PDF or lab report image. Your file is stored privately
                and never shared.
              </p>
            </div>

            <div className="how-it-works__step">
              <span className="how-it-works__step-number font-mono">02</span>
              <h3 className="how-it-works__step-title font-display">Understand</h3>
              <p className="how-it-works__step-desc">
                Clarity extracts and explains the values in plain language —
                clearly marking what&apos;s normal, borderline, or out of range.
              </p>
            </div>

            <div className="how-it-works__step">
              <span className="how-it-works__step-number font-mono">03</span>
              <h3 className="how-it-works__step-title font-display">Explore</h3>
              <p className="how-it-works__step-desc">
                Review education-focused diet guidance based on predefined
                nutrition rules, personalized to your profile.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Sample Report ─────────────────────────────────────────────── */}
      <section className="sample-report" aria-labelledby="sample-heading">
        <div className="sample-report__inner">
          <h2 id="sample-heading" className="section-heading font-display">
            See Clarity in action
          </h2>
          <p className="section-subheading">
            Here&apos;s what your report looks like inside Clarity. Click on any
            value to see its explanation.
          </p>

          <div className="sample-report__paper">
            <LandingSampleReport />
          </div>
        </div>
      </section>

      {/* ─── Diet Guidance ─────────────────────────────────────────────── */}
      <section className="diet-section" aria-labelledby="diet-heading">
        <div className="diet-section__inner">
          <h2 id="diet-heading" className="section-heading font-display">
            Educational diet guidance
          </h2>
          <p className="section-subheading">
            Based on your flagged markers, Clarity matches predefined nutrition
            rules and presents them in a personalized format.
          </p>

          <div className="diet-section__cards">
            <div className="diet-section__card">
              <h3 className="diet-section__card-title font-display">Rule-based facts</h3>
              <p className="diet-section__card-desc">
                Every food suggestion comes from an explicit, predefined
                nutrition rule — never from AI invention.
              </p>
            </div>
            <div className="diet-section__card">
              <h3 className="diet-section__card-title font-display">Profile-aware</h3>
              <p className="diet-section__card-desc">
                Respects your allergies, dietary preferences, and conditions.
                Never recommends foods you&apos;ve flagged.
              </p>
            </div>
            <div className="diet-section__card">
              <h3 className="diet-section__card-title font-display">Safety guardrails</h3>
              <p className="diet-section__card-desc">
                For kidney markers, pregnancy indicators, and diabetes-with-medication
                combinations, diet generation is blocked with a referral to a professional.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Trust & Safety ────────────────────────────────────────────── */}
      <section className="trust-section" aria-labelledby="trust-heading">
        <div className="trust-section__inner">
          <h2 id="trust-heading" className="section-heading font-display">
            Trust &amp; Safety
          </h2>

          <div className="trust-section__grid">
            <div className="trust-section__item">
              <h3 className="trust-section__item-title font-display">No diagnosis</h3>
              <p>Clarity explains lab values. It never diagnoses diseases or prescribes treatments.</p>
            </div>
            <div className="trust-section__item">
              <h3 className="trust-section__item-title font-display">No prescription</h3>
              <p>We never recommend medications or tell you to change your treatment plan.</p>
            </div>
            <div className="trust-section__item">
              <h3 className="trust-section__item-title font-display">Private storage</h3>
              <p>Your uploaded files are stored in a private bucket and accessed only through short-lived signed URLs.</p>
            </div>
            <div className="trust-section__item">
              <h3 className="trust-section__item-title font-display">Row-level security</h3>
              <p>Every database table enforces row-level security. You can only access your own data.</p>
            </div>
            <div className="trust-section__item">
              <h3 className="trust-section__item-title font-display">Cached explanations</h3>
              <p>AI explanations are generated once and cached. No unnecessary LLM calls on repeat visits.</p>
            </div>
            <div className="trust-section__item">
              <h3 className="trust-section__item-title font-display">Professional referral</h3>
              <p>High-risk conditions automatically trigger a referral to a doctor or registered dietitian.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
