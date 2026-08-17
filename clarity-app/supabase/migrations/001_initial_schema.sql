-- Clarity — Initial Database Schema
-- This migration creates all required tables, indexes, constraints, and RLS policies.

-- ─── Extensions ──────────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Profiles ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  date_of_birth DATE,
  sex TEXT CHECK (sex IN ('male', 'female', 'other', 'prefer_not_to_say')),
  allergies TEXT[] DEFAULT '{}',
  dietary_preference TEXT CHECK (dietary_preference IN ('omnivore', 'vegetarian', 'vegan', 'other')),
  medications TEXT[] DEFAULT '{}',
  conditions TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Automatically create a profile row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ─── Reports ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  status TEXT NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'processing', 'completed', 'failed'))
);

CREATE INDEX IF NOT EXISTS idx_reports_user_id ON public.reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);

-- ─── Report Values ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.report_values (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  test_name TEXT NOT NULL,
  test_name_normalized TEXT NOT NULL,
  value TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT '',
  ref_range_low NUMERIC,
  ref_range_high NUMERIC,
  flag TEXT NOT NULL DEFAULT 'normal' CHECK (flag IN ('normal', 'borderline', 'out_of_range')),
  explanation TEXT
);

CREATE INDEX IF NOT EXISTS idx_report_values_report_id ON public.report_values(report_id);
CREATE INDEX IF NOT EXISTS idx_report_values_flag ON public.report_values(flag);
CREATE INDEX IF NOT EXISTS idx_report_values_test_normalized ON public.report_values(test_name_normalized);

-- ─── Diet Plans ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.diet_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  generated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  content JSONB,
  guardrail_triggered BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_diet_plans_report_id ON public.diet_plans(report_id);

-- ─── Row-Level Security ──────────────────────────────────────────────────────

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_plans ENABLE ROW LEVEL SECURITY;

-- ── Profiles policies ──

CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ── Reports policies ──

CREATE POLICY "Users can view their own reports"
  ON public.reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reports"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reports"
  ON public.reports FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reports"
  ON public.reports FOR DELETE
  USING (auth.uid() = user_id);

-- ── Report Values policies ──
-- Access is verified through the parent report's user_id

CREATE POLICY "Users can view their own report values"
  ON public.report_values FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = report_values.report_id
        AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert values for their own reports"
  ON public.report_values FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = report_values.report_id
        AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update values for their own reports"
  ON public.report_values FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = report_values.report_id
        AND reports.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = report_values.report_id
        AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete values for their own reports"
  ON public.report_values FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = report_values.report_id
        AND reports.user_id = auth.uid()
    )
  );

-- ── Diet Plans policies ──
-- Access is verified through the parent report's user_id

CREATE POLICY "Users can view their own diet plans"
  ON public.diet_plans FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = diet_plans.report_id
        AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert diet plans for their own reports"
  ON public.diet_plans FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = diet_plans.report_id
        AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update diet plans for their own reports"
  ON public.diet_plans FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = diet_plans.report_id
        AND reports.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = diet_plans.report_id
        AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete diet plans for their own reports"
  ON public.diet_plans FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.reports
      WHERE reports.id = diet_plans.report_id
        AND reports.user_id = auth.uid()
    )
  );

-- ─── Storage ─────────────────────────────────────────────────────────────────
-- Note: Storage bucket creation and policies must be configured through
-- the Supabase dashboard or the Supabase CLI's storage configuration.
-- The bucket 'medical-reports' should be created as PRIVATE.
--
-- Storage policies (configure in Supabase dashboard):
-- 1. INSERT: authenticated users can upload to their own folder (user_id/*)
-- 2. SELECT: authenticated users can access files in their own folder
-- 3. DELETE: authenticated users can delete files in their own folder
--
-- Example storage policy for INSERT:
--   (bucket_id = 'medical-reports') AND (auth.uid()::text = (storage.foldername(name))[1])
