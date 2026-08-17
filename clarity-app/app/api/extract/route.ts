import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, getRateLimitIdentifier } from '@/lib/auth/helpers';
import { createServiceClient } from '@/lib/supabase/server';
import { getOCRProvider } from '@/lib/ocr/provider';
import { parseRange } from '@/lib/validation/range-parser';
import { normalizeTestName } from '@/lib/validation/loinc';
import { checkRateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';
import { ExtractedLabValueSchema } from '@/types';
import { z } from 'zod';

const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * POST /api/extract
 *
 * Accepts a file upload (PDF or image), runs OCR extraction,
 * stores the file in Supabase Storage, and saves extracted values.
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
    const rateLimitResult = checkRateLimit(identifier, RATE_LIMITS.extract);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment and try again.' },
        { status: 429, headers: rateLimitHeaders(rateLimitResult) }
      );
    }

    // 3. Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided.' },
        { status: 400 }
      );
    }

    // 4. Validate file
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload a PDF, PNG, or JPEG file.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File is too large. Maximum file size is 10MB.' },
        { status: 400 }
      );
    }

    // 5. Upload file to Supabase Storage
    const supabase = createServiceClient();
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const fileExt = file.name.split('.').pop() || 'pdf';
    const storagePath = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('medical-reports')
      .upload(storagePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      return NextResponse.json(
        { error: 'Failed to upload file. Please try again.' },
        { status: 500 }
      );
    }

    // 6. Create report record
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .insert({
        user_id: user.id,
        file_path: storagePath,
        original_filename: file.name,
        status: 'processing',
      })
      .select('id')
      .single();

    if (reportError || !report) {
      console.error('Report creation error:', reportError);
      return NextResponse.json(
        { error: 'Failed to create report record.' },
        { status: 500 }
      );
    }

    // 7. Run OCR extraction
    const ocrProvider = await getOCRProvider();
    const extractionResult = await ocrProvider.extract(fileBuffer, file.type);

    if (!extractionResult.success) {
      // Mark report as failed
      await supabase
        .from('reports')
        .update({ status: 'failed' })
        .eq('id', report.id);

      return NextResponse.json(
        { error: extractionResult.error || 'Extraction failed.' },
        { status: 500 }
      );
    }

    // 8. Validate and process extracted values
    const reportValues = extractionResult.values.map((v: unknown) => {
      const validated = ExtractedLabValueSchema.safeParse(v);
      if (!validated.success) {
        console.error('Invalid extracted value:', v, validated.error);
        return null;
      }

      const parsed = validated.data;
      const { low, high } = parseRange(parsed.range);
      const normalized = normalizeTestName(parsed.test);

      return {
        report_id: report.id,
        test_name: parsed.test,
        test_name_normalized: normalized,
        value: String(parsed.value),
        unit: parsed.unit,
        ref_range_low: low,
        ref_range_high: high,
        flag: parsed.flag,
      };
    }).filter((v): v is NonNullable<typeof v> => v !== null);

    // 9. Insert report values
    if (reportValues.length > 0) {
      const { error: valuesError } = await supabase
        .from('report_values')
        .insert(reportValues);

      if (valuesError) {
        console.error('Values insertion error:', valuesError);
        // Mark report as failed
        await supabase
          .from('reports')
          .update({ status: 'failed' })
          .eq('id', report.id);

        return NextResponse.json(
          { error: 'Failed to save extracted values.' },
          { status: 500 }
        );
      }
    }

    // 10. Mark report as completed
    await supabase
      .from('reports')
      .update({ status: 'completed' })
      .eq('id', report.id);

    // 11. Return response
    return NextResponse.json({
      reportId: report.id,
      values: extractionResult.values,
    });
  } catch (error) {
    console.error('Extract API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
