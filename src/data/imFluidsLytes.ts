export interface ElectrolyteRule {
  id: string;
  ion: string;
  normalRange: string;
  targetInpatient: string;
  telemetryThreshold: string;
  oralOption: string;
  ivOption: string;
  maxRateWarning: string;
  ruleOfThumb: string;
  clinicalTrap: string;
}

export const ELECTROLYTE_RULES: readonly ElectrolyteRule[] = [
  {
    id: 'elec-k',
    ion: 'Potassium (K+)',
    normalRange: '3.5–5.0 mEq/L',
    targetInpatient: '>= 4.0 mEq/L (cardiac / arrhythmia)',
    telemetryThreshold: 'K+ < 3.0 or > 5.5 mEq/L (or any ECG change)',
    oralOption: 'KCl 20–40 mEq PO (liquid/powder/tablet with food & water)',
    ivOption: 'KCl 10 mEq/100 mL IV per hour (peripheral); up to 20 mEq/h via central line ONLY on tele',
    maxRateWarning: 'Peripheral max: 10 mEq/h · Central max: 20 mEq/h (burns veins, fatal arrhythmia risk)',
    ruleOfThumb: '10 mEq KCl (PO or IV) raises serum K+ by ~0.1 mEq/L (less if total-body depleted).',
    clinicalTrap: 'Check & replete Mg2+ concurrently! Refractory hypokalemia will NOT correct until Mg2+ is >= 2.0 mg/dL (ROMK channels keep wasting K+).',
  },
  {
    id: 'elec-mg',
    ion: 'Magnesium (Mg2+)',
    normalRange: '1.7–2.2 mg/dL',
    targetInpatient: '>= 2.0 mg/dL (cardiac / arrhythmia / K+ repletion)',
    telemetryThreshold: 'Mg2+ < 1.3 mg/dL (Torsades risk, especially w/ prolonged QTc)',
    oralOption: 'Mg Oxide 400–800 mg PO daily–BID (note: causes diarrhea, poor absorption)',
    ivOption: 'MgSO4 1–2 g IV over 1–2 hours (Torsades: 2 g IV over 5–15 min)',
    maxRateWarning: 'Slow infusion prevents flushing, hypotension & renal wasting (~50% lost in urine)',
    ruleOfThumb: '1–2 g IV MgSO4 raises serum Mg2+ by ~0.1–0.2 mg/dL acutely; reduce dose 50% in CKD/ESRD.',
    clinicalTrap: 'In severe hypomagnesemia, monitor deep tendon reflexes & avoid MgSO4 overload in eGFR < 30 without rechecking levels.',
  },
  {
    id: 'elec-phos',
    ion: 'Phosphate (PO4³⁻)',
    normalRange: '2.5–4.5 mg/dL',
    targetInpatient: '>= 2.0–2.5 mg/dL (watch refeeding syndrome & vent weaning)',
    telemetryThreshold: 'Phos < 1.0 mg/dL (rhabdo, hemolysis, arrhythmia, respiratory failure)',
    oralOption: 'K-Phos Neutral or Na-Phos 250–500 mg PO BID–QID (take with meals)',
    ivOption: 'Na-Phos or K-Phos 15–30 mmol IV over 4–6 hours (check K+ & Ca2+ first)',
    maxRateWarning: 'Infuse over >= 4–6h to avoid acute hypocalcemia & metastatic calcification',
    ruleOfThumb: 'Mild (2.0–2.4): PO · Mod (1.0–1.9): 15–30 mmol IV or PO · Severe (< 1.0): 30–45 mmol IV.',
    clinicalTrap: 'Pick K-Phos if K+ is low; pick Na-Phos if K+ is normal/high. Replete proactively in malnourished / EtOH patients starting nutrition (refeeding syndrome).',
  },
];

export const FREE_WATER_CONSTANTS = [
  { id: 'male', label: 'Adult Male', factor: 0.6 },
  { id: 'female', label: 'Adult Female', factor: 0.5 },
  { id: 'elderly-male', label: 'Elderly Male', factor: 0.5 },
  { id: 'elderly-female', label: 'Elderly Female', factor: 0.45 },
] as const;

export type TbwSexGroup = (typeof FREE_WATER_CONSTANTS)[number]['id'];
