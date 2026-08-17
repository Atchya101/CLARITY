'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import ReportLine from '@/components/report/ReportLine';
import ReportSummary from '@/components/report/ReportSummary';
import { Report, ReportValue, ExplanationSection } from '@/types';

interface ReportPageClientProps {
  report: Report;
  values: ReportValue[];
  normalCount: number;
  borderlineCount: number;
  outOfRangeCount: number;
}

/**
 * ReportPageClient
 *
 * Client component for interactivity: expanding explanations, lazy-loading
 * explanations via the /api/explain endpoint.
 */
export default function ReportPageClient({
  report,
  values,
  normalCount,
  borderlineCount,
  outOfRangeCount,
}: ReportPageClientProps) {
  const [explanations, setExplanations] = useState<Record<string, ExplanationSection | null>>(() => {
    const initial: Record<string, ExplanationSection | null> = {};
    for (const v of values) {
      if (v.explanation) {
        try {
          initial[v.id] = JSON.parse(v.explanation);
        } catch {
          initial[v.id] = null;
        }
      }
    }
    return initial;
  });

  const [loadingExplanations, setLoadingExplanations] = useState(false);
  const [explanationsLoaded, setExplanationsLoaded] = useState(false);

  const loadExplanations = useCallback(async () => {
    if (explanationsLoaded || loadingExplanations) return;

    // Find values without cached explanations
    const uncachedValues = values.filter((v) => !explanations[v.id]);
    if (uncachedValues.length === 0) {
      setExplanationsLoaded(true);
      return;
    }

    setLoadingExplanations(true);

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: report.id,
          values: uncachedValues.map((v) => ({
            id: v.id,
            test_name: v.test_name,
            test_name_normalized: v.test_name_normalized,
            value: v.value,
            unit: v.unit,
            ref_range_low: v.ref_range_low,
            ref_range_high: v.ref_range_high,
            flag: v.flag,
          })),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const newExplanations: Record<string, ExplanationSection | null> = { ...explanations };

        for (const item of data.explanations) {
          newExplanations[item.value_id] = item.explanation;
        }

        setExplanations(newExplanations);
      }
    } catch (error) {
      console.error('Failed to load explanations:', error);
    } finally {
      setLoadingExplanations(false);
      setExplanationsLoaded(true);
    }
  }, [values, explanations, explanationsLoaded, loadingExplanations, report.id]);

  const hasFlaggedValues = borderlineCount > 0 || outOfRangeCount > 0;

  return (
    <>
      <ReportSummary
        originalFilename={report.original_filename}
        uploadedAt={report.uploaded_at}
        status={report.status}
        totalMarkers={values.length}
        normalCount={normalCount}
        borderlineCount={borderlineCount}
        outOfRangeCount={outOfRangeCount}
      />

      {hasFlaggedValues && (
        <div className="report-page__diet-link">
          <Link href={`/report/${report.id}/diet`} className="btn btn--secondary">
            View diet guidance →
          </Link>
        </div>
      )}

      <section className="report-page__values" aria-label="Laboratory values">
        <h2 className="report-page__section-title font-display">Laboratory Values</h2>
        <div className="report-page__values-list">
          {values.map((v) => (
            <ReportLine
              key={v.id}
              testName={v.test_name}
              value={v.value}
              unit={v.unit}
              refRangeLow={v.ref_range_low}
              refRangeHigh={v.ref_range_high}
              flag={v.flag as 'normal' | 'borderline' | 'out_of_range'}
              explanation={explanations[v.id] || null}
              expandable
              onExpand={loadExplanations}
            />
          ))}
        </div>
      </section>
    </>
  );
}
