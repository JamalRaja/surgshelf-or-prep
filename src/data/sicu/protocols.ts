export interface BigCriterionRow {
  criterion: string;
  big1: string;
  big2: string;
  big3: string;
  isManagement?: boolean;
}

export const BIG_MATRIX: BigCriterionRow[] = [
  {
    criterion: 'Neuro Exam & Intoxication',
    big1: 'Normal / Not intoxicated',
    big2: 'Normal / Not intoxicated',
    big3: 'Abnormal exam or intoxicated',
  },
  {
    criterion: 'Anticoagulation / Antiplatelets*',
    big1: 'None',
    big2: 'None',
    big3: 'Yes (warfarin, DOAC, clopidogrel)',
  },
  {
    criterion: 'Skull Fracture',
    big1: 'None',
    big2: 'Non-displaced',
    big3: 'Displaced',
  },
  {
    criterion: 'SDH / EDH',
    big1: '<= 4 mm',
    big2: '5–7 mm',
    big3: '>= 8 mm',
  },
  {
    criterion: 'IPH (Intraparenchymal)',
    big1: '<= 4 mm, 1 location',
    big2: '5–7 mm, 1 location',
    big3: '>= 8 mm or multiple locations',
  },
  {
    criterion: 'SAH (Subarachnoid)',
    big1: 'Trace',
    big2: 'Localized (1–3 sulci)',
    big3: 'Scattered / Diffuse',
  },
  {
    criterion: 'IVH (Intraventricular)',
    big1: 'None',
    big2: 'None',
    big3: 'Present',
  },
  {
    criterion: 'Management Plan',
    big1: '6h ED/floor observation · No repeat CT · No NSGY consult',
    big2: 'Admit & observe · No routine repeat CT · No NSGY consult (unless exam declines)',
    big3: 'Admit (SICU) · Repeat head CT · NSGY consult · Anticoagulation reversal · Seizure ppx (Keppra x 7d)',
    isManagement: true,
  },
];

export const BIG_FOOTNOTE =
  '*Modified institutional mBIG protocols sometimes allow isolated low-dose aspirin (81 mg) in BIG 1/2; always verify local trauma center guidelines.';

export interface ChecklistItem {
  letter: string;
  label: string;
  detail: string;
}

export const FAST_HUG_BID: ChecklistItem[] = [
  { letter: 'F', label: 'Feeding', detail: 'Start early enteral nutrition within 24–48h if hemodynamically stable; check goal rate.' },
  { letter: 'A', label: 'Analgesia', detail: 'Pain-first multimodal analgesia (scheduled acetaminophen, regional blocks, PRN opioids).' },
  { letter: 'S', label: 'Sedation', detail: 'Target light sedation (RASS 0 to -1); avoid benzodiazepines to reduce delirium.' },
  { letter: 'T', label: 'Thromboprophylaxis', detail: 'SCDs immediately + chemical VTE ppx (enoxaparin/heparin) once hemostasis assured.' },
  { letter: 'H', label: 'Head of Bed', detail: 'Elevate 30–45 deg (if spine cleared) to prevent VAP and aid cerebral venous drainage.' },
  { letter: 'U', label: 'Ulcer Prophylaxis', detail: 'PPI or H2RA for mechanically ventilated > 48h, coagulopathy, or GI bleed history.' },
  { letter: 'G', label: 'Glycemic Control', detail: 'Target blood glucose 140–180 mg/dL (avoid hypoglycemia < 70 mg/dL).' },
  { letter: 'B', label: 'Breathing Trial', detail: 'Daily paired SAT + SBT (PS 5 / PEEP 5) for every intubated patient meeting criteria.' },
  { letter: 'B', label: 'Bowel Regimen', detail: 'Scheduled senna/docusate/PEG on opioids; monitor flatus and bowel movements.' },
  { letter: 'I', label: 'Indwelling Catheters', detail: 'Daily line/Foley audit — remove unnecessary central lines, A-lines, and Foleys early.' },
  { letter: 'D', label: 'De-escalation of Abx', detail: 'Review cultures at 48–72h, narrow spectrum, and verify planned stop dates.' },
];

export interface ArdsNetRule {
  parameter: string;
  target: string;
  note: string;
}

export const ARDSNET_RULES: ArdsNetRule[] = [
  { parameter: 'Tidal Volume (TV)', target: '6 mL/kg IBW', note: 'Never dose by actual body weight; may drop to 4 mL/kg if Pplat > 30.' },
  { parameter: 'Plateau Pressure (Pplat)', target: '< 30 cmH2O', note: 'Check with 0.5s inspiratory hold; target driving pressure (Pplat − PEEP) < 15.' },
  { parameter: 'Oxygenation Goal', target: 'SpO2 88–95%', note: 'Or PaO2 55–80 mmHg using ARDSNet PEEP/FiO2 ladder.' },
  { parameter: 'Permissive Hypercapnia', target: 'pH >= 7.25', note: 'Increase RR (up to 35) to maintain pH >= 7.25 (avoid in elevated ICP).' },
  { parameter: 'Severe ARDS Adjuncts', target: 'P/F < 150', note: 'Early prone positioning (16h/day), conservative fluids, consider neuromuscular blockade.' },
];

export interface AtlsShockClass {
  metric: string;
  class1: string;
  class2: string;
  class3: string;
  class4: string;
}

export const ATLS_SHOCK_CLASSES: AtlsShockClass[] = [
  { metric: 'Blood Loss (%)', class1: '< 15%', class2: '15–30%', class3: '31–40%', class4: '> 40%' },
  { metric: 'Heart Rate', class1: '< 100', class2: '100–120', class3: '120–140', class4: '> 140' },
  { metric: 'Blood Pressure', class1: 'Normal', class2: 'Normal', class3: 'Decreased', class4: 'Decreased' },
  { metric: 'Pulse Pressure', class1: 'Normal', class2: 'Decreased', class3: 'Decreased', class4: 'Decreased' },
  { metric: 'Respiratory Rate', class1: '14–20', class2: '20–30', class3: '30–40', class4: '> 35' },
  { metric: 'Urine Output (mL/hr)', class1: '> 30', class2: '20–30', class3: '5–15', class4: 'Negligible' },
  { metric: 'Mental Status', class1: 'Slightly anxious', class2: 'Mildly anxious', class3: 'Anxious / Confused', class4: 'Confused / Lethargic' },
  { metric: 'Initial Resuscitation', class1: 'Monitor / Crystalloid', class2: 'Crystalloid (<= 1L)', class3: 'Crystalloid + Blood', class4: 'MTP (1:1:1 Blood)' },
];
