import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, verifyReportOwnership, getRateLimitIdentifier } from '@/lib/auth/helpers';
import { createServiceClient } from '@/lib/supabase/server';
import { checkGuardrails } from '@/lib/nutrition/guardrails';
import { matchRules, applyProfileConstraints } from '@/lib/nutrition/rules';
import { generateDietPlan } from '@/lib/ai/diet';
import { checkRateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';
import { DietPlanRequestSchema } from '@/types';

/**
 * POST /api/diet-plan
 *
 * Generates diet guidance based on flagged lab values and nutrition rules.
 * Runs guardrail checks BEFORE any LLM call.
 * Caches results in the diet_plans table.
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401 }
      );
    }

    // 2. Rate limit
    const identifier = getRateLimitIdentifier(request, user.id);
    const rateLimitResult = checkRateLimit(identifier, RATE_LIMITS.dietPlan);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment and try again.' },
        { status: 429, headers: rateLimitHeaders(rateLimitResult) }
      );
    }

    // 3. Validate request body
    const body = await request.json();
    const parsed = DietPlanRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request format.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { reportId, flaggedValues, profile } = parsed.data;

    // 4. Verify report ownership
    const isOwner = await verifyReportOwnership(reportId, user.id);
    if (!isOwner) {
      return NextResponse.json(
        { error: 'Report not found.' },
        { status: 404 }
      );
    }

    // 5. Check for existing cached diet plan
    const supabase = createServiceClient();
    const { data: existingPlan } = await supabase
      .from('diet_plans')
      .select('*')
      .eq('report_id', reportId)
      .order('generated_at', { ascending: false })
      .limit(1)
      .single();

    if (existingPlan) {
      return NextResponse.json({
        guardrailTriggered: existingPlan.guardrail_triggered,
        message: existingPlan.guardrail_triggered
          ? 'Some of your results require professional guidance before dietary recommendations can be generated. Please consult a doctor or registered dietitian.'
          : undefined,
        content: existingPlan.content,
      });
    }

    // 6. Run guardrail checks BEFORE any LLM call
    const guardrailResult = checkGuardrails(
      flaggedValues.map((v) => ({
        test_name_normalized: v.test_name_normalized,
        flag: v.flag,
      })),
      profile.medications,
      profile.conditions
    );

    if (guardrailResult.triggered) {
      // Save guardrail result
      await supabase.from('diet_plans').insert({
        report_id: reportId,
        content: null,
        guardrail_triggered: true,
      });

      return NextResponse.json({
        guardrailTriggered: true,
        message: guardrailResult.reason,
      });
    }

    // 7. Match nutrition rules to flagged values
    const ruleMatches = matchRules(
      flaggedValues.map((v) => ({
        test_name: v.test_name,
        test_name_normalized: v.test_name_normalized,
        flag: v.flag,
        value: v.value,
        unit: v.unit,
      }))
    );

    // 8. Apply profile constraints to each matched rule
    const constrainedMatches = ruleMatches.map((match) => ({
      testName: match.value.test_name,
      normalizedName: match.value.test_name_normalized,
      flag: match.value.flag,
      value: match.value.value,
      unit: match.value.unit,
      rule: applyProfileConstraints(
        match.rule,
        profile.dietaryPreference,
        profile.allergies
      ),
    }));

    // 9. Generate diet plan (Claude for phrasing, rules for facts)
    const dietPlan = await generateDietPlan(constrainedMatches, {
      allergies: profile.allergies,
      dietaryPreference: profile.dietaryPreference || '',
      conditions: profile.conditions,
    });

    // 10. Cache diet plan
    await supabase.from('diet_plans').insert({
      report_id: reportId,
      content: dietPlan,
      guardrail_triggered: false,
    });

    return NextResponse.json({
      guardrailTriggered: false,
      content: dietPlan,
    });
  } catch (error) {
    console.error('Diet plan API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
