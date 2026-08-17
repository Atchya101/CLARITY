'use client';

import { useRouter } from 'next/navigation';
import type { Metadata } from 'next';
import ReportUploader from '@/components/upload/ReportUploader';

/**
 * Upload Page
 *
 * Protected route. Provides the upload interface and redirects
 * to the report page on successful extraction.
 */
export default function UploadPage() {
  const router = useRouter();

  const handleComplete = (reportId: string) => {
    router.push(`/report/${reportId}`);
  };

  return (
    <main className="upload-page">
      <div className="upload-page__inner">
        <div className="upload-page__header">
          <h1 className="upload-page__title font-display">Upload your report</h1>
          <p className="upload-page__subtitle">
            Upload a PDF or image of your laboratory report. Clarity will extract
            the values and help you understand them.
          </p>
        </div>

        <ReportUploader onComplete={handleComplete} />

        <div className="upload-page__info">
          <h2 className="upload-page__info-title font-display">What happens next?</h2>
          <ol className="upload-page__steps">
            <li>Your file is securely uploaded to private storage</li>
            <li>Laboratory values are extracted from the document</li>
            <li>Values are categorized as normal, borderline, or out of range</li>
            <li>You&apos;ll be redirected to your report with plain-language explanations</li>
          </ol>
        </div>
      </div>
    </main>
  );
}
