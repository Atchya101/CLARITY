import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import DietPageClient from './DietPageClient';
import DisclaimerFooter from '@/components/ui/DisclaimerFooter';

export const metadata: Metadata = {
  description: 'Education-focused dietary guidance based on your laboratory results.',
};

export default async function DietPage({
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
    redirect('/auth?redirect=/report/' + params.id + '/diet');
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

  // Fetch flagged report values
  const { data: values } = await supabase
    .from('report_values')
    .select('*')
    .eq('report_id', params.id)
    .in('flag', ['borderline', 'out_of_range'])
    .order('id');

  // Fetch user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Fetch existing diet plan
  const { data: existingPlan } = await supabase
    .from('diet_plans')
    .select('*')
    .eq('report_id', params.id)
    .order('generated_at', { ascending: false })
    .limit(1)
    .single();

  return (
    <main className="diet-page">
      <div className="diet-page__inner">
        <div className="diet-page__header">
          <h1 className="diet-page__title font-display">Diet Guidance</h1>
          <p className="diet-page__subtitle">
            Education-focused dietary suggestions based on your flagged lab values
            and predefined nutrition rules.
          </p>
          <p className="diet-page__filename font-mono">{report.original_filename}</p>
        </div>

        <DietPageClient
          reportId={params.id}
          flaggedValues={values || []}
          profile={profile || {
            allergies: [],
            dietary_preference: null,
            medications: [],
            conditions: [],
          }}
          existingPlan={existingPlan}
        />
      </div>
      <DisclaimerFooter />
    </main>
  );
}
