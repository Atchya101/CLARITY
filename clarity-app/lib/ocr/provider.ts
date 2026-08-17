import { ExtractedLabValue, OCRProviderResponse } from '@/types';

/**
 * OCR Provider Interface
 *
 * This abstraction allows the application to swap between different OCR
 * providers without changing the extraction pipeline. Initially uses a
 * mock provider; can be replaced with AWS Textract or Google Document AI.
 */
export interface OCRProvider {
  /** Human-readable name of the provider */
  readonly name: string;

  /**
   * Extract laboratory values from a document.
   *
   * @param fileBuffer - The raw file content as a Buffer
   * @param mimeType - The MIME type of the file (e.g., 'application/pdf', 'image/png')
   * @returns Structured extraction result with lab values
   */
  extract(fileBuffer: Buffer, mimeType: string): Promise<OCRProviderResponse>;
}

/**
 * OCR Provider factory.
 *
 * Returns the configured OCR provider based on environment variables.
 * Defaults to MockOCRProvider when no external provider is configured.
 */
export async function getOCRProvider(): Promise<OCRProvider> {
  const provider = process.env.OCR_PROVIDER || 'mock';

  switch (provider) {
    case 'textract': {
      const { AwsTextractProvider } = await import('./textract');
      return new AwsTextractProvider();
    }
    case 'document-ai': {
      const { GoogleDocumentAIProvider } = await import('./document-ai');
      return new GoogleDocumentAIProvider();
    }
    case 'mock':
    default: {
      const { MockOCRProvider } = await import('./mock');
      return new MockOCRProvider();
    }
  }
}
