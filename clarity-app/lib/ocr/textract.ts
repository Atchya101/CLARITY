import { OCRProvider } from './provider';
import { OCRProviderResponse } from '@/types';

/**
 * AWS Textract OCR Provider (Stub)
 *
 * This is a placeholder implementation for AWS Textract integration.
 * To enable, install the AWS SDK and configure credentials:
 *
 *   npm install @aws-sdk/client-textract
 *
 * Environment variables required:
 *   AWS_ACCESS_KEY_ID
 *   AWS_SECRET_ACCESS_KEY
 *   AWS_REGION (default: us-east-1)
 *
 * Implementation notes:
 * - Use AnalyzeDocument API with TABLES and FORMS feature types
 * - Parse the Textract response to extract test names, values, units, and ranges
 * - Map extracted data to the ExtractedLabValue format
 * - Use the range parser to determine flags
 */
export class AwsTextractProvider implements OCRProvider {
  readonly name = 'AwsTextractProvider';

  async extract(fileBuffer: Buffer, mimeType: string): Promise<OCRProviderResponse> {
    // TODO: Implement AWS Textract integration
    //
    // Example implementation outline:
    //
    // 1. Import TextractClient and AnalyzeDocumentCommand from @aws-sdk/client-textract
    // 2. Create client with configured credentials
    // 3. Call AnalyzeDocument with the file buffer
    // 4. Parse tables from the response
    // 5. Extract test name, value, unit, range from table rows
    // 6. Use parseRange() and determineFlag() from lib/validation/range-parser
    // 7. Return structured OCRProviderResponse

    throw new Error(
      'AWS Textract provider is not yet implemented. ' +
      'Set OCR_PROVIDER=mock in your environment to use the mock provider, ' +
      'or implement this provider with your AWS credentials.'
    );
  }
}
