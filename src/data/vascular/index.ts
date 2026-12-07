export * from './abbreviations';
export * from './medications';
export * from './criteria';

export interface VascularCalcMeta {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
}

export const VASCULAR_CALCULATORS_META: VascularCalcMeta[] = [
  {
    id: 'vcalc-abi',
    title: 'Bilateral ABI Calculator',
    subtitle: 'Higher ipsilateral ankle SBP / higher bilateral brachial SBP',
    keywords: 'abi ankle brachial index tbi pad clti non-compressible',
  },
  {
    id: 'vcalc-wifi',
    title: 'SVS WIfI Amputation Risk Estimator',
    subtitle: 'Wound (0–3) · Ischemia (0–3) · foot Infection (0–3) -> Stage 1–4',
    keywords: 'wifi svs wound ischemia infection amputation risk clti',
  },
  {
    id: 'vcalc-heparin',
    title: 'IV Heparin Dosing & Protamine Estimator',
    subtitle: '80 U/kg bolus · 18 U/kg/hr infusion · Protamine 1 mg / 100 U',
    keywords: 'heparin ufh bolus infusion protamine reversal dosing weight',
  },
];
