import { NutritionRule, NutritionRulesMap, ReportValue } from '@/types';
import nutritionRulesData from '@/data/nutrition-rules.json';

/**
 * Nutrition Rules Engine
 *
 * Matches flagged lab values to predefined nutrition rules from the
 * rules JSON file. The rules file is the single source of nutritional truth.
 * The LLM may phrase and personalize the information, but may NOT invent
 * foods, supplements, or nutritional facts beyond what is defined here.
 */

const rules: NutritionRulesMap = nutritionRulesData as NutritionRulesMap;

/**
 * Build a rule lookup key from a normalized test name and flag.
 *
 * Examples:
 *   ("vitamin_d", "out_of_range") → "vitamin_d_out_of_range"
 *   ("glucose", "borderline") → "glucose_borderline"
 */
function buildRuleKey(normalizedTestName: string, flag: string): string {
  return `${normalizedTestName}_${flag}`;
}

/**
 * Look up a nutrition rule for a specific test and flag combination.
 *
 * @param normalizedTestName - The normalized test name (e.g., "vitamin_d")
 * @param flag - The value flag ("borderline" or "out_of_range")
 * @returns The matching NutritionRule or null if no rule exists
 */
export function lookupRule(
  normalizedTestName: string,
  flag: string
): NutritionRule | null {
  const key = buildRuleKey(normalizedTestName, flag);
  return rules[key] || null;
}

/**
 * Match flagged report values to their corresponding nutrition rules.
 *
 * Only matches values with "borderline" or "out_of_range" flags.
 * "normal" values do not generate diet guidance.
 *
 * @param values - Report values to match against rules
 * @returns Array of matched values with their rules
 */
export function matchRules(
  values: Pick<ReportValue, 'test_name' | 'test_name_normalized' | 'flag' | 'value' | 'unit'>[]
): {
  value: Pick<ReportValue, 'test_name' | 'test_name_normalized' | 'flag' | 'value' | 'unit'>;
  rule: NutritionRule;
}[] {
  const matches: {
    value: Pick<ReportValue, 'test_name' | 'test_name_normalized' | 'flag' | 'value' | 'unit'>;
    rule: NutritionRule;
  }[] = [];

  for (const v of values) {
    if (v.flag === 'normal') continue;

    const rule = lookupRule(v.test_name_normalized, v.flag);
    if (rule) {
      matches.push({ value: v, rule });
    }
  }

  return matches;
}

/**
 * Apply dietary preference filtering to a nutrition rule.
 *
 * If the user is vegetarian or vegan, replace the foods list with
 * the appropriate alternatives if available.
 *
 * @param rule - The original nutrition rule
 * @param dietaryPreference - The user's dietary preference
 * @returns A new rule with filtered foods
 */
export function applyDietaryPreference(
  rule: NutritionRule,
  dietaryPreference: string | null
): NutritionRule {
  if (!dietaryPreference) return rule;

  const pref = dietaryPreference.toLowerCase();

  if (pref === 'vegan' && rule.vegan_alternatives && rule.vegan_alternatives.length > 0) {
    return { ...rule, foods: rule.vegan_alternatives };
  }

  if (pref === 'vegetarian' && rule.vegetarian_alternatives && rule.vegetarian_alternatives.length > 0) {
    return { ...rule, foods: rule.vegetarian_alternatives };
  }

  return rule;
}

/**
 * Apply allergy filtering to a nutrition rule.
 *
 * Removes any food from the list that contains an allergen keyword.
 *
 * @param rule - The nutrition rule to filter
 * @param allergies - List of user's allergies
 * @returns A new rule with allergen-containing foods removed
 */
export function applyAllergyFilter(
  rule: NutritionRule,
  allergies: string[]
): NutritionRule {
  if (!allergies || allergies.length === 0) return rule;

  const allergyLower = allergies.map((a) => a.toLowerCase().trim());

  const filteredFoods = rule.foods.filter((food) => {
    const foodLower = food.toLowerCase();
    return !allergyLower.some((allergen) => foodLower.includes(allergen));
  });

  return { ...rule, foods: filteredFoods };
}

/**
 * Apply all profile constraints to a nutrition rule.
 *
 * Applies dietary preference first, then allergy filtering.
 */
export function applyProfileConstraints(
  rule: NutritionRule,
  dietaryPreference: string | null,
  allergies: string[]
): NutritionRule {
  let result = applyDietaryPreference(rule, dietaryPreference);
  result = applyAllergyFilter(result, allergies);
  return result;
}

/**
 * Get all available rule keys (for testing/debugging).
 */
export function getAvailableRuleKeys(): string[] {
  return Object.keys(rules);
}
