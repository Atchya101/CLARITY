import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, verifyReportOwnership, getRateLimitIdentifier } from '@/lib/auth/helpers';
import { createServiceClient } from '@/lib/supabase/server';
import { generateExplanations } from '@/lib/ai/explanation';
import { checkRateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';
import { ExplainRequestSchema } from '@/types';

/**
 * POST /api/explain
 *
 * Generates plain-language explanations for lab values using Claude.
 * Caches explanations in the database to avoid unnecessary LLM calls.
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
    const rateLimitResult = checkRateLimit(identifier, RATE_LIMITS.explain);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment and try again.' },
        { status: 429, headers: rateLimitHeaders(rateLimitResult) }
      );
    }

    // 3. Validate request body
    const body = await request.json();
    const parsed = ExplainRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request format.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { reportId, values } = parsed.data;

    // 4. Verify report ownership
    const isOwner = await verifyReportOwnership(reportId, user.id);
    if (!isOwner) {
      return NextResponse.json(
        { error: 'Report not found.' },
        { status: 404 }
      );
    }

    // 5. Check for cached explanations
    const supabase = createServiceClient();
    const { data: existingValues } = await supabase
      .from('report_values')
      .select('id, explanation')
      .eq('report_id', reportId);

    const cachedExplanations = new Map<string, string>();
    const uncachedValues: typeof values = [];

    for (const v of values) {
      const existing = existingValues?.find((ev) => ev.id === v.id);
      if (existing?.explanation) {
        cachedExplanations.set(v.id, existing.explanation);
      } else {
        uncachedValues.push(v);
      }
    }

    // 6. Generate explanations for uncached values
    let newExplanations = new Map<string, unknown>();
    if (uncachedValues.length > 0) {
      newExplanations = await generateExplanations(
        uncachedValues.map((v) => ({
          id: v.id,
          test_name: v.test_name,
          value: v.value,
          unit: v.unit,
          ref_range_low: v.ref_range_low,
          ref_range_high: v.ref_range_high,
          flag: v.flag,
        }))
      );

      // 7. Cache new explanations in the database
      for (const [valueId, explanation] of Array.from(newExplanations.entries())) {
        const explanationJson = JSON.stringify(explanation);
        await supabase
          .from('report_values')
          .update({ explanation: explanationJson })
          .eq('id', valueId);
      }
    }

    // 8. Build response
    const explanations = values.map((v) => {
      const cached = cachedExplanations.get(v.id);
      if (cached) {
        try {
          return { value_id: v.id, explanation: JSON.parse(cached) };
        } catch {
          return { value_id: v.id, explanation: cached };
        }
      }

      const generated = newExplanations.get(v.id);
      if (generated) {
        return { value_id: v.id, explanation: generated };
      }

      return { value_id: v.id, explanation: null };
    });

    return NextResponse.json({ explanations });
  } catch (error) {
    console.error('Explain API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
