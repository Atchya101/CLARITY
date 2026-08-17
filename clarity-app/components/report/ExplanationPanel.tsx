'use client';

import { ExplanationSection, ReportFlag } from '@/types';

interface ExplanationPanelProps {
  testName: string;
  explanation?: ExplanationSection | null;
  flag: ReportFlag;
}

/**
 * ExplanationPanel Component
 *
 * Expandable panel showing plain-language explanation of a lab value.
 * Sections: What is this?, Your result, Why it matters, What can affect it?, Disclaimer.
 *
 * Animated expand/collapse respects prefers-reduced-motion.
 */
export default function ExplanationPanel({ testName, explanation, flag }: ExplanationPanelProps) {
  if (!explanation) {
    return (
      <div className="explanation-panel" role="region" aria-label={`Explanation for ${testName}`}>
        <div className="explanation-panel__loading">
          <div className="explanation-panel__spinner" aria-hidden="true" />
          <p className="explanation-panel__loading-text">
            Generating explanation…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="explanation-panel"
      role="region"
      aria-label={`Explanation for ${testName}`}
    >
      <div className="explanation-panel__section">
        <h4 className="explanation-panel__heading">What is this?</h4>
        <p className="explanation-panel__text">{explanation.what_is_this}</p>
      </div>

      <div className="explanation-panel__section">
        <h4 className="explanation-panel__heading">Your result</h4>
        <p className="explanation-panel__text">{explanation.your_result}</p>
      </div>

      <div className="explanation-panel__section">
        <h4 className="explanation-panel__heading">Why it matters</h4>
        <p className="explanation-panel__text">{explanation.why_it_matters}</p>
      </div>

      <div className="explanation-panel__section">
        <h4 className="explanation-panel__heading">What can affect it?</h4>
        <p className="explanation-panel__text">{explanation.what_can_affect_it}</p>
      </div>

      <div className="explanation-panel__disclaimer">
        <p>{explanation.disclaimer}</p>
      </div>
    </div>
  );
}
