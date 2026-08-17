import { z } from 'zod';

export interface ParsedRange {
  low: number | null;
  high: number | null;
}

export type ReportFlag = 'normal' | 'borderline' | 'out_of_range';

export const ExplanationSectionSchema = z.object({
  what_is_this: z.string(),
  your_result: z.string(),
  why_it_matters: z.string(),
  what_can_affect_it: z.string(),
  disclaimer: z.string(),
});

export type ExplanationSection = z.infer<typeof ExplanationSectionSchema>;

export const ExtractedLabValueSchema = z.object({
  test: z.string(),
  value: z.union([z.string(), z.number()]),
  unit: z.string(),
  range: z.string(),
  flag: z.enum(['normal', 'borderline', 'out_of_range']),
});

export type ExtractedLabValue = z.infer<typeof ExtractedLabValueSchema>;

export interface OCRProviderResponse {
  success: boolean;
  values: ExtractedLabValue[];
  error?: string;
}

export const ExplainRequestSchema = z.object({
  reportId: z.string().uuid(),
  values: z.array(
    z.object({
      id: z.string().uuid(),
      test_name: z.string(),
      test_name_normalized: z.string(),
      value: z.string(),
      unit: z.string(),
      ref_range_low: z.number().nullable(),
      ref_range_high: z.number().nullable(),
      flag: z.string(),
    })
  ),
});

export const DietPlanRequestSchema = z.object({
  reportId: z.string().uuid(),
  flaggedValues: z.array(
    z.object({
      id: z.string().uuid(),
      test_name: z.string(),
      test_name_normalized: z.string(),
      value: z.string(),
      unit: z.string(),
      ref_range_low: z.number().nullable(),
      ref_range_high: z.number().nullable(),
      flag: z.enum(['normal', 'borderline', 'out_of_range']),
    })
  ),
  profile: z.object({
    allergies: z.array(z.string()).default([]),
    dietaryPreference: z.string().nullable().default(null),
    medications: z.array(z.string()).default([]),
    conditions: z.array(z.string()).default([]),
  }),
});

export const DietMarkerGuidanceSchema = z.object({
  marker: z.string(),
  marker_normalized: z.string(),
  flag: z.enum(['normal', 'borderline', 'out_of_range']),
  context: z.string(),
  foods: z.array(z.string()),
  cautions: z.array(z.string()),
  personalization_notes: z.array(z.string()),
  disclaimer: z.string(),
});

export type DietMarkerGuidance = z.infer<typeof DietMarkerGuidanceSchema>;

export const DietPlanContentSchema = z.object({
  guidance: z.array(DietMarkerGuidanceSchema),
});

export type DietPlanContent = z.infer<typeof DietPlanContentSchema>;

export interface DietPlan {
  id: string;
  report_id: string;
  content: DietPlanContent | null;
  guardrail_triggered: boolean;
  generated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  allergies: string[];
  dietary_preference: string | null;
  medications: string[];
  conditions: string[];
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  user_id: string;
  file_path: string;
  original_filename: string;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  uploaded_at: string;
}

export interface ReportValue {
  id: string;
  report_id: string;
  test_name: string;
  test_name_normalized: string;
  value: string;
  unit: string;
  ref_range_low: number | null;
  ref_range_high: number | null;
  flag: string;
  explanation: string | null; // JSON string of ExplanationSection
}

export interface NutritionRule {
  context: string;
  foods: string[];
  cautions: string[];
  vegan_alternatives?: string[];
  vegetarian_alternatives?: string[];
}

export type NutritionRulesMap = Record<string, NutritionRule>;

export interface GuardrailResult {
  triggered: boolean;
  reason: string;
}
