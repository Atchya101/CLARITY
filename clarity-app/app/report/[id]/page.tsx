import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import ReportPageClient from './ReportPageClient';
import DisclaimerFooter from '@/components/ui/DisclaimerFooter';

export const metadata: Metadata = {
  description: 'View and understand your laboratory report values.',
};

export default async function ReportPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  // Verify authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth?redirect=/report/' + params.id);
  }

  // Fetch report with ownership check (RLS enforced)
  const { data: report, error: reportError } = await supabase
    .from('reports')
    .select('*')
    .eq('id', params.id)
    .single();

  if (reportError || !report) {
    redirect('/upload');
  }

  // Fetch report values
  const { data: values } = await supabase
    .from('report_values')
    .select('*')
    .eq('report_id', params.id)
    .order('id');

  const reportValues = values || [];

  // Count by flag
  const normalCount = reportValues.filter((v) => v.flag === 'normal').length;
  const borderlineCount = reportValues.filter((v) => v.flag === 'borderline').length;
  const outOfRangeCount = reportValues.filter((v) => v.flag === 'out_of_range').length;

  return (
    <main className="report-page">
      <div className="report-page__inner">
        <ReportPageClient
          report={report}
          values={reportValues}
          normalCount={normalCount}
          borderlineCount={borderlineCount}
          outOfRangeCount={outOfRangeCount}
        />
      </div>
      <DisclaimerFooter />
    </main>
  );
}
