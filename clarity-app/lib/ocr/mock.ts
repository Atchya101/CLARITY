import { OCRProvider } from './provider';
import { ExtractedLabValue, OCRProviderResponse } from '@/types';

/**
 * Mock OCR Provider
 *
 * Returns realistic laboratory extraction data for development and testing.
 * This provider does not perform actual OCR — it returns a fixed set of
 * lab values representing a typical blood panel.
 *
 * This allows the full application flow to work without external OCR credentials.
 */
export class MockOCRProvider implements OCRProvider {
  readonly name = 'MockOCRProvider';

  async extract(fileBuffer: Buffer, mimeType: string): Promise<OCRProviderResponse> {
    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const values: ExtractedLabValue[] = [
      {
        test: 'Hemoglobin',
        value: 13.8,
        unit: 'g/dL',
        range: '12.0-16.0',
        flag: 'normal',
      },
      {
        test: 'Glucose',
        value: 108,
        unit: 'mg/dL',
        range: '70-99',
        flag: 'borderline',
      },
      {
        test: 'Vitamin D, 25-Hydroxy',
        value: 18,
        unit: 'ng/mL',
        range: '30-100',
        flag: 'out_of_range',
      },
      {
        test: 'LDL Cholesterol',
        value: 142,
        unit: 'mg/dL',
        range: '0-99',
        flag: 'out_of_range',
      },
      {
        test: 'HDL Cholesterol',
        value: 55,
        unit: 'mg/dL',
        range: '40-60',
        flag: 'normal',
      },
      {
        test: 'Creatinine',
        value: 0.9,
        unit: 'mg/dL',
        range: '0.7-1.3',
        flag: 'normal',
      },
      {
        test: 'eGFR',
        value: 95,
        unit: 'mL/min/1.73m²',
        range: '>60',
        flag: 'normal',
      },
      {
        test: 'TSH',
        value: 5.8,
        unit: 'mIU/L',
        range: '0.4-4.0',
        flag: 'out_of_range',
      },
      {
        test: 'Iron',
        value: 58,
        unit: 'µg/dL',
        range: '60-170',
        flag: 'borderline',
      },
      {
        test: 'Calcium',
        value: 9.5,
        unit: 'mg/dL',
        range: '8.5-10.5',
        flag: 'normal',
      },
    ];

    return {
      success: true,
      values,
    };
  }
}
