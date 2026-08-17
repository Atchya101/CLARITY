import { getAnthropicClient, isAnthropicConfigured, CLARITY_MODEL } from './anthropic';
import { ExplanationSection, ExplanationSectionSchema } from '@/types';

/**
 * AI Explanation Generator
 *
 * Generates plain-language explanations of laboratory values using Claude.
 * Respects strict medical-safety boundaries:
 * - Never diagnoses
 * - Never prescribes
 * - Never recommends medication changes
 * - Always includes required disclaimer
 */

const SYSTEM_PROMPT = `You are a health education assistant for the application "Clarity." Your role is to explain laboratory values in plain, accessible language.

STRICT RULES — you must follow all of these:

1. Explain each laboratory value clearly and simply, as if speaking to someone without medical training.
2. Use ONLY the data provided (test name, value, unit, reference range, flag status). Do not invent or fabricate any medical facts, reference ranges, or clinical data.
3. Respect the laboratory's supplied reference range. Do not override or modify it.
4. NEVER diagnose any disease or condition.
5. NEVER prescribe any treatment, medication, or supplement.
6. NEVER recommend changing, starting, or stopping any medication.
7. NEVER state certainty about any disease or medical outcome. Use hedging language like "may indicate," "could suggest," "is sometimes associated with."
8. When the result is in the normal range, explain what that means in general terms.
9. When the result is borderline, explain that it is near the boundary and may warrant monitoring.
10. When the result is out of range, explain the significance calmly without causing alarm.
11. Clearly explain uncertainty when appropriate.
12. ALWAYS end every explanation with exactly this disclaimer: "This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian."

You must respond with valid JSON. For each lab value, provide:
{
  "what_is_this": "Simple description of the laboratory marker",
  "your_result": "Plain-language explanation of this specific result relative to the reference range",
  "why_it_matters": "General educational context about why this marker is important",
  "what_can_affect_it": "Safe general factors that can affect this marker (diet, exercise, hydration, etc.)",
  "disclaimer": "This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian."
}`;

interface LabValueInput {
  id: string;
  test_name: string;
  value: string;
  unit: string;
  ref_range_low: number | null;
  ref_range_high: number | null;
  flag: string;
}

/**
 * Generate explanations for lab values using Claude.
 *
 * @param values - Array of lab values to explain
 * @returns Map of value ID to explanation section
 */
export async function generateExplanations(
  values: LabValueInput[]
): Promise<Map<string, ExplanationSection>> {
  const results = new Map<string, ExplanationSection>();

  if (!isAnthropicConfigured()) {
    // Return mock explanations for development
    for (const v of values) {
      results.set(v.id, getMockExplanation(v));
    }
    return results;
  }

  const client = getAnthropicClient();

  // Build the user message with all values
  const valuesDescription = values.map((v) => {
    const rangeStr = formatRangeForPrompt(v.ref_range_low, v.ref_range_high);
    return `- Test: ${v.test_name}\n  Value: ${v.value} ${v.unit}\n  Reference Range: ${rangeStr}\n  Status: ${v.flag.replace('_', ' ')}`;
  }).join('\n\n');

  const userMessage = `Please explain each of the following laboratory values. Respond with a JSON object where each key is the test name and the value is the explanation object.

Laboratory Values:
${valuesDescription}

Respond with valid JSON in this exact format:
{
  "results": {
    "<test_name>": {
      "what_is_this": "...",
      "your_result": "...",
      "why_it_matters": "...",
      "what_can_affect_it": "...",
      "disclaimer": "This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian."
    }
  }
}`;

  try {
    const response = await client.messages.create({
      model: CLARITY_MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    });

    // Extract text content from response
    const textContent = response.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in Claude response');
    }

    // Parse JSON from response
    const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in Claude response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const explanationResults = parsed.results || parsed;

    // Map results back to value IDs with validation
    for (const v of values) {
      const explanation = explanationResults[v.test_name];
      if (explanation) {
        const validated = ExplanationSectionSchema.safeParse(explanation);
        if (validated.success) {
          // Ensure disclaimer is present
          if (!validated.data.disclaimer.includes('general health education')) {
            validated.data.disclaimer =
              'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.';
          }
          results.set(v.id, validated.data);
        } else {
          // If validation fails, use a safe fallback
          console.error(`Explanation validation failed for ${v.test_name}:`, validated.error);
          results.set(v.id, getMockExplanation(v));
        }
      }
    }
  } catch (error) {
    console.error('Claude explanation generation failed:', error);
    // Return mock explanations as fallback
    for (const v of values) {
      if (!results.has(v.id)) {
        results.set(v.id, getMockExplanation(v));
      }
    }
  }

  return results;
}

function formatRangeForPrompt(low: number | null, high: number | null): string {
  if (low !== null && high !== null) return `${low}–${high}`;
  if (low !== null) return `≥${low}`;
  if (high !== null) return `≤${high}`;
  return 'Not provided';
}

/**
 * Mock explanation for development without Anthropic API key.
 * Clearly marked as non-authoritative.
 */
function getMockExplanation(v: LabValueInput): ExplanationSection {
  const flagLabel =
    v.flag === 'normal'
      ? 'within the normal reference range'
      : v.flag === 'borderline'
      ? 'near the boundary of the reference range'
      : 'outside the expected reference range';

  return {
    what_is_this: `${v.test_name} is a laboratory marker measured in routine blood work. [This is a development placeholder — connect an Anthropic API key for AI-generated explanations.]`,
    your_result: `Your ${v.test_name} result of ${v.value} ${v.unit} is ${flagLabel}.`,
    why_it_matters: `${v.test_name} is commonly included in health screenings because it provides information about body function. Your healthcare provider can explain its specific relevance to your health.`,
    what_can_affect_it: `Many factors can influence ${v.test_name} levels, including diet, hydration, physical activity, medications, and time of day the sample was collected.`,
    disclaimer:
      'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.',
  };
}
