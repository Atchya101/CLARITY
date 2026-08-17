'use client';

import { useState } from 'react';
import ReportLine from '@/components/report/ReportLine';
import { ExplanationSection, ReportFlag } from '@/types';

interface SampleValue {
  testName: string;
  value: string | number;
  unit: string;
  refRangeLow: number | null;
  refRangeHigh: number | null;
  flag: ReportFlag;
  explanation: ExplanationSection;
}

const SAMPLE_VALUES: SampleValue[] = [
  {
    testName: 'Hemoglobin',
    value: 13.8,
    unit: 'g/dL',
    refRangeLow: 12.0,
    refRangeHigh: 16.0,
    flag: 'normal',
    explanation: {
      what_is_this: 'Hemoglobin is a protein in your red blood cells that carries oxygen from your lungs to the rest of your body. It\'s one of the most commonly measured markers in a complete blood count.',
      your_result: 'Your hemoglobin of 13.8 g/dL falls within the reference range of 12.0–16.0 g/dL, which is generally considered normal.',
      why_it_matters: 'Hemoglobin is important because it determines how efficiently your blood can deliver oxygen to your tissues. It plays a role in energy levels and overall vitality.',
      what_can_affect_it: 'Hemoglobin levels can be influenced by iron intake, hydration, altitude, physical activity, and certain medications.',
      disclaimer: 'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.',
    },
  },
  {
    testName: 'Glucose',
    value: 108,
    unit: 'mg/dL',
    refRangeLow: 70,
    refRangeHigh: 99,
    flag: 'borderline',
    explanation: {
      what_is_this: 'Glucose is your body\'s primary source of energy. A fasting blood glucose test measures how much sugar is in your blood after not eating for several hours.',
      your_result: 'Your glucose of 108 mg/dL is slightly above the reference range of 70–99 mg/dL. This may indicate that your blood sugar levels are near the upper boundary.',
      why_it_matters: 'Monitoring glucose levels helps assess how your body processes sugar. Consistently elevated levels may warrant further evaluation by your healthcare provider.',
      what_can_affect_it: 'Glucose levels can be affected by recent meals, stress, physical activity, sleep quality, and certain medications.',
      disclaimer: 'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.',
    },
  },
  {
    testName: 'Vitamin D, 25-Hydroxy',
    value: 18,
    unit: 'ng/mL',
    refRangeLow: 30,
    refRangeHigh: 100,
    flag: 'out_of_range',
    explanation: {
      what_is_this: 'Vitamin D is essential for bone health, immune function, and calcium absorption. The 25-hydroxy form is the most accurate measure of your vitamin D status.',
      your_result: 'Your vitamin D of 18 ng/mL is below the reference range of 30–100 ng/mL, which may indicate insufficient vitamin D levels.',
      why_it_matters: 'Adequate vitamin D supports bone density, immune response, and mood regulation. Low levels are common, especially in regions with limited sunlight.',
      what_can_affect_it: 'Sun exposure, dietary intake of fortified foods and fatty fish, skin pigmentation, geographic location, and season can all affect vitamin D levels.',
      disclaimer: 'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.',
    },
  },
  {
    testName: 'LDL Cholesterol',
    value: 142,
    unit: 'mg/dL',
    refRangeLow: 0,
    refRangeHigh: 99,
    flag: 'out_of_range',
    explanation: {
      what_is_this: 'LDL cholesterol is often referred to as "bad" cholesterol. It\'s a type of lipoprotein that can build up in the walls of your arteries.',
      your_result: 'Your LDL cholesterol of 142 mg/dL is above the reference range of 0–99 mg/dL. Elevated LDL may be associated with increased cardiovascular risk.',
      why_it_matters: 'Managing LDL cholesterol is an important aspect of cardiovascular health. Your healthcare provider can help determine what level is appropriate for your individual risk profile.',
      what_can_affect_it: 'Diet (especially saturated and trans fats), physical activity level, weight, genetics, and certain medications can all influence LDL cholesterol.',
      disclaimer: 'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.',
    },
  },
  {
    testName: 'Creatinine',
    value: 0.9,
    unit: 'mg/dL',
    refRangeLow: 0.7,
    refRangeHigh: 1.3,
    flag: 'normal',
    explanation: {
      what_is_this: 'Creatinine is a waste product produced by your muscles during normal activity. Your kidneys filter it out of your blood.',
      your_result: 'Your creatinine of 0.9 mg/dL falls within the reference range of 0.7–1.3 mg/dL, which is generally considered normal.',
      why_it_matters: 'Creatinine levels help assess kidney function. Consistent monitoring can help track kidney health over time.',
      what_can_affect_it: 'Muscle mass, protein intake, hydration, exercise intensity, and certain medications can influence creatinine levels.',
      disclaimer: 'This is general health education, not a medical diagnosis or personalized treatment plan. Consult a doctor or registered dietitian.',
    },
  },
];

/**
 * LandingSampleReport Component
 *
 * Interactive sample report for the landing page.
 * Uses the same ReportLine component used throughout the application.
 */
export default function LandingSampleReport() {
  return (
    <div className="landing-sample-report">
      <div className="landing-sample-report__header">
        <span className="landing-sample-report__label font-mono">Sample Report</span>
      </div>
      <div className="landing-sample-report__values">
        {SAMPLE_VALUES.map((sv) => (
          <ReportLine
            key={sv.testName}
            testName={sv.testName}
            value={sv.value}
            unit={sv.unit}
            refRangeLow={sv.refRangeLow}
            refRangeHigh={sv.refRangeHigh}
            flag={sv.flag}
            explanation={sv.explanation}
            expandable
          />
        ))}
      </div>
    </div>
  );
}
