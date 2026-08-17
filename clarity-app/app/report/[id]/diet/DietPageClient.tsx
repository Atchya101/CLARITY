'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import DietCard from '@/components/diet/DietCard';
import LoadingState from '@/components/ui/LoadingState';
import ErrorState from '@/components/ui/ErrorState';
import { ReportValue, DietPlanContent, DietPlan, Profile } from '@/types';

interface DietPageClientProps {
  reportId: string;
  flaggedValues: ReportValue[];
  profile: Partial<Profile>;
  existingPlan: DietPlan | null;
}

/**
 * DietPageClient
 *
 * Handles diet plan generation/display.
 * If a cached plan exists, displays it immediately.
 * Otherwise, requests generation from the API.
 */
export default function DietPageClient({
  reportId,
  flaggedValues,
  profile,
  existingPlan,
}: DietPageClientProps) {
  const [loading, setLoading] = useState(!existingPlan);
  const [error, setError] = useState<string | null>(null);
  const [guardrailTriggered, setGuardrailTriggered] = useState(
    existingPlan?.guardrail_triggered ?? false
  );
  const [guardrailMessage, setGuardrailMessage] = useState<string | null>(null);
  const [content, setContent] = useState<DietPlanContent | null>(
    existingPlan?.content as DietPlanContent | null
  );

  useEffect(() => {
    if (existingPlan) {
      if (existingPlan.guardrail_triggered) {
        setGuardrailMessage(
          'Some of your results require professional guidance before dietary recommendations can be generated. Please consult a doctor or registered dietitian.'
        );
      }
      return;
    }

    if (flaggedValues.length === 0) {
      setLoading(false);
      return;
    }

    generateDietPlan();
  }, []);

  const generateDietPlan = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/diet-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId,
          flaggedValues: flaggedValues.map((v) => ({
            id: v.id,
            test_name: v.test_name,
            test_name_normalized: v.test_name_normalized,
            value: v.value,
            unit: v.unit,
            ref_range_low: v.ref_range_low,
            ref_range_high: v.ref_range_high,
            flag: v.flag,
          })),
          profile: {
            allergies: profile.allergies || [],
            dietaryPreference: profile.dietary_preference || 'omnivore',
            medications: profile.medications || [],
            conditions: profile.conditions || [],
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate diet plan.');
      }

      const data = await response.json();

      if (data.guardrailTriggered) {
        setGuardrailTriggered(true);
        setGuardrailMessage(data.message);
      } else {
        setContent(data.content);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Generating diet guidance…" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={generateDietPlan} />;
  }

  if (flaggedValues.length === 0) {
    return (
      <div className="diet-page__no-flags">
        <div className="diet-page__no-flags-icon" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="20" stroke="var(--color-normal-flag)" strokeWidth="2" />
            <path d="M16 24L22 30L34 18" stroke="var(--color-normal-flag)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="font-display">All values in range</h2>
        <p>
          All your laboratory values are within the reference range.
          No specific dietary guidance is needed at this time.
        </p>
        <Link href={`/report/${reportId}`} className="btn btn--secondary">
          ← Back to report
        </Link>
      </div>
    );
  }

  if (guardrailTriggered) {
    return (
      <div className="diet-page__guardrail" role="alert">
        <div className="diet-page__guardrail-icon" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <path d="M24 6L4 42H44L24 6Z" stroke="var(--color-borderline-flag)" strokeWidth="2" strokeLinejoin="round" />
            <path d="M24 20V30" stroke="var(--color-borderline-flag)" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="24" cy="36" r="1.5" fill="var(--color-borderline-flag)" />
          </svg>
        </div>
        <h2 className="diet-page__guardrail-title font-display">
          Professional guidance recommended
        </h2>
        <p className="diet-page__guardrail-message">
          {guardrailMessage}
        </p>
        <Link href={`/report/${reportId}`} className="btn btn--secondary">
          ← Back to report
        </Link>
      </div>
    );
  }

  return (
    <div className="diet-page__content">
      <Link href={`/report/${reportId}`} className="diet-page__back-link">
        ← Back to report
      </Link>

      {content?.guidance && content.guidance.length > 0 ? (
        <div className="diet-page__cards">
          {content.guidance.map((g, i) => (
            <DietCard key={`${g.marker_normalized}-${i}`} guidance={g} />
          ))}
        </div>
      ) : (
        <p className="diet-page__no-guidance">
          No specific dietary guidance is available for your flagged markers at this time.
        </p>
      )}
    </div>
  );
}
