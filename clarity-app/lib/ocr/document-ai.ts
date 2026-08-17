import { OCRProvider } from './provider';
import { OCRProviderResponse } from '@/types';

/**
 * Google Cloud Document AI OCR Provider (Stub)
 *
 * This is a placeholder implementation for Google Cloud Document AI integration.
 * To enable, install the Google Cloud client library and configure credentials:
 *
 *   npm install @google-cloud/documentai
 *
 * Environment variables required:
 *   GOOGLE_APPLICATION_CREDENTIALS (path to service account key JSON)
 *   GOOGLE_CLOUD_PROJECT_ID
 *   DOCUMENT_AI_PROCESSOR_ID
 *   DOCUMENT_AI_LOCATION (default: us)
 *
 * Implementation notes:
 * - Use a Form Parser or Custom Extractor processor
 * - Parse the Document AI response to extract entities/tables
 * - Map extracted data to the ExtractedLabValue format
 * - Use the range parser to determine flags
 */
export class GoogleDocumentAIProvider implements OCRProvider {
  readonly name = 'GoogleDocumentAIProvider';

  async extract(fileBuffer: Buffer, mimeType: string): Promise<OCRProviderResponse> {
    // TODO: Implement Google Cloud Document AI integration
    //
    // Example implementation outline:
    //
    // 1. Import DocumentProcessorServiceClient from @google-cloud/documentai
    // 2. Create client with configured credentials
    // 3. Call processDocument with the file buffer
    // 4. Parse entities/tables from the response
    // 5. Extract test name, value, unit, range from entities
    // 6. Use parseRange() and determineFlag() from lib/validation/range-parser
    // 7. Return structured OCRProviderResponse

    throw new Error(
      'Google Cloud Document AI provider is not yet implemented. ' +
      'Set OCR_PROVIDER=mock in your environment to use the mock provider, ' +
      'or implement this provider with your Google Cloud credentials.'
    );
  }
}
