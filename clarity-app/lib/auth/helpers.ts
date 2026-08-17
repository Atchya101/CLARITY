import { createClient } from '@/lib/supabase/server';
import { NextRequest } from 'next/server';

/**
 * Auth Helpers
 *
 * Utility functions for authentication and authorization in API routes.
 */

/**
 * Get the authenticated user from the request.
 * Returns null if the user is not authenticated.
 */
export async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

/**
 * Verify that the authenticated user owns a specific report.
 *
 * @param reportId - The report ID to check
 * @param userId - The authenticated user's ID
 * @returns true if the user owns the report, false otherwise
 */
export async function verifyReportOwnership(
  reportId: string,
  userId: string
): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('reports')
    .select('id')
    .eq('id', reportId)
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    return false;
  }

  return true;
}

/**
 * Get the user's identifier for rate limiting.
 * Prefers the authenticated user ID, falls back to IP address.
 */
export function getRateLimitIdentifier(request: NextRequest, userId?: string | null): string {
  if (userId) {
    return `user:${userId}`;
  }

  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
  return `ip:${ip}`;
}
