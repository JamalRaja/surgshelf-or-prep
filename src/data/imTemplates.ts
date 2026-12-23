export interface ApTemplate {
  id: string;
  title: string;
  shortTitle: string;
  category: string;
  keywords: string;
  oneLiner: string;
  keyMedications: string[];
  templateText: string;
  floorOrderHighlights: string[];
  hiddenCurriculumPearl: string;
}

export interface HpSkeletonSection {
  id: string;
  section: string;
  timeTarget: string;
  structure: string;
  hiddenCurriculumTip: string;
}

export const IM_AP_TEMPLATES: readonly ApTemplate[] = [
  {
    id: 'adhf',
    title: 'Acute Decompensated Heart Failure (ADHF)',
    shortTitle: 'ADHF',
    category: 'Cardiology',
    keywords: 'adhf chf hfref hfpef heart failure furosemide lasix bumex gdmt diuresis volume overload',
    oneLiner: 'Volume overload (wet) — evaluate perfusion (warm vs. cold) and precipitating trigger.',
    keyMedications: ['Furosemide', 'Bumetanide', 'Metoprolol succinate', 'Lisinopril', 'Entresto', 'Empagliflozin', 'Spironolactone'],
    floorOrderHighlights: [
      'Strict I&Os, daily standing AM weight (same scale), tele',
      'Fluid restriction <= 1.5–2 L/day, low-Na diet (< 2 g/day)',
      'IV Lasix 2–2.5x home total daily PO dose (split BID)',
      'Daily BMP + Mg2+ (replete K+ >= 4.0, Mg2+ >= 2.0)',
    ],
    hiddenCurriculumPearl: 'Always write the exact discharge-to-admission weight delta and home diuretic dose in the first sentence of your Assessment. Continuing home GDMT (do not stop beta-blocker unless cold/shock) is an attending favorite.',
    templateText: `# Acute Decompensated Heart Failure ([HFrEF / HFpEF], EF ___%) — [Warm & Wet / Cold & Wet]
Precipitant: [Dietary/med nonadherence | AFib w/ RVR | Ischemia | HTN urgency | Infection | New arrhythmia]
Admission weight: ___ kg | Current weight: ___ kg (delta: ___ kg) | Net 24h I/O: ___ mL

- IV loop diuretic: Furosemide ___ mg IV BID (2–2.5x home PO total daily dose; target UOP >= 100–150 mL/h in first 6h; check spot urine Na at 2h if poor response)
- Electrolyte & renal monitoring: Daily BMP & Mg2+; replete K+ >= 4.0 mEq/L, Mg2+ >= 2.0 mg/dL
- Strict I&Os, daily AM standing weight, < 2 g Na diet, fluid restriction 1.5–2 L/day
- Rule out acute precipitant: Troponin x2, 12-lead ECG, CXR, BNP/NT-proBNP, TSH
- GDMT reconciliation:
  * Beta-blocker ([metoprolol succinate / carvedilol]): [Continue home dose | Hold if cardiogenic shock / cold]
  * ARNI/ACEi/ARB ([Entresto / lisinopril / losartan]): [Continue if BP & Cr stable]
  * MRA ([spironolactone]) / SGLT2i ([empagliflozin / dapagliflozin]): [Continue / initiate prior to discharge]
- DVT prophylaxis: [Enoxaparin 40 mg SC daily | Heparin 5000 U SC q8h if CrCl < 30]
- Escalation trigger: Notify team if UOP < 0.5 mL/kg/h, Cr rises > 0.5 mg/dL, SBP < 90, or escalating O2.`,
  },
  {
    id: 'cap',
    title: 'Community-Acquired Pneumonia (CAP)',
    shortTitle: 'CAP',
    category: 'Pulmonology / ID',
    keywords: 'cap pneumonia ceftriaxone azithromycin doxycycline levofloxacin curb65 procalcitonin mrsa pseudomonas',
    oneLiner: 'Inpatient non-severe vs. severe CAP; assess MRSA/Pseudomonas risk factors before broadening.',
    keyMedications: ['Ceftriaxone', 'Azithromycin', 'Doxycycline', 'Levofloxacin', 'Vancomycin', 'Cefepime'],
    floorOrderHighlights: [
      'Non-severe inpatient: Ceftriaxone 1–2 g IV q24h + Azithromycin 500 mg IV/PO daily (or Doxycycline)',
      'Respiratory viral panel (COVID/Flu/RSV), sputum/blood cx if severe or MRSA/Pseudo risk',
      'Wean supplemental O2 to target SpO2 92–96% (88–92% if COPD)',
      'Calculate CURB-65 / PSI; plan 5-day total abx if clinically improving',
    ],
    hiddenCurriculumPearl: 'Document explicitly WHY you are (or are not) adding Vancomycin/Cefepime (e.g., no IV abx in past 90d, no prior MRSA/Pseudomonas culture, non-severe). Attendings love stewardship reasoning.',
    templateText: `# Community-Acquired Pneumonia ([Non-severe | Severe]) — CURB-65: ___
O2 requirement: ___ L/min NC (target SpO2 [92–96% | 88–92% COPD])
MRSA / Pseudomonas risk factors: [None | Prior isolate / IV abx w/in 90d / Severe CAP]

- Empiric antibiotics (Day ___ of planned 5 days):
  * Non-severe inpatient: Ceftriaxone 1–2 g IV q24h + Azithromycin 500 mg IV/PO q24h (alt: Doxycycline 100 mg BID or Levofloxacin 750 mg daily monotherapy)
  * If severe or risk factors: add Vancomycin (or Linezolid) and/or Cefepime/Pip-Tazo pending cultures
- Diagnostics: Resp viral panel (COVID-19, Influenza A/B, RSV), urine Strep pneumo & Legionella Ag if severe; blood & sputum cultures if severe or broad-spectrum started
- Check baseline QTc before Azithromycin / FQ
- Supportive care: Incentive spirometry, antipyretics, gentle IV hydration only if hypovolemic
- Step-down criteria: Transition IV -> PO once afebrile x 24h, hemodynamically stable, tolerating PO, and improving O2; stop at Day 5 if clinically stable
- Discharge readiness: Pneumococcal & influenza vaccination status review prior to discharge.`,
  },
  {
    id: 'aki',
    title: 'Acute Kidney Injury (AKI)',
    shortTitle: 'AKI',
    category: 'Nephrology',
    keywords: 'aki acute kidney injury fena feurea prerenal intrinsic atn postrenal renal ultrasound nephrotoxins',
    oneLiner: 'Classify Prerenal vs. Intrinsic vs. Postrenal; stop nephrotoxins and renally dose all meds.',
    keyMedications: ['Furosemide', 'Lactated Ringer', 'Normal Saline', 'Sodium Bicarbonate'],
    floorOrderHighlights: [
      'Hold nephrotoxins: NSAIDs, ACEi/ARB, aminoglycosides, contrast if non-emergent',
      'Renally dose ALL medications (especially abx, DOACs, enoxaparin, morphine)',
      'Order: UA w/ microscopy, urine Na/Cr (FENa or FEUrea if on diuretics), renal ultrasound w/ PVR',
      'Daily BMP, strict I&Os, monitor K+ and acid-base (urgent HD: AEIOU)',
    ],
    hiddenCurriculumPearl: 'Never order FENa alone if the patient received Lasix — explicitly note you are ordering FEUrea (< 35% supports prerenal) alongside urine microscopy for muddy brown casts (ATN).',
    templateText: `# Acute Kidney Injury (KDIGO Stage ___) — Cr ___ (baseline ___; peak ___)
Suspected etiology: [Prerenal | Intrinsic (ATN / AIN / GN) | Postrenal]

- Diagnostics:
  * UA with microscopy (evaluate for muddy brown casts, RBC casts, WBC casts/eosinophils)
  * Spot urine Na, Cr, Urea (calculate FENa; use FEUrea if on loop diuretics)
  * Renal ultrasound with bladder scan / post-void residual (rule out hydronephrosis/obstruction)
  * Orthostatic vitals / bedside volume exam
- Medication & toxin stewardship:
  * HOLD NSAIDs, ACEi/ARB, SGLT2i (if unstable), aminoglycosides, and avoid IV contrast unless essential
  * Renally dose ALL inpatient meds (switch morphine -> hydromorphone/fentanyl; adjust beta-lactams, vanc, enoxaparin)
- Volume management:
  * [Hypovolemic: cautious isotonic crystalloid challenge 250–500 mL & reassess UOP]
  * [Hypervolemic: diuretic challenge; avoid blind fluids]
  * [Obstructive: place Foley catheter & monitor for post-obstructive diuresis]
- Monitoring: Daily BMP & Phos, strict I&Os, continuous tele if K+ >= 5.5 mEq/L
- Urgent HD indications (AEIOU): Acidosis (pH < 7.1), Electrolytes (refractory K+ > 6.5), Intoxication, Overload (refractory), Uremia (pericarditis, encephalopathy, bleeding).`,
  },
  {
    id: 'dka',
    title: 'Diabetic Ketoacidosis (DKA)',
    shortTitle: 'DKA',
    category: 'Endocrine / ICU',
    keywords: 'dka diabetic ketoacidosis insulin drip anion gap k+ hypokalemia beta hydroxybutyrate dextrose bridge',
    oneLiner: 'Volume FIRST, K+ BEFORE insulin, close the Anion Gap (NOT just normalizing glucose).',
    keyMedications: ['Regular Insulin', 'Lactated Ringer', 'Normal Saline', 'D5-0.45% NS', 'Potassium Chloride', 'Insulin Glargine'],
    floorOrderHighlights: [
      'Balanced crystalloid (LR or NS) 1–2 L in first 1–2h, then 250–500 mL/h',
      'Check K+ BEFORE insulin: hold insulin if K+ < 3.3 mEq/L until repleted!',
      'Q1h fingerstick glucose, Q2–4h BMP (track Anion Gap & K+) + beta-hydroxybutyrate',
      'When BG <= 200–250 mg/dL: switch fluid to D5-0.45% NS & continue insulin until AG <= 12',
    ],
    hiddenCurriculumPearl: 'The #1 intern trap is turning off the insulin drip when blood glucose hits 180. Keep insulin running with D5 added until AG <= 12 x 2 checks AND overlap subcutaneous basal insulin by 2 hours before stopping the drip.',
    templateText: `# Diabetic Ketoacidosis ([Mild | Moderate | Severe]) — Gap: ___ | HCO3: ___ | pH: ___ | BG: ___
Precipitant: [Insulin nonadherence | Infection | MI | Stroke | Pancreatitis | SGLT2i (euglycemic DKA)]

- IV Fluids:
  * Start LR (or 0.9% NS) 1–2 L over 1–2h, then 250–500 mL/h adjusted to corrected Na+
  * When BG reaches <= 200–250 mg/dL: switch to D5-0.45% NS @ 150–250 mL/h (keep insulin ON)
- Potassium (CRITICAL — check BEFORE starting insulin):
  * K+ < 3.3 mEq/L: HOLD insulin; replete K+ aggressively until >= 3.3
  * K+ 3.3–5.2 mEq/L: add 20–30 mEq KCl per L IV fluid (goal K+ 4.0–5.0)
  * K+ > 5.2 mEq/L: hold K+ replacement; recheck Q2h
- Insulin:
  * Start regular insulin IV drip 0.1–0.14 units/kg/h (no bolus needed with 0.14 U/kg/h)
  * Target glucose fall 50–75 mg/dL/hr; do NOT stop drip until AG closes!
- Resolution & Transition Criteria (ALL required):
  * BG < 200 AND >= 2 of: HCO3 >= 15, venous pH > 7.3, Anion Gap <= 12
  * Give basal SC insulin (glargine) 2 hours BEFORE discontinuing IV insulin drip
- Workup trigger: CBC, UA/cx, CXR, troponin, ECG, lipase; trend Q1h BG, Q2–4h BMP.`,
  },
  {
    id: 'gi-bleed',
    title: 'Upper / Lower GI Bleed (UGIB / LGIB)',
    shortTitle: 'GI Bleed',
    category: 'Gastroenterology',
    keywords: 'ugib lgib gi bleed melena hematemesis hematochezia pantoprazole ppi octreotide ceftriaxone ekg type screen',
    oneLiner: 'Resuscitate before scoping: 2 large-bore IVs, restrictive Hgb >= 7, PPI +/- octreotide/ceftriaxone.',
    keyMedications: ['Pantoprazole', 'Octreotide', 'Ceftriaxone', 'Lactated Ringer', 'PRBC'],
    floorOrderHighlights: [
      '2 large-bore IVs (16–18G), Type & Screen (crossmatch if unstable), NPO',
      'Transfuse PRBCs for Hgb < 7 g/dL (Hgb < 8 if active CAD/ACS)',
      'UGIB: Pantoprazole 80 mg IV bolus, then 40 mg IV q12h (or 8 mg/h drip)',
      'Cirrhosis/variceal concern: ADD Octreotide + Ceftriaxone 1 g IV q24h (7d SBP/infection ppx)',
    ],
    hiddenCurriculumPearl: 'Hematochezia with hemodynamic instability is an UPPER GI bleed until proven otherwise (~10–15% of brisk UGIB presents with bright red blood per rectum). Always ask about NSAIDs, anticoagulants, and cirrhosis.',
    templateText: `# [Upper | Lower] GI Bleed — [Hematemesis / Melena / Hematochezia]
Hemodynamics: BP ___/___ | HR ___ | Hgb ___ (baseline ___) | INR ___ | Plt ___
Risk factors: [NSAIDs | Anticoagulation/DAPT | Prior ulcer | Cirrhosis / Varices]

- Resuscitation & Access:
  * 2 large-bore peripheral IVs (16–18G), continuous telemetry, NPO for possible endoscopy
  * Isotonic crystalloid resuscitation as needed; active Type & Screen [crossmatch ___ units]
  * Transfusion threshold: PRBCs if Hgb < 7.0 g/dL (or < 8.0 g/dL with active CAD/ACS; do not over-transfuse in variceal bleed)
- Coagulopathy & Medications:
  * HOLD all anticoagulants, antiplatelets (discuss with Cards if recent stent), and NSAIDs
  * UGIB: Pantoprazole 80 mg IV bolus, then 40 mg IV BID (consider continuous drip if high-risk stigmata)
  * If cirrhosis / suspected varices:
    - Octreotide 50 mcg IV bolus, then 50 mcg/h infusion x 3–5 days
    - Ceftriaxone 1 g IV q24h x 7 days (improves mortality & rebleeding)
- Monitoring & Diagnostics:
  * Q4–6h CBC until stable, BMP (BUN/Cr ratio), LFTs, coags, lactate if hypotensive
  * GI consult for EGD (within 24h; <= 12h if variceal) vs. colonoscopy / CTA if brisk LGIB.`,
  },
  {
    id: 'sepsis',
    title: 'Sepsis / Septic Shock (SEP-1)',
    shortTitle: 'Sepsis',
    category: 'Critical Care / ID',
    keywords: 'sepsis septic shock sep1 lactate 30 ml/kg blood cultures norepinephrine levophed vasopressin broad spectrum',
    oneLiner: 'Time is tissue: blood cx x2, broad-spectrum abx within 1h, 30 mL/kg crystalloid, MAP >= 65.',
    keyMedications: ['Vancomycin', 'Cefepime', 'Piperacillin-Tazobactam', 'Meropenem', 'Norepinephrine', 'Vasopressin', 'Lactated Ringer'],
    floorOrderHighlights: [
      'Blood cultures x2 (different sites) BEFORE abx — never delay abx > 45 min',
      'Balanced crystalloid (LR preferred over NS) 30 mL/kg if lactate >= 4 or hypotension',
      'Repeat lactate within 2–4h if initial >= 2.0 mmol/L (track clearance)',
      'First-line pressor: Norepinephrine (Levophed) to maintain MAP >= 65 mmHg',
    ],
    hiddenCurriculumPearl: 'For a tight oral presentation, anchor SEP-1 immediately: (1) Suspected source, (2) Initial & repeat lactate, (3) Total mL/kg fluid given so far, (4) Exact antibiotic start time and de-escalation plan.',
    templateText: `# [Sepsis | Septic Shock] — Suspected Source: [Pulmonary | Urinary | Intra-abd | SSTI | Line | Unknown]
Lactate: initial ___ -> repeat ___ | MAP: ___ mmHg | qSOFA / SOFA: ___

- Hour-1 Bundle (SEP-1):
  * Blood cultures x2 sets (peripheral + line if indwelling) BEFORE antibiotics
  * Broad-spectrum IV antibiotics within 1 hour: [e.g., Vancomycin + Cefepime/Pip-Tazo/Meropenem]
  * Source control: [Drain/debride abscess | Remove infected line | Foley/stent if obstructing stone]
- Fluids & Hemodynamics:
  * Balanced crystalloid (LR preferred) 30 mL/kg IV bolus for hypotension or lactate >= 4.0 mmol/L; reassess volume responsiveness (dynamic exam, UOP, capillary refill) before extra boluses
  * If MAP < 65 mmHg despite fluids -> start Norepinephrine (Levophed) targeting MAP >= 65 (add Vasopressin 0.03 U/min if escalating)
  * If refractory shock -> Hydrocortisone 50 mg IV q6h
- Monitoring & Diagnostics:
  * Repeat lactate in 2–4 hours until normalized (< 2.0 mmol/L)
  * Trend CBC, CMP, coags, procalcitonin (optional), UA/cx, CXR, respiratory viral panel
  * Strict I&Os (goal UOP >= 0.5 mL/kg/h), continuous telemetry & pulse oximetry
- Stewardship: Daily culture review to narrow antibiotics within 48–72 hours.`,
  },
];

