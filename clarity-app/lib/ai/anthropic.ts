import Anthropic from '@anthropic-ai/sdk';

/**
 * Anthropic Client Wrapper
 *
 * Provides a configured Anthropic client for Claude API calls.
 * The API key is read from the ANTHROPIC_API_KEY environment variable
 * and is never exposed to client-side code.
 */

let client: Anthropic | null = null;

/**
 * Get the Anthropic client instance.
 * Throws if ANTHROPIC_API_KEY is not configured.
 */
export function getAnthropicClient(): Anthropic {
  if (client) return client;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      'ANTHROPIC_API_KEY environment variable is not set. ' +
      'Claude AI features require a valid API key.'
    );
  }

  client = new Anthropic({ apiKey });
  return client;
}

/**
 * Check if the Anthropic API key is configured.
 * Used for graceful fallback in development.
 */
export function isAnthropicConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

/** The model to use for all Clarity AI calls */
export const CLARITY_MODEL = 'claude-sonnet-4-6' as const;
