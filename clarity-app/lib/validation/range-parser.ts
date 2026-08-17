import { ParsedRange } from '@/types';

/**
 * Parse a reference range string into numeric low/high values.
 *
 * Supported formats:
 *   "12.0-16.0"
 *   "70–99"        (en-dash)
 *   "70—99"        (em-dash)
 *   "<5.0"
 *   ">30"
 *   "<=5.0"
 *   ">=30"
 *   "12.0 - 16.0"  (with spaces)
 *
 * Returns { low: null, high: null } for malformed or empty ranges.
 */
export function parseRange(range: string | null | undefined): ParsedRange {
  if (!range || range.trim() === '') {
    return { low: null, high: null };
  }

  const cleaned = range.trim();

  // Handle "less than" format: <5.0 or <=5.0
  const ltMatch = cleaned.match(/^[<≤]\s*=?\s*([\d.]+)$/);
  if (ltMatch) {
    const high = parseFloat(ltMatch[1]);
    return { low: null, high: isNaN(high) ? null : high };
  }

  // Handle "greater than" format: >30 or >=30
  const gtMatch = cleaned.match(/^[>≥]\s*=?\s*([\d.]+)$/);
  if (gtMatch) {
    const low = parseFloat(gtMatch[1]);
    return { low: isNaN(low) ? null : low, high: null };
  }

  // Handle range format: 12.0-16.0, 70–99, 12.0 - 16.0
  // Supports hyphen (-), en-dash (–), em-dash (—)
  const rangeMatch = cleaned.match(/^([\d.]+)\s*[-–—]\s*([\d.]+)$/);
  if (rangeMatch) {
    const low = parseFloat(rangeMatch[1]);
    const high = parseFloat(rangeMatch[2]);
    return {
      low: isNaN(low) ? null : low,
      high: isNaN(high) ? null : high,
    };
  }

  // Unable to parse
  return { low: null, high: null };
}

/**
 * Determine the flag for a lab value based on its reference range.
 *
 * Logic:
 * - If range cannot be parsed: return 'normal' (safe default)
 * - If value is within range: 'normal'
 * - If value is within 10% of boundaries: 'borderline'
 * - Otherwise: 'out_of_range'
 */
export function determineFlag(
  value: number | string,
  range: string
): 'normal' | 'borderline' | 'out_of_range' {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(numValue)) return 'normal';

  const { low, high } = parseRange(range);

  // Cannot determine flag without at least one boundary
  if (low === null && high === null) return 'normal';

  // Only upper bound (e.g., <5.0)
  if (low === null && high !== null) {
    if (numValue <= high) return 'normal';
    const margin = high * 0.1;
    if (numValue <= high + margin) return 'borderline';
    return 'out_of_range';
  }

  // Only lower bound (e.g., >30)
  if (low !== null && high === null) {
    if (numValue >= low) return 'normal';
    const margin = low * 0.1;
    if (numValue >= low - margin) return 'borderline';
    return 'out_of_range';
  }

  // Both bounds
  if (low !== null && high !== null) {
    if (numValue >= low && numValue <= high) return 'normal';

    const rangeSpan = high - low;
    const margin = rangeSpan * 0.1;

    // Check borderline (within 10% of range span outside the boundaries)
    if (numValue < low && numValue >= low - margin) return 'borderline';
    if (numValue > high && numValue <= high + margin) return 'borderline';

    return 'out_of_range';
  }

  return 'normal';
}

/**
 * Format a parsed range back into a display string.
 */
export function formatRange(low: number | null, high: number | null): string {
  if (low !== null && high !== null) {
    return `${low}–${high}`;
  }
  if (low !== null) {
    return `≥${low}`;
  }
  if (high !== null) {
    return `≤${high}`;
  }
  return '—';
}
