import { z } from 'zod';

// ─── Report Flag ─────────────────────────────────────────────────────────────

export type ReportFlag = 'normal' | 'borderline' | 'out_of_range';

export const ReportFlagSchema = z.enum(['normal', 'borderline', 'out_of_range']);

// ─── Report Status ───────────────────────────────────────────────────────────

export type ReportStatus = 'uploaded' | 'processing' | 'completed' | 'failed';

export const ReportStatusSchema = z.enum(['uploaded', 'processing', 'completed', 'failed']);

// ─── Dietary Preference ──────────────────────────────────────────────────────

export type DietaryPreference = 'omnivore' | 'vegetarian' | 'vegan' | 'other';

export const DietaryPreferenceSchema = z.enum(['omnivore', 'vegetarian', 'vegan', 'other']);

// ─── Extracted Lab Value (from OCR) ──────────────────────────────────────────

export interface ExtractedLabValue {
  test: string;
  value: number | string;
  unit: string;
  range: string;
  flag: ReportFlag;
}

export const ExtractedLabValueSchema = z.object({
  test: z.string().min(1),
  value: z.union([z.number(), z.string()]),
  unit: z.string(),
  range: z.string(),
  flag: ReportFlagSchema,
});

// ─── Report Value (stored in DB) ─────────────────────────────────────────────

export interface ReportValue {
  id: string;
  report_id: string;
  test_name: string;
  test_name_normalized: string;
  value: string;
  unit: string;
  ref_range_low: number | null;
  ref_range_high: number | null;
  flag: ReportFlag;
  explanation: string | null;
}

export const ReportValueSchema = z.object({
  id: z.string().uuid(),
  report_id: z.string().uuid(),
  test_name: z.string(),
  test_name_normalized: z.string(),
  value: z.string(),
  unit: z.string(),
  ref_range_low: z.number().nullable(),
  ref_range_high: z.number().nullable(),
  flag: ReportFlagSchema,
  explanation: z.string().nullable(),
});

// ─── Report ──────────────────────────────────────────────────────────────────

export interface Report {
  id: string;
  user_id: string;
  file_path: string;
  original_filename: string;
  uploaded_at: string;
  status: ReportStatus;
}

export const ReportSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  file_path: z.string(),
  original_filename: z.string(),
  uploaded_at: z.string(),
  status: ReportStatusSchema,
});

// ─── Profile ─────────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  full_name: string | null;
  date_of_birth: string | null;
  sex: string | null;
  allergies: string[];
  dietary_preference: DietaryPreference | null;
  medications: string[];
  conditions: string[];
  created_at: string;
}

export const ProfileSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().nullable(),
  date_of_birth: z.string().nullable(),
  sex: z.string().nullable(),
  allergies: z.array(z.string()),
  dietary_preference: DietaryPreferenceSchema.nullable(),
  medications: z.array(z.string()),
  conditions: z.array(z.string()),
  created_at: z.string(),
});

// ─── Diet Plan ───────────────────────────────────────────────────────────────

export interface DietMarkerGuidance {
  marker: string;
  marker_normalized: string;
  flag: ReportFlag;
  context: string;
  foods: string[];
  cautions: string[];
  personalization_notes: string[];
  disclaimer: string;
}

export const DietMarkerGuidanceSchema = z.object({
  marker: z.string(),
  marker_normalized: z.string(),
  flag: ReportFlagSchema,
  context: z.string(),
  foods: z.array(z.string()),
  cautions: z.array(z.string()),
  personalization_notes: z.array(z.string()),
  disclaimer: z.string(),
});

export interface DietPlanContent {
  guidance: DietMarkerGuidance[];
}

export const DietPlanContentSchema = z.object({
  guidance: z.array(DietMarkerGuidanceSchema),
});

export interface DietPlan {
  id: string;
  report_id: string;
  generated_at: string;
  content: DietPlanContent | null;
  guardrail_triggered: boolean;
}

export const DietPlanSchema = z.object({
  id: z.string().uuid(),
  report_id: z.string().uuid(),
  generated_at: z.string(),
  content: DietPlanContentSchema.nullable(),
  guardrail_triggered: z.boolean(),
});

// ─── Nutrition Rule ──────────────────────────────────────────────────────────

export interface NutritionRule {
  foods: string[];
  cautions: string[];
  context: string;
  vegetarian_alternatives?: string[];
  vegan_alternatives?: string[];
}

export const NutritionRuleSchema = z.object({
  foods: z.array(z.string()),
  cautions: z.array(z.string()),
  context: z.string(),
  vegetarian_alternatives: z.array(z.string()).optional(),
  vegan_alternatives: z.array(z.string()).optional(),
});

export type NutritionRulesMap = Record<string, NutritionRule>;

// ─── OCR Provider Response ───────────────────────────────────────────────────

export interface OCRProviderResponse {
  success: boolean;
  values: ExtractedLabValue[];
  error?: string;
}

export const OCRProviderResponseSchema = z.object({
  success: z.boolean(),
  values: z.array(ExtractedLabValueSchema),
  error: z.string().optional(),
});

// ─── AI Explanation Response ─────────────────────────────────────────────────

export interface ExplanationSection {
  what_is_this: string;
  your_result: string;
  why_it_matters: string;
  what_can_affect_it: string;
  disclaimer: string;
}

export const ExplanationSectionSchema = z.object({
  what_is_this: z.string().min(1),
  your_result: z.string().min(1),
  why_it_matters: z.string().min(1),
  what_can_affect_it: z.string().min(1),
  disclaimer: z.string().min(1),
});

export interface ExplanationResponse {
  explanations: {
    value_id: string;
    explanation: ExplanationSection;
  }[];
}

export const ExplanationResponseSchema = z.object({
  explanations: z.array(
    z.object({
      value_id: z.string(),
      explanation: ExplanationSectionSchema,
    })
  ),
});

// ─── API Request / Response Types ────────────────────────────────────────────

// POST /api/extract response
export interface ExtractAPIResponse {
  reportId: string;
  values: ExtractedLabValue[];
}

// POST /api/explain request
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
      flag: ReportFlagSchema,
    })
  ),
});

export type ExplainRequest = z.infer<typeof ExplainRequestSchema>;

// POST /api/diet-plan request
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
      flag: ReportFlagSchema,
    })
  ),
  profile: z.object({
    allergies: z.array(z.string()),
    dietaryPreference: z.string(),
    medications: z.array(z.string()),
    conditions: z.array(z.string()),
  }),
});

export type DietPlanRequest = z.infer<typeof DietPlanRequestSchema>;

// Diet plan API response
export interface DietPlanAPIResponse {
  guardrailTriggered: boolean;
  message?: string;
  content?: DietPlanContent;
}

// ─── Parsed Range ────────────────────────────────────────────────────────────

export interface ParsedRange {
  low: number | null;
  high: number | null;
}

// ─── Guardrail Result ────────────────────────────────────────────────────────

export interface GuardrailResult {
  triggered: boolean;
  reason: string;
}
