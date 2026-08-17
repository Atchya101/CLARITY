import { GuardrailResult, ReportValue } from '@/types';

/**
 * Nutrition Diet Guardrails
 *
 * These guardrails inspect flagged lab values and user profile data to determine
 * whether it is safe to generate diet guidance. When triggered, the system
 * directs the user to consult a healthcare professional instead of generating
 * potentially unsafe dietary recommendations.
 *
 * Guardrails trigger for:
 * 1. Kidney-related markers (creatinine, eGFR) that are out of range
 * 2. Pregnancy indicators (hCG)
 * 3. Diabetes markers + medication combination
 */

/** Normalized test names that indicate kidney function concerns */
const KIDNEY_MARKERS = ['creatinine', 'egfr'];

/** Normalized test names that indicate pregnancy */
const PREGNANCY_MARKERS = ['hcg'];

/** Normalized test names related to diabetes */
const DIABETES_MARKERS = ['glucose', 'hba1c'];

/** Medication keywords that indicate diabetes treatment */
const DIABETES_MEDICATIONS = [
  'metformin',
  'insulin',
  'glipizide',
  'glyburide',
  'glimepiride',
  'sitagliptin',
  'januvia',
  'ozempic',
  'semaglutide',
  'trulicity',
  'dulaglutide',
  'jardiance',
  'empagliflozin',
  'farxiga',
  'dapagliflozin',
  'pioglitazone',
  'actos',
  'invokana',
  'canagliflozin',
];

/**
 * Check whether diet generation should be blocked for safety reasons.
 *
 * @param flaggedValues - Report values that are borderline or out_of_range
 * @param medications - User's medications list from their profile
 * @param conditions - User's conditions list from their profile
 * @returns GuardrailResult indicating whether diet generation is blocked
 */
export function checkGuardrails(
  flaggedValues: Pick<ReportValue, 'test_name_normalized' | 'flag'>[],
  medications: string[] = [],
  conditions: string[] = []
): GuardrailResult {
  // 1. Check kidney-related markers
  const kidneyFlagged = flaggedValues.some(
    (v) =>
      KIDNEY_MARKERS.includes(v.test_name_normalized) &&
      v.flag === 'out_of_range'
  );

  if (kidneyFlagged) {
    return {
      triggered: true,
      reason:
        'Some of your results involve kidney function markers that require professional guidance before dietary recommendations can be generated. Please consult a doctor or registered dietitian.',
    };
  }

  // 2. Check pregnancy indicators
  const pregnancyFlagged = flaggedValues.some(
    (v) => PREGNANCY_MARKERS.includes(v.test_name_normalized)
  );

  if (pregnancyFlagged) {
    return {
      triggered: true,
      reason:
        'Your results include pregnancy-related indicators. Dietary guidance during pregnancy requires professional supervision. Please consult a doctor or registered dietitian.',
    };
  }

  // 3. Check diabetes markers + medication combination
  const diabetesFlagged = flaggedValues.some(
    (v) =>
      DIABETES_MARKERS.includes(v.test_name_normalized) &&
      (v.flag === 'borderline' || v.flag === 'out_of_range')
  );

  const onDiabetesMedication = medications.some((med) =>
    DIABETES_MEDICATIONS.some((dm) =>
      med.toLowerCase().includes(dm.toLowerCase())
    )
  );

  if (diabetesFlagged && onDiabetesMedication) {
    return {
      triggered: true,
      reason:
        'Your results include flagged diabetes-related markers and you are taking diabetes medication. Dietary changes in this situation require coordination with your healthcare provider. Please consult a doctor or registered dietitian.',
    };
  }

  // No guardrails triggered
  return {
    triggered: false,
    reason: '',
  };
}
