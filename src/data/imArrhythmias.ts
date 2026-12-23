export type FlowchartId = 'afib-rvr' | 'svt-vt' | 'brady-avb';

export type NodeTone = 'neutral' | 'safe' | 'warn' | 'danger';

export interface FlowchartCrossLink {
  label: string;
  to: string;
  tag: 'Strip' | 'ACLS' | 'AP/EP';
}

export interface FlowchartChoice {
  label: string;
  detail?: string;
  nextNodeId: string;
  tone?: NodeTone;
}

export interface FlowchartNode {
  id: string;
  stepTag: string;
  question: string;
  context?: string;
  isTerminal?: boolean;
  terminalBadge?: string;
  tone?: NodeTone;
  actions?: string[];
  dosingOrOrders?: string[];
  trap?: string;
  pearl?: string;
  crossLinks?: FlowchartCrossLink[];
  choices?: FlowchartChoice[];
}

export interface ArrhythmiaFlowchart {
  id: FlowchartId;
  shortTitle: string;
  title: string;
  subtitle: string;
  startNodeId: string;
  keyDrugs: string[];
  searchKeywords: string;
  telemetryLinks: FlowchartCrossLink[];
  nodes: Record<string, FlowchartNode>;
}

export const ARRHYTHMIA_FLOWCHARTS: readonly ArrhythmiaFlowchart[] = [
  {
    id: 'afib-rvr',
    shortTitle: 'A-Fib with RVR',
    title: 'Atrial Fibrillation with RVR',
    subtitle: 'Hemodynamic triage, rate vs. rhythm control, pre-excitation traps, and stroke prevention.',
    startNodeId: 'afib-stability',
    keyDrugs: ['Metoprolol', 'Diltiazem', 'Amiodarone', 'Digoxin', 'Apixaban', 'Warfarin'],
    searchKeywords: 'afib rvr atrial fibrillation rate control rhythm control cardioversion cha2ds2-vasc anticoagulation wpw diltiazem metoprolol amiodarone',
    telemetryLinks: [
      { label: 'AFib with RVR Strip', to: '/im/telemetry?tab=drill&item=afib-rvr', tag: 'Strip' },
      { label: 'Post-Op AFib Protocol', to: '/im/telemetry?tab=acls&item=acls-postop-afib', tag: 'ACLS' },
      { label: 'Class II (Beta-Blockers)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-ii', tag: 'AP/EP' },
      { label: 'Class IV (Non-DHP CCB)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-iv', tag: 'AP/EP' },
    ],
    nodes: {
      'afib-stability': {
        id: 'afib-stability',
        stepTag: 'STEP 01 · TRIAGE',
        question: 'Is the patient hemodynamically unstable due to A-Fib with RVR?',
        context: 'Assess for hypotension (SBP < 90 mmHg), acute altered mental status, ischemic chest pain, signs of shock, or acute decompensated heart failure / pulmonary edema.',
        choices: [
          {
            label: 'YES — Unstable',
            detail: 'Hypotension, shock, AMS, ischemia, or flash pulmonary edema',
            nextNodeId: 'afib-unstable',
            tone: 'danger',
          },
          {
            label: 'NO — Hemodynamically Stable',
            detail: 'Alert, perfusing well, no acute ischemia or shock',
            nextNodeId: 'afib-trigger',
            tone: 'safe',
          },
        ],
      },
      'afib-unstable': {
        id: 'afib-unstable',
        stepTag: 'TERMINAL · EMERGENT',
        isTerminal: true,
        terminalBadge: 'IMMEDIATE SYNCHRONIZED CARDIOVERSION',
        tone: 'danger',
        question: 'Synchronized Direct-Current Cardioversion (DCCV)',
        actions: [
          'Call Rapid Response / Code Team, place on continuous telemetry, 2 large-bore IVs, supplemental O2.',
          'Deliver synchronized cardioversion at 120–200 J biphasic (ensure SYNC marker is ON to avoid R-on-T inducing VFib).',
          'Sedate rapidly with Etomidate or low-dose Propofol if awake and time permits — do not delay if obtunded.',
          'Start therapeutic anticoagulation concurrently if no contraindication (do NOT delay shock for anticoagulation).',
        ],
        dosingOrOrders: [
          'Energy: 120–200 J biphasic (escalate to max energy if refractory)',
          'Post-shock: Stat 12-lead ECG, electrolytes (target K+ >= 4.0, Mg2+ >= 2.0)',
        ],
        trap: 'Verify whether RVR is a secondary driver (sepsis, PE, GI bleed, hypovolemia) before blaming A-Fib alone — shocking sepsis-driven AFib rarely holds sinus rhythm.',
        crossLinks: [
          { label: 'AFib with RVR Strip', to: '/im/telemetry?tab=drill&item=afib-rvr', tag: 'Strip' },
          { label: 'Post-Op AFib ACLS', to: '/im/telemetry?tab=acls&item=acls-postop-afib', tag: 'ACLS' },
        ],
      },
      'afib-trigger': {
        id: 'afib-trigger',
        stepTag: 'STEP 02 · ETIOLOGY & QRS CHECK',
        question: 'Evaluate secondary triggers & check the 12-lead ECG for pre-excitation (WPW):',
        context: 'Rule out sepsis, hypoxia, PE, pain, hypovolemia, GI bleed, alcohol withdrawal, thyrotoxicosis, and post-op catecholamine surge. Check for irregular wide-complex delta waves.',
        choices: [
          {
            label: 'Secondary / Compensatory RVR',
            detail: 'Sepsis, bleed, hypovolemia, hypoxia driving HR',
            nextNodeId: 'afib-secondary',
            tone: 'warn',
          },
          {
            label: 'Irregular Wide-Complex / Suspected WPW',
            detail: 'Fast, irregular, varying QRS width (pre-excited AFib)',
            nextNodeId: 'afib-wpw',
            tone: 'danger',
          },
          {
            label: 'Primary Narrow-Complex AFib RVR',
            detail: 'No WPW pattern; address rate vs. rhythm strategy',
            nextNodeId: 'afib-ef-check',
            tone: 'safe',
          },
        ],
      },
      'afib-secondary': {
        id: 'afib-secondary',
        stepTag: 'TERMINAL · TREAT CAUSE FIRST',
        isTerminal: true,
        terminalBadge: 'AVOID AGGRESSIVE RATE CONTROL',
        tone: 'warn',
        question: 'Treat the Underlying Trigger Before Pushing AV Nodal Blockers',
        actions: [
          'Resuscitate the primary driver: IV fluids/antibiotics for sepsis, transfusion for hemorrhage, O2/anticoagulation for PE, analgesia/benzos for withdrawal.',
          'Aggressive IV metoprolol or diltiazem in a tank-empty septic patient can precipitate cardiovascular collapse.',
          'If HR remains persistently > 130–140 bpm after resuscitation and BP tolerates, consider gentle low-dose beta-blocker or IV amiodarone.',
        ],
        pearl: 'Check K+ (>= 4.0 mEq/L) and Mg2+ (>= 2.0 mg/dL) early — repletion alone improves spontaneous conversion and rate response.',
        crossLinks: [
          { label: 'Post-Op AFib Protocol', to: '/im/telemetry?tab=acls&item=acls-postop-afib', tag: 'ACLS' },
        ],
      },
      'afib-wpw': {
        id: 'afib-wpw',
        stepTag: 'TERMINAL · HIGH-RISK TRAP',
        isTerminal: true,
        terminalBadge: 'AVOID ALL AV NODAL BLOCKERS',
        tone: 'danger',
        question: 'Pre-Excited A-Fib (WPW) Management',
        actions: [
          'DO NOT give Adenosine, Beta-Blockers, Diltiazem/Verapamil, or Digoxin (blocking the AV node forces all impulses down the accessory pathway -> VFib).',
          'If stable: give IV Procainamide (15–17 mg/kg or 20–50 mg/min infusion) to slow accessory pathway conduction.',
          'If unstable or worsening hypotension: immediate synchronized DCCV.',
        ],
        trap: 'Remember the mnemonic ABCD: NEVER give Adenosine, Beta-blockers, CCBs, or Digoxin in pre-excited A-Fib.',
        crossLinks: [
          { label: 'Class IA (Procainamide)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-ia', tag: 'AP/EP' },
          { label: 'Monomorphic VT Strip', to: '/im/telemetry?tab=drill&item=monomorphic-vt', tag: 'Strip' },
        ],
      },
      'afib-ef-check': {
        id: 'afib-ef-check',
        stepTag: 'STEP 03 · CARDIAC FUNCTION',
        question: 'What is the patient’s left ventricular systolic function (LVEF)?',
        context: 'Non-dihydropyridine calcium channel blockers (diltiazem, verapamil) are negative inotropes and worsen decompensated HFrEF.',
        choices: [
          {
            label: 'Preserved EF (HFpEF / Normal LV >= 40–50%)',
            detail: 'No acute decompensated HFrEF',
            nextNodeId: 'afib-rate-preserved',
            tone: 'safe',
          },
          {
            label: 'Reduced EF (HFrEF <= 40%) or Decompensated HF',
            detail: 'Acute pulmonary edema or known severe systolic dysfunction',
            nextNodeId: 'afib-rate-hfref',
            tone: 'warn',
          },
          {
            label: 'Consider Rhythm Control',
            detail: 'Young, symptomatic, new-onset (<48h), or refractory to rate control',
            nextNodeId: 'afib-rhythm-anticoag',
            tone: 'neutral',
          },
        ],
      },
      'afib-rate-preserved': {
        id: 'afib-rate-preserved',
        stepTag: 'STEP 04 · RATE CONTROL',
        question: 'Rate Control in Preserved EF (Lenient target HR < 110 bpm; < 80 if symptomatic)',
        actions: [
          'First-line: IV Metoprolol tartrate 2.5–5 mg q5min (up to 3 doses) -> transition to PO metoprolol tartrate/succinate.',
          'Alternative (or preferred in severe COPD/asthma): IV Diltiazem 0.25 mg/kg bolus (max ~20 mg) over 2 min, then 5–15 mg/hr drip.',
          'Never routinely stack IV beta-blocker and IV diltiazem simultaneously (high risk of profound bradycardia / AV block).',
        ],
        pearl: 'Proceed to Step 05 to verify duration, rhythm-control eligibility, and CHA2DS2-VASc anticoagulation.',
        choices: [
          {
            label: 'Proceed to Anticoagulation & Rhythm Check',
            nextNodeId: 'afib-rhythm-anticoag',
            tone: 'safe',
          },
        ],
        crossLinks: [
          { label: 'Class II (Beta-Blockers)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-ii', tag: 'AP/EP' },
          { label: 'Class IV (Diltiazem)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-iv', tag: 'AP/EP' },
        ],
      },
      'afib-rate-hfref': {
        id: 'afib-rate-hfref',
        stepTag: 'STEP 04 · HFrEF RATE CONTROL',
        question: 'Rate Control in HFrEF / Acute Decompensated Heart Failure',
        actions: [
          'AVOID diltiazem and verapamil (negative inotropy precipitates cardiogenic shock).',
          'Avoid aggressive IV beta-blockers while acutely wet/hypoperfused; prioritize IV diuresis first.',
          'Safe inpatient options: IV Amiodarone (150 mg bolus over 10 min, then 1 mg/min x 6h, then 0.5 mg/min) OR IV/PO Digoxin (for sedentary/decompensated patients; watch renal function & K+).',
        ],
        pearl: 'Once euvolemic, transition to guideline-directed oral beta-blocker (metoprolol succinate or carvedilol).',
        choices: [
          {
            label: 'Proceed to Anticoagulation & Rhythm Check',
            nextNodeId: 'afib-rhythm-anticoag',
            tone: 'safe',
          },
        ],
        crossLinks: [
          { label: 'Class III (Amiodarone)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-iii', tag: 'AP/EP' },
        ],
      },
      'afib-rhythm-anticoag': {
        id: 'afib-rhythm-anticoag',
        stepTag: 'TERMINAL · ANTICOAGULATION & RHYTHM',
        isTerminal: true,
        terminalBadge: 'STROKE PREVENTION CHECK',
        tone: 'safe',
        question: 'Anticoagulation (CHA2DS2-VASc) & Cardioversion Timing',
        actions: [
          'Calculate CHA2DS2-VASc: C (CHF +1), H (HTN +1), A2 (Age >=75 +2), D (DM +1), S2 (Stroke/TIA +2), V (Vascular dz +1), A (Age 65–74 +1), Sc (Female +1).',
          'Initiate long-term OAC (DOAC preferred over warfarin unless mechanical valve / mod-severe mitral stenosis) for Men >= 2, Women >= 3 (consider at 1M / 2F).',
          'If planning elective cardioversion & duration >= 48h (or unknown): MUST anticoagulate >= 3 weeks pre-DCCV OR perform TEE to exclude LAA thrombus, followed by >= 4 weeks post-DCCV.',
        ],
        dosingOrOrders: [
          'Apixaban: 5 mg PO BID (reduce to 2.5 mg BID if >=2 of: Age >=80, Wt <=60 kg, Cr >=1.5)',
          'Rivaroxaban: 20 mg PO daily with dinner (15 mg if CrCl 15–50)',
          'Baseline workup: TSH, TTE, CBC, BMP, Mg2+, consider sleep apnea screen',
        ],
        trap: 'Stroke risk does NOT go away after successful rhythm control or cardioversion — base long-term anticoagulation on CHA2DS2-VASc, not whether the patient is in sinus rhythm today.',
        crossLinks: [
          { label: 'AFib with RVR Strip', to: '/im/telemetry?tab=drill&item=afib-rvr', tag: 'Strip' },
          { label: 'QTc Calculator', to: '/im/telemetry?tab=stemi-qtc&item=calc-qtc', tag: 'ACLS' },
        ],
      },
    },
  },
  {
    id: 'svt-vt',
    shortTitle: 'SVT vs. VT',
    title: 'SVT vs. VT (Tachyarrhythmia Approach)',
    subtitle: 'Hemodynamic check, QRS width, regularity, and safe pharmacologic escalation.',
    startNodeId: 'tach-stability',
    keyDrugs: ['Adenosine', 'Metoprolol', 'Diltiazem', 'Amiodarone', 'Procainamide', 'Magnesium'],
    searchKeywords: 'svt vt avnrt wide complex tachycardia narrow complex wct adenosine vagal valsalva torsades procainamide amiodarone synchronized cardioversion',
    telemetryLinks: [
      { label: 'SVT (AVNRT) Strip', to: '/im/telemetry?tab=drill&item=svt-avnrt', tag: 'Strip' },
      { label: 'Monomorphic VT Strip', to: '/im/telemetry?tab=drill&item=monomorphic-vt', tag: 'Strip' },
      { label: 'Torsades Strip', to: '/im/telemetry?tab=drill&item=torsades', tag: 'Strip' },
      { label: 'Adenosine AP View', to: '/im/telemetry?tab=antiarrhythmics&item=adenosine', tag: 'AP/EP' },
    ],
    nodes: {
      'tach-stability': {
        id: 'tach-stability',
        stepTag: 'STEP 01 · HEMODYNAMICS',
        question: 'Is the patient unstable (HR typically >= 150 bpm causing shock, hypotension, AMS, chest pain, or acute HF)?',
        context: 'First rule out sinus tachycardia compensating for sepsis, pain, hypovolemia, or hemorrhage.',
        choices: [
          {
            label: 'YES — Unstable with Pulse',
            detail: 'Hypotension, ischemic CP, AMS, shock',
            nextNodeId: 'tach-unstable',
            tone: 'danger',
          },
          {
            label: 'NO — Stable',
            detail: 'Obtain stat 12-lead ECG and measure QRS width',
            nextNodeId: 'tach-qrs',
            tone: 'safe',
          },
        ],
      },
      'tach-unstable': {
        id: 'tach-unstable',
        stepTag: 'TERMINAL · EMERGENT',
        isTerminal: true,
        terminalBadge: 'SYNCHRONIZED DCCV / DEFIB',
        tone: 'danger',
        question: 'Immediate Electrical Therapy',
        actions: [
          'Regular Narrow (SVT): Synchronized DCCV 50–100 J biphasic.',
          'Regular Wide (Monomorphic VT): Synchronized DCCV 100 J biphasic.',
          'Irregular Wide (Polymorphic VT / Torsades): UNSYNCHRONIZED Defibrillation (high energy) — sync mode cannot reliably track chaotic QRS peaks.',
          'Pulseless VT / VFib: Start CPR immediately, defibrillate, follow ACLS arrest algorithm.',
        ],
        crossLinks: [
          { label: 'Monomorphic VT Strip', to: '/im/telemetry?tab=drill&item=monomorphic-vt', tag: 'Strip' },
          { label: 'Torsades Strip', to: '/im/telemetry?tab=drill&item=torsades', tag: 'Strip' },
        ],
      },
      'tach-qrs': {
        id: 'tach-qrs',
        stepTag: 'STEP 02 · QRS WIDTH',
        question: 'What is the QRS duration on the 12-lead ECG?',
        choices: [
          {
            label: 'Narrow QRS (< 120 ms)',
            detail: 'Supraventricular origin (sinus tach, SVT, AFib, AFlutter)',
            nextNodeId: 'tach-narrow-reg',
            tone: 'safe',
          },
          {
            label: 'Wide QRS (>= 120 ms)',
            detail: 'Treat as VT until proven otherwise (~80% of WCTs are VT)',
            nextNodeId: 'tach-wide-reg',
            tone: 'warn',
          },
        ],
      },
      'tach-narrow-reg': {
        id: 'tach-narrow-reg',
        stepTag: 'STEP 03 · NARROW REGULARITY',
        question: 'Is the narrow-complex rhythm regular or irregularly irregular?',
        choices: [
          {
            label: 'Regular (SVT / AFlutter)',
            detail: 'Constant R–R intervals; absent/buried P waves or sawtooth F waves',
            nextNodeId: 'tach-svt-rx',
            tone: 'safe',
          },
          {
            label: 'Irregularly Irregular (AFib / MAT)',
            detail: 'Varying R–R intervals; no consistent P wave pattern',
            nextNodeId: 'tach-narrow-irreg',
            tone: 'neutral',
          },
        ],
      },
      'tach-svt-rx': {
        id: 'tach-svt-rx',
        stepTag: 'TERMINAL · SVT MANAGEMENT',
        isTerminal: true,
        terminalBadge: 'VAGAL → ADENOSINE',
        tone: 'safe',
        question: 'Regular Narrow-Complex Tachycardia (AVNRT / AVRT / AFlutter)',
        actions: [
          '1st: Modified Valsalva maneuver (blow into 10 mL syringe x 15s semi-recumbent -> lay flat + passive leg raise).',
          '2nd: Rapid IV Adenosine 6 mg (proximal large-bore IV, immediate 20 mL NS flush). If no conversion in 1–2 min, give 12 mg IV push.',
          '3rd (if refractory or flutter unmasked): IV Diltiazem or IV Metoprolol for rate control.',
          'If adenosine slows ventricular rate transiently and reveals sawtooth F waves -> diagnose Atrial Flutter (2:1).',
        ],
        trap: 'Warn the patient before Adenosine: brief flushing, chest pressure, and impending-doom sensation lasting ~5–10 seconds during transient AV block. Avoid in severe reactive bronchospasm or heart transplant.',
        crossLinks: [
          { label: 'SVT (AVNRT) Strip', to: '/im/telemetry?tab=drill&item=svt-avnrt', tag: 'Strip' },
          { label: 'AFlutter 2:1 Strip', to: '/im/telemetry?tab=drill&item=aflutter-2-1', tag: 'Strip' },
          { label: 'Adenosine AP View', to: '/im/telemetry?tab=antiarrhythmics&item=adenosine', tag: 'AP/EP' },
        ],
      },
      'tach-narrow-irreg': {
        id: 'tach-narrow-irreg',
        stepTag: 'TERMINAL · IRREGULAR NARROW',
        isTerminal: true,
        terminalBadge: 'AFIB vs. MAT',
        tone: 'neutral',
        question: 'Irregularly Irregular Narrow-Complex Tachycardia',
        actions: [
          'If absent P waves: A-Fib with RVR -> follow the A-Fib with RVR flowchart (check EF, triggers, CHA2DS2-VASc).',
          'If >= 3 distinct P-wave morphologies with HR > 100 bpm: Multifocal Atrial Tachycardia (MAT), classically severe COPD. Treat hypoxia/bronchospasm and replete Mg2+/K+.',
        ],
        crossLinks: [
          { label: 'AFib with RVR Strip', to: '/im/telemetry?tab=drill&item=afib-rvr', tag: 'Strip' },
          { label: 'A-Fib Flowchart', to: '/im/arrhythmias?tree=afib-rvr', tag: 'ACLS' },
        ],
      },
      'tach-wide-reg': {
        id: 'tach-wide-reg',
        stepTag: 'STEP 03 · WIDE REGULARITY',
        question: 'Is the wide-complex rhythm monomorphic & regular, or polymorphic & irregular?',
        context: 'Clues favoring VT over SVT with aberrancy: AV dissociation, capture/fusion beats, extreme axis deviation, concordance across V1–V6, age > 35 with CAD/prior MI.',
        choices: [
          {
            label: 'Regular Monomorphic WCT',
            detail: 'Uniform wide QRS shape; assume VT until proven otherwise',
            nextNodeId: 'tach-mono-vt',
            tone: 'warn',
          },
          {
            label: 'Irregular Polymorphic WCT',
            detail: 'Twisting QRS axis (Torsades) or pre-excited AFib',
            nextNodeId: 'tach-poly-vt',
            tone: 'danger',
          },
        ],
      },
      'tach-mono-vt': {
        id: 'tach-mono-vt',
        stepTag: 'TERMINAL · MONOMORPHIC VT',
        isTerminal: true,
        terminalBadge: 'ASSUME VT UNTIL PROVEN OTHERWISE',
        tone: 'warn',
        question: 'Stable Regular Wide-Complex Tachycardia',
        actions: [
          'First-line antiarrhythmic: IV Amiodarone 150 mg over 10 min (then 1 mg/min infusion) OR IV Procainamide 20–50 mg/min (stop if hypotension, QRS widens > 50%, or total 17 mg/kg).',
          'Avoid Procainamide in prolonged baseline QT or acute severe HF; avoid Verapamil/Diltiazem in ANY unknown WCT (causes fatal collapse if VT).',
          'Adenosine 6 mg may be considered ONLY if regular monomorphic WCT is strongly suspected to be SVT with known aberrancy.',
        ],
        pearl: 'Check K+, Mg2+, troponin, and place defibrillator pads immediately — stable VT can decompensate without warning.',
        crossLinks: [
          { label: 'Monomorphic VT Strip', to: '/im/telemetry?tab=drill&item=monomorphic-vt', tag: 'Strip' },
          { label: 'Class III (Amiodarone)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-iii', tag: 'AP/EP' },
          { label: 'Class IA (Procainamide)', to: '/im/telemetry?tab=antiarrhythmics&item=vw-ia', tag: 'AP/EP' },
        ],
      },
      'tach-poly-vt': {
        id: 'tach-poly-vt',
        stepTag: 'TERMINAL · POLYMORPHIC VT / TORSADES',
        isTerminal: true,
        terminalBadge: 'IV MAGNESIUM + STOP QT DRUGS',
        tone: 'danger',
        question: 'Polymorphic VT / Torsades de Pointes (TdP)',
        actions: [
          'If prolonged baseline QTc (Torsades): IV Magnesium Sulfate 2 g over 5–15 min immediately (even if serum Mg2+ is normal).',
          'Discontinue all QT-prolonging medications (haloperidol, ondansetron, fluoroquinolones, macrolides, methadone, sotalol).',
          'Replete K+ to >= 4.5 mEq/L. For refractory TdP, overdrive pace (HR ~100 bpm) or cautious isoproterenol (avoid in congenital LQTS).',
          'If normal baseline QTc: suspect acute myocardial ischemia -> emergent cath lab / ACS pathway.',
        ],
        crossLinks: [
          { label: 'Torsades Strip', to: '/im/telemetry?tab=drill&item=torsades', tag: 'Strip' },
          { label: 'QTc Calculator', to: '/im/telemetry?tab=stemi-qtc&item=calc-qtc', tag: 'ACLS' },
        ],
      },
    },
  },
  {
    id: 'brady-avb',
    shortTitle: 'Bradycardia / AVB',
    title: 'Bradycardia & AV Heart Blocks',
    subtitle: 'Mobitz I vs. Mobitz II vs. 3rd-degree block, atropine limits, and pacing indications.',
    startNodeId: 'brady-stability',
    keyDrugs: ['Atropine', 'Epinephrine', 'Dopamine', 'Glucagon', 'Calcium'],
    searchKeywords: 'bradycardia av block avb mobitz 1 mobitz 2 wenckebach 3rd degree complete heart block chb atropine pacing transcutaneous transvenous pacemaker',
    telemetryLinks: [
      { label: 'Mobitz I (Wenckebach)', to: '/im/telemetry?tab=drill&item=mobitz-1', tag: 'Strip' },
      { label: 'Mobitz II Strip', to: '/im/telemetry?tab=drill&item=mobitz-2', tag: 'Strip' },
      { label: '3rd-Degree AVB Strip', to: '/im/telemetry?tab=drill&item=third-degree-avb', tag: 'Strip' },
      { label: 'Bradycardia ACLS', to: '/im/telemetry?tab=acls&item=acls-brady', tag: 'ACLS' },
    ],
    nodes: {
      'brady-stability': {
        id: 'brady-stability',
        stepTag: 'STEP 01 · PERFUSION CHECK',
        question: 'Is HR < 50 bpm causing symptomatic hypotension, altered mental status, shock, ischemic chest pain, or acute HF?',
        context: 'Asymptomatic sinus bradycardia during sleep or in conditioned athletes requires observation only.',
        choices: [
          {
            label: 'YES — Symptomatic / Unstable',
            detail: 'Signs of hypoperfusion or syncope',
            nextNodeId: 'brady-atropine',
            tone: 'danger',
          },
          {
            label: 'NO — Asymptomatic / Stable',
            detail: 'Classify the exact AV block on 12-lead ECG',
            nextNodeId: 'brady-classify',
            tone: 'safe',
          },
        ],
      },
      'brady-atropine': {
        id: 'brady-atropine',
        stepTag: 'STEP 02 · IMMEDIATE STABILIZATION',
        question: 'Initiate ACLS Bradycardia Pathway + Inspect Block Level',
        actions: [
          'First-line medication: IV Atropine 1 mg bolus q3–5 min (max total dose 3 mg).',
          'Apply transcutaneous pacing pads immediately while evaluating rhythm.',
          'If Atropine ineffective (common in infranodal Mobitz II / 3rd-degree AVB): start transcutaneous pacing AND/OR Epinephrine infusion (2–10 mcg/min) or Dopamine (5–20 mcg/kg/min).',
        ],
        trap: 'Atropine works at the AV node (muscarinic). It frequently FAILS in Mobitz II and 3rd-degree AV block (infranodal His-Purkinje disease) and in denervated heart transplant recipients.',
        choices: [
          {
            label: 'Classify Underlying Rhythm / Pacing Need',
            nextNodeId: 'brady-classify',
            tone: 'warn',
          },
        ],
        crossLinks: [
          { label: 'Bradycardia ACLS', to: '/im/telemetry?tab=acls&item=acls-brady', tag: 'ACLS' },
        ],
      },
      'brady-classify': {
        id: 'brady-classify',
        stepTag: 'STEP 03 · ECG CLASSIFICATION',
        question: 'Examine the PR interval and P-to-QRS relationship on telemetry / 12-lead ECG:',
        choices: [
          {
            label: '1st-Degree / Mobitz I (Wenckebach)',
            detail: 'Progressive PR prolongation until a dropped QRS (grouped beating)',
            nextNodeId: 'brady-mobitz1',
            tone: 'safe',
          },
          {
            label: 'Mobitz II (2nd-Degree Type 2)',
            detail: 'CONSTANT PR interval with sudden non-conducted P waves',
            nextNodeId: 'brady-mobitz2',
            tone: 'warn',
          },
          {
            label: '3rd-Degree (Complete Heart Block)',
            detail: 'Complete AV dissociation; independent regular P–P and R–R',
            nextNodeId: 'brady-chb',
            tone: 'danger',
          },
        ],
      },
      'brady-mobitz1': {
        id: 'brady-mobitz1',
        stepTag: 'TERMINAL · BENIGN / NODAL',
        isTerminal: true,
        terminalBadge: 'OBSERVE & REVERSE TRIGGERS',
        tone: 'safe',
        question: 'Mobitz Type I (Wenckebach) — AV Nodal Level',
        actions: [
          'If asymptomatic: monitor on telemetry, hold offending AV nodal blockers (beta-blockers, diltiazem, verapamil, digoxin), check electrolytes and inferior ischemia.',
          'Permanent pacemaker is NOT routinely indicated unless persistently symptomatic with no reversible cause.',
          'If transiently symptomatic: responds reliably to IV Atropine 1 mg.',
        ],
        pearl: 'Remember: "Longer, longer, longer, drop — then you have a Wenckebach." Typically narrow QRS and benign prognosis.',
        crossLinks: [
          { label: 'Mobitz I Strip', to: '/im/telemetry?tab=drill&item=mobitz-1', tag: 'Strip' },
        ],
      },
      'brady-mobitz2': {
        id: 'brady-mobitz2',
        stepTag: 'TERMINAL · HIGH-RISK INFRANODAL',
        isTerminal: true,
        terminalBadge: 'PACING INDICATED (EVEN IF ASYMPTOMATIC)',
        tone: 'warn',
        question: 'Mobitz Type II — His-Purkinje Disease',
        actions: [
          'High risk of abrupt progression to complete heart block and asystole.',
          'Place transcutaneous pacing pads on standby immediately and admit to telemetry / CCU.',
          'Urgent Cardiology / Electrophysiology consult for permanent pacemaker (PPM) — even if currently asymptomatic (unless clear reversible etiology such as acute beta-blocker overdose or Lyme carditis).',
          'Check reversible causes: hyperkalemia, inferior/anterior MI, Lyme disease, medication toxicity, infiltrative cardiomyopathy (sarcoid, amyloid).',
        ],
        trap: 'Do NOT discharge a patient with unprovoked Mobitz II. Rule out hyperkalemia (stat BMP) and ischemia (troponin, 12-lead ECG).',
        crossLinks: [
          { label: 'Mobitz II Strip', to: '/im/telemetry?tab=drill&item=mobitz-2', tag: 'Strip' },
          { label: 'Hyperkalemia Strip', to: '/im/telemetry?tab=drill&item=hyperkalemia', tag: 'Strip' },
        ],
      },
      'brady-chb': {
        id: 'brady-chb',
        stepTag: 'TERMINAL · EMERGENCY PACING',
        isTerminal: true,
        terminalBadge: 'URGENT PPM / TRANSVENOUS PACING',
        tone: 'danger',
        question: '3rd-Degree (Complete) AV Block',
        actions: [
          'Admit to ICU/CCU with transcutaneous pacing pads applied continuously; prepare for transvenous pacing wire if unstable or slow wide escape (< 40 bpm).',
          'Do NOT rely on Atropine — start Epinephrine (2–10 mcg/min) or Dopamine (5–20 mcg/kg/min) drip as bridge if hemodynamically unstable.',
          'Evaluate reversible causes urgently: acute MI (especially inferior or large anterior), hyperkalemia, digoxin/BB/CCB toxicity, Lyme carditis, endocarditis with aortic root abscess.',
          'Definitive therapy: Permanent Pacemaker (PPM) once reversible causes are excluded.',
        ],
        dosingOrOrders: [
          'BB overdose rescue: IV Glucagon 3–5 mg bolus (then drip)',
          'CCB overdose rescue: IV Calcium gluconate/chloride + high-dose insulin euglycemic therapy',
          'Hyperkalemia: IV Calcium gluconate 1–2 g immediately to stabilize myocardium',
        ],
        crossLinks: [
          { label: '3rd-Degree AVB Strip', to: '/im/telemetry?tab=drill&item=third-degree-avb', tag: 'Strip' },
          { label: 'Bradycardia ACLS', to: '/im/telemetry?tab=acls&item=acls-brady', tag: 'ACLS' },
        ],
      },
    },
  },
];