export const MS3_HP_SKELETON: readonly HpSkeletonSection[] = [
  {
    id: 'hp-cc-oneliner',
    section: '1. One-Liner & Chief Complaint',
    timeTarget: '15 sec',
    structure: '[Age] [sex] with PMH of [2–3 most relevant conditions] presenting with [chief complaint] x [duration].',
    hiddenCurriculumTip: 'Leave out irrelevant distant PMH (e.g., appendectomy in 1994) from the opening sentence. Frame the patient so your attending predicts the diagnosis by word 12.',
  },
  {
    id: 'hp-hpi',
    section: '2. History of Present Illness (HPI)',
    timeTarget: '90 sec',
    structure: 'Chronological story from baseline state -> onset -> character/severity -> associated positives & pertinent negatives -> ED/outside workup & interventions.',
    hiddenCurriculumTip: 'End your HPI with the "ED paragraph": vitals trend, key labs/imaging, and exact meds/fluids already given (e.g., "Received 2 L LR, Ceftriaxone, and Azithromycin in ED").',
  },
  {
    id: 'hp-pmh-meds',
    section: '3. PMH, Meds, Allergies & Social/Family',
    timeTarget: '30 sec',
    structure: 'Group meds by condition (CV, pulm, endocrine, anticoag); always verify medication adherence & recent antibiotic/steroid use; document reaction type for allergies.',
    hiddenCurriculumTip: 'Ask "How many days in the last week did you miss a dose?" rather than "Are you taking your meds?" — nonadherence drives > 30% of ADHF and DKA admissions.',
  },
  {
    id: 'hp-pe',
    section: '4. Focused Physical Exam & Vitals',
    timeTarget: '30 sec',
    structure: 'Vitals (T, HR, BP, RR, SpO2 on X L O2 + trend), General, then focused organ systems: JVP/crackles/edema for HF; mental status/cap refill for sepsis; peritoneal signs for belly pain.',
    hiddenCurriculumTip: 'Never recite "normal" findings robotically for 5 minutes. Say "Other systems unremarkable except..." and always report O2 flow rate next to SpO2.',
  },
  {
    id: 'hp-data',
    section: '5. Labs & Imaging Summary',
    timeTarget: '30 sec',
    structure: 'Lead with abnormal labs and comparison to baseline (Cr 2.4 vs baseline 0.9; Hgb 6.8 vs 11.2), then concise 1-line imaging reads you personally looked at.',
    hiddenCurriculumTip: 'Always open the actual CXR or CT image before rounds — saying "I reviewed the CXR and agree there is a RLL consolidation without effusion" stands out immediately.',
  },
  {
    id: 'hp-ap',
    section: '6. Assessment & Problem-Based Plan',
    timeTarget: '2–3 min',
    structure: 'Repeat sharp 1-liner + ranked differential (must-not-miss first). Then Problem #1 (acute primary), Problem #2, chronic active meds, and ends with FEN/GI/DVT Prophylaxis + Disposition + Code Status.',
    hiddenCurriculumTip: 'Every active problem gets 3 bullets: (1) Why it is happening / trending status, (2) Diagnostic next step, (3) Therapeutic action + exact contingency ("Call if...").',
  },
];
