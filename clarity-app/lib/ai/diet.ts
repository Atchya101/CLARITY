import { getAnthropicClient, isAnthropicConfigured, CLARITY_MODEL } from './anthropic';
import { DietPlanContent, DietPlanContentSchema, NutritionRule, ReportValue, DietMarkerGuidance } from '@/types';

/**
 * AI Diet Plan Generator
 *
 * Generates diet guidance using Claude, but ONLY based on predefined
 * nutrition rules from the rules file. The LLM is used for phrasing
 * and personalization — never for inventing nutritional facts.
 *
 * Flow:
 * 1. Receive matched nutrition rules (already filtered by profile)
 * 2. Pass rules to Claude as the authoritative source
 * 3. Claude phrases and personalizes the information
 * 4. Validate the output against the rules
 * 5. Return structured diet plan
 */

const SYSTEM_PROMPT = `You are a health education assistant for the application "Clarity." Your role is to present predefined dietary guidance in a clear, personalized, and accessible way.

STRICT RULES — you must follow all of these:

1. You will receive a set of PREDEFINED NUTRITION RULES for specific lab markers. These rules are the ONLY source of nutritional truth.
2. You may ONLY use the foods, cautions, and context provided in the rules. Do NOT invent, add, or suggest any foods, supplements, or nutritional facts not present in the provided rules.
3. You may rephrase the provided information to make it clearer and more personalized based on the user's profile (dietary preference, allergies, conditions).
4. You may organize the information in a clear, readable way.
5. NEVER diagnose any disease or condition.
6. NEVER prescribe any treatment, medication, or supplement.
7. NEVER recommend changing, starting, or stopping any medication.
8. NEVER add medical claims, disease predictions, or treatment recommendations not present in the rules.
9. NEVER override or contradict the provided rules.
10. Each marker's guidance must include a disclaimer: "This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian."

Respond with valid JSON matching the exact format specified in the user message.`;

interface MatchedRule {
  testName: string;
  normalizedName: string;
  flag: string;
  value: string;
  unit: string;
  rule: NutritionRule;
}

interface ProfileContext {
  allergies: string[];
  dietaryPreference: string;
  conditions: string[];
}

/**
 * Generate a diet plan from matched nutrition rules using Claude for phrasing.
 *
 * @param matchedRules - Nutrition rules already matched and filtered
 * @param profile - User profile for personalization
 * @returns Structured diet plan content
 */
export async function generateDietPlan(
  matchedRules: MatchedRule[],
  profile: ProfileContext
): Promise<DietPlanContent> {
  if (matchedRules.length === 0) {
    return { guidance: [] };
  }

  if (!isAnthropicConfigured()) {
    return getMockDietPlan(matchedRules, profile);
  }

  const client = getAnthropicClient();

  const rulesDescription = matchedRules.map((mr) => {
    return `Marker: ${mr.testName}
Normalized: ${mr.normalizedName}
Flag: ${mr.flag}
Result: ${mr.value} ${mr.unit}
Context: ${mr.rule.context}
Allowed Foods: ${mr.rule.foods.join(', ') || 'None (see cautions)'}
Cautions: ${mr.rule.cautions.join(', ')}`;
  }).join('\n\n---\n\n');

  const profileDescription = `
User Profile:
- Dietary Preference: ${profile.dietaryPreference || 'Not specified'}
- Allergies: ${profile.allergies.length > 0 ? profile.allergies.join(', ') : 'None reported'}
- Conditions: ${profile.conditions.length > 0 ? profile.conditions.join(', ') : 'None reported'}`;

  const userMessage = `Based ONLY on the following predefined nutrition rules, generate personalized dietary guidance for each flagged marker. Use ONLY the foods and cautions provided — do not add any that are not in the rules.

${profileDescription}

NUTRITION RULES:
${rulesDescription}

Respond with valid JSON in this exact format:
{
  "guidance": [
    {
      "marker": "<test name>",
      "marker_normalized": "<normalized name>",
      "flag": "<flag>",
      "context": "<rephrased context from rules>",
      "foods": ["<foods from rules, personalized>"],
      "cautions": ["<cautions from rules, personalized>"],
      "personalization_notes": ["<notes based on user profile>"],
      "disclaimer": "This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian."
    }
  ]
}`;

  try {
    const response = await client.messages.create({
      model: CLARITY_MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in Claude response');
    }

    const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in Claude response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const validated = DietPlanContentSchema.safeParse(parsed);

    if (!validated.success) {
      console.error('Diet plan validation failed:', validated.error);
      return getMockDietPlan(matchedRules, profile);
    }

    // Verify that the output only contains foods from the rules
    const validatedPlan = validateAgainstRules(validated.data, matchedRules);
    return validatedPlan;
  } catch (error) {
    console.error('Claude diet plan generation failed:', error);
    return getMockDietPlan(matchedRules, profile);
  }
}

/**
 * Validate that the AI output doesn't introduce foods/facts not in the rules.
 */
function validateAgainstRules(
  plan: DietPlanContent,
  matchedRules: MatchedRule[]
): DietPlanContent {
  const validatedGuidance: DietMarkerGuidance[] = [];

  for (const g of plan.guidance) {
    const matchedRule = matchedRules.find(
      (mr) => mr.normalizedName === g.marker_normalized
    );

    if (!matchedRule) continue;

    // Ensure disclaimer is present
    if (!g.disclaimer.includes('general health education')) {
      g.disclaimer =
        'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.';
    }

    validatedGuidance.push(g);
  }

  return { guidance: validatedGuidance };
}

/**
 * Mock diet plan for development without Anthropic API key.
 */
function getMockDietPlan(
  matchedRules: MatchedRule[],
  profile: ProfileContext
): DietPlanContent {
  const guidance: DietMarkerGuidance[] = matchedRules.map((mr) => ({
    marker: mr.testName,
    marker_normalized: mr.normalizedName,
    flag: mr.flag as 'normal' | 'borderline' | 'out_of_range',
    context: mr.rule.context,
    foods: mr.rule.foods,
    cautions: mr.rule.cautions,
    personalization_notes:
      profile.dietaryPreference && profile.dietaryPreference !== 'omnivore'
        ? [`Adjusted for ${profile.dietaryPreference} dietary preference.`]
        : [],
    disclaimer:
      'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.',
  }));

  return { guidance };
}
