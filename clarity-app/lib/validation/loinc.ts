/**
 * LOINC Test Name Normalization
 *
 * This module provides a mock normalization layer that maps common laboratory
 * test names to normalized identifiers. It is designed to be replaced with
 * a real LOINC mapping dataset/API in the future.
 *
 * IMPORTANT: These mappings are NOT medically authoritative. They serve as
 * placeholder identifiers for the application's rule-matching engine.
 */

/**
 * Mock mapping of common test name variations to normalized identifiers.
 * Keys are lowercase variations; values are the canonical normalized name.
 */
const NORMALIZATION_MAP: Record<string, string> = {
  // Hemoglobin
  'hemoglobin': 'hemoglobin',
  'hgb': 'hemoglobin',
  'hb': 'hemoglobin',
  'haemoglobin': 'hemoglobin',

  // Glucose
  'glucose': 'glucose',
  'fasting glucose': 'glucose',
  'blood glucose': 'glucose',
  'fasting blood glucose': 'glucose',
  'fbg': 'glucose',
  'blood sugar': 'glucose',

  // Vitamin D
  'vitamin d': 'vitamin_d',
  'vitamin d, 25-hydroxy': 'vitamin_d',
  '25-hydroxy vitamin d': 'vitamin_d',
  '25(oh)d': 'vitamin_d',
  '25-oh vitamin d': 'vitamin_d',
  'vit d': 'vitamin_d',

  // LDL Cholesterol
  'ldl cholesterol': 'ldl_cholesterol',
  'ldl': 'ldl_cholesterol',
  'ldl-c': 'ldl_cholesterol',
  'low-density lipoprotein': 'ldl_cholesterol',
  'ldl cholesterol, calculated': 'ldl_cholesterol',

  // HDL Cholesterol
  'hdl cholesterol': 'hdl_cholesterol',
  'hdl': 'hdl_cholesterol',
  'hdl-c': 'hdl_cholesterol',
  'high-density lipoprotein': 'hdl_cholesterol',

  // Total Cholesterol
  'total cholesterol': 'total_cholesterol',
  'cholesterol': 'total_cholesterol',
  'cholesterol, total': 'total_cholesterol',

  // Triglycerides
  'triglycerides': 'triglycerides',
  'tg': 'triglycerides',
  'trigs': 'triglycerides',

  // Creatinine
  'creatinine': 'creatinine',
  'creat': 'creatinine',
  'serum creatinine': 'creatinine',

  // eGFR
  'egfr': 'egfr',
  'estimated gfr': 'egfr',
  'glomerular filtration rate': 'egfr',
  'estimated glomerular filtration rate': 'egfr',
  'gfr': 'egfr',

  // TSH
  'tsh': 'tsh',
  'thyroid stimulating hormone': 'tsh',
  'thyrotropin': 'tsh',

  // Iron
  'iron': 'iron',
  'serum iron': 'iron',
  'iron, serum': 'iron',
  'fe': 'iron',

  // Ferritin
  'ferritin': 'ferritin',
  'serum ferritin': 'ferritin',

  // Calcium
  'calcium': 'calcium',
  'ca': 'calcium',
  'serum calcium': 'calcium',
  'calcium, total': 'calcium',

  // Potassium
  'potassium': 'potassium',
  'k': 'potassium',
  'k+': 'potassium',
  'serum potassium': 'potassium',

  // Sodium
  'sodium': 'sodium',
  'na': 'sodium',
  'na+': 'sodium',
  'serum sodium': 'sodium',

  // ALT
  'alt': 'alt',
  'alanine aminotransferase': 'alt',
  'sgpt': 'alt',

  // AST
  'ast': 'ast',
  'aspartate aminotransferase': 'ast',
  'sgot': 'ast',

  // Bilirubin
  'bilirubin': 'bilirubin',
  'total bilirubin': 'bilirubin',
  'bilirubin, total': 'bilirubin',

  // HbA1c
  'hba1c': 'hba1c',
  'hemoglobin a1c': 'hba1c',
  'glycated hemoglobin': 'hba1c',
  'a1c': 'hba1c',

  // Uric Acid
  'uric acid': 'uric_acid',
  'urate': 'uric_acid',

  // WBC
  'wbc': 'wbc',
  'white blood cells': 'wbc',
  'white blood cell count': 'wbc',
  'leukocytes': 'wbc',

  // RBC
  'rbc': 'rbc',
  'red blood cells': 'rbc',
  'red blood cell count': 'rbc',
  'erythrocytes': 'rbc',

  // Platelets
  'platelets': 'platelets',
  'plt': 'platelets',
  'platelet count': 'platelets',

  // hCG (pregnancy)
  'hcg': 'hcg',
  'beta-hcg': 'hcg',
  'human chorionic gonadotropin': 'hcg',
  'pregnancy test': 'hcg',
  'b-hcg': 'hcg',
};

/**
 * Normalize a test name to a canonical identifier.
 *
 * This function attempts to match the input against known test name variations.
 * If no match is found, it falls back to a simple slug transformation.
 *
 * @param testName - The raw test name from the lab report
 * @returns The normalized identifier string
 */
export function normalizeTestName(testName: string): string {
  if (!testName) return 'unknown';

  const cleaned = testName
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

  // Direct lookup
  if (NORMALIZATION_MAP[cleaned]) {
    return NORMALIZATION_MAP[cleaned];
  }

  // Try without parenthetical content
  const withoutParens = cleaned.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  if (NORMALIZATION_MAP[withoutParens]) {
    return NORMALIZATION_MAP[withoutParens];
  }

  // Fallback: convert to snake_case slug
  return cleaned
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Check if a normalized test name is recognized in our mapping.
 */
export function isRecognizedTest(normalizedName: string): boolean {
  return Object.values(NORMALIZATION_MAP).includes(normalizedName);
}
