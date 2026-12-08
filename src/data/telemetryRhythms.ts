export type RhythmId =
  | 'nsr'
  | 'sinus-tach'
  | 'afib-rvr'
  | 'aflutter-2-1'
  | 'svt-avnrt'
  | 'mobitz-1'
  | 'mobitz-2'
  | 'third-degree-avb'
  | 'monomorphic-vt'
  | 'torsades'
  | 'vfib'
  | 'hyperkalemia';

export interface TelemetryRhythm {
  id: RhythmId;
  name: string;
  shortName: string;
  category: 'Sinus' | 'Supraventricular' | 'AV Block' | 'Ventricular' | 'Metabolic';
  hrDisplay: string;
  prDisplay: string;
  qrsDisplay: string;
  qtcDisplay: string;
  criteria: string[];
  stableRx: string;
  unstableRx: string;
  wardTrigger: string;
  attendingPearl: string;
  quizActionPrompt: string;
  quizActionOptions: readonly [string, string, string];
  quizCorrectActionIdx: 0 | 1 | 2;
}

export interface AclsProtocolCard {
  id: string;
  title: string;
  tag: string;
  firstLine: string;
  unstableAction: string;
  keyPitfall: string;
  steps: readonly string[];
}

export type StemiTerritoryId = 'inferior' | 'anterior' | 'lateral' | 'posterior' | 'rv';

export interface StemiTerritory {
  id: StemiTerritoryId;
  label: string;
  leadsChip: string;
  primaryLeads: readonly string[];
  reciprocalLeads: readonly string[];
  culpritArtery: string;
  hemodynamicTrap: string;
  managementPearl: string;
}

export const TELEMETRY_RHYTHMS: readonly TelemetryRhythm[] = [
  {
    id: 'nsr',
    name: 'Normal Sinus Rhythm (NSR)',
    shortName: 'NSR',
    category: 'Sinus',
    hrDisplay: '72',
    prDisplay: '160 ms',
    qrsDisplay: '85 ms',
    qtcDisplay: '405 ms',
    criteria: [
      'Regular rhythm at 60–100 bpm (here 72 bpm)',
      'Upright P wave in Lead II preceding every QRS complex (1:1)',
      'Constant PR interval 120–200 ms (here 160 ms) and narrow QRS <120 ms',
    ],
    stableRx: 'Routine monitoring; no antiarrhythmic intervention required.',
    unstableRx: 'If hypotensive in NSR, search for non-arrhythmic shock (hemorrhage, sepsis, PE, tamponade).',
    wardTrigger: 'Baseline normal postoperative telemetry.',
    attendingPearl:
      'A normal heart rate in a beta-blocked trauma or post-op patient can mask Class II–III hemorrhagic shock.',
    quizActionPrompt: 'First-line management for an asymptomatic patient in this rhythm:',
    quizActionOptions: [
      'Routine observation; no antiarrhythmic therapy',
      'Synchronized cardioversion at 100 J',
      'IV Adenosine 6 mg rapid push',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'sinus-tach',
    name: 'Sinus Tachycardia',
    shortName: 'Sinus Tach',
    category: 'Sinus',
    hrDisplay: '124',
    prDisplay: '140 ms',
    qrsDisplay: '80 ms',
    qtcDisplay: '415 ms',
    criteria: [
      'Regular rhythm >100 bpm (here 124 bpm)',
      'Visible upright P wave before every narrow QRS complex',
      'Gradual onset/offset (unlike abrupt SVT)',
    ],
    stableRx: 'Treat the underlying surgical cause (pain, hypovolemia, hemorrhage, sepsis, PE, hypoxia, alcohol withdrawal). Never reflexively give beta-blockers.',
    unstableRx: 'Resuscitate underlying shock (IV crystalloid/blood, source control, oxygen) — do NOT cardiovert sinus tachycardia.',
    wardTrigger: 'Post-op bleeding, anastomotic leak, pulmonary embolism, under-treated pain, or fever.',
    attendingPearl:
      'Sinus tachycardia is a symptom, not a primary arrhythmia. Beta-blocking compensatory sinus tach in a bleeding patient precipitates cardiovascular collapse.',
    quizActionPrompt: 'POD 1 laparotomy patient with HR 124, BP 102/64. Best first step:',
    quizActionOptions: [
      'Evaluate for bleeding, hypovolemia, sepsis, PE, and pain; resuscitate cause',
      'IV Metoprolol 5 mg push to normalize HR',
      'Synchronized cardioversion at 100 J',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'afib-rvr',
    name: 'Atrial Fibrillation with RVR',
    shortName: 'AFib RVR',
    category: 'Supraventricular',
    hrDisplay: '142',
    prDisplay: 'N/A',
    qrsDisplay: '85 ms',
    qtcDisplay: '420 ms',
    criteria: [
      'Irregularly irregular R–R intervals (average ~142 bpm)',
      'Absent discrete P waves replaced by chaotic, low-amplitude fibrillatory (f) waves',
      'Narrow QRS complex (<120 ms) unless baseline BBB or aberrancy',
    ],
    stableRx:
      'Rate control: IV Metoprolol 5 mg q5min (max 15 mg) or Diltiazem 0.25 mg/kg (avoid CCB in HFrEF); correct K+ >4.0 & Mg2+ >2.0. Amiodarone if borderline BP or HFrEF.',
    unstableRx:
      'Immediate synchronized cardioversion (120–200 J biphasic) if hypotension, altered mental status, ischemic chest pain, or acute pulmonary edema.',
    wardTrigger: 'POD 2–3 thoracic/esophageal/cardiac/abdominal surgery, electrolyte depletion (K+/Mg2+), fluid shifts, sepsis.',
    attendingPearl:
      'Always replete Mg2+ (>2.0) and K+ (>4.0) and rule out an occult anastomotic leak or PE before labeling post-op AFib as "benign".',
    quizActionPrompt: 'Stable POD 2 patient (BP 126/78, EF 60%) vs. Unstable (BP 76/48, confused):',
    quizActionOptions: [
      'Stable: IV Metoprolol/Diltiazem + K+/Mg2+ · Unstable: Sync cardioversion 120–200 J',
      'Stable: IV Adenosine 6 mg · Unstable: Unsynchronized defibrillation 200 J',
      'Stable: IV Atropine 1 mg · Unstable: Transcutaneous pacing',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'aflutter-2-1',
    name: 'Atrial Flutter (2:1 Conduction)',
    shortName: 'AFlutter 2:1',
    category: 'Supraventricular',
    hrDisplay: '150',
    prDisplay: 'N/A',
    qrsDisplay: '84 ms',
    qtcDisplay: '410 ms',
    criteria: [
      'Classic negative "sawtooth" flutter (F) waves in Lead II at exactly 300/min (200 ms cycle)',
      'Regular 2:1 AV conduction yielding a ventricular rate right at 150 bpm',
      'Narrow QRS (<120 ms) with zero isoelectric baseline between F-waves',
    ],
    stableRx:
      'Rate control with IV beta-blocker (Metoprolol/Esmolol) or Diltiazem; anticoagulate per CHA2DS2-VASc identical to AFib. Adenosine unmasks hidden F-waves but does not terminate flutter.',
    unstableRx: 'Immediate synchronized cardioversion (50–100 J biphasic — flutter converts easily at lower energy).',
    wardTrigger: 'Post-thoracic/cardiac surgery, COPD exacerbation, right atrial stretch (PE), hyperthyroidism.',
    attendingPearl:
      'Any regular narrow-complex tachycardia locked at ~150 bpm on telemetry is 2:1 Atrial Flutter until proven otherwise.',
    quizActionPrompt: 'Regular narrow-complex tachycardia at 150 bpm. Best unstable vs. stable strategy:',
    quizActionOptions: [
      'Stable: IV beta-blocker or Diltiazem · Unstable: Sync cardioversion 50–100 J',
      'Stable: IV Amiodarone only · Unstable: Defibrillate 360 J unsynchronized',
      'Stable: IV Calcium gluconate · Unstable: IV Atropine 1 mg',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'svt-avnrt',
    name: 'SVT (AVNRT)',
    shortName: 'SVT',
    category: 'Supraventricular',
    hrDisplay: '182',
    prDisplay: 'N/A',
    qrsDisplay: '78 ms',
    qtcDisplay: '405 ms',
    criteria: [
      'Regular narrow-complex tachycardia typically 150–220 bpm (here 182 bpm)',
      'Absent or retrograde P waves buried within or immediately after the QRS',
      'Abrupt onset and abrupt termination (paroxysmal)',
    ],
    stableRx:
      'Modified Valsalva maneuver first; if persistent -> IV Adenosine 6 mg rapid push via proximal IV with 20 mL saline flush (then 12 mg if no conversion).',
    unstableRx: 'Immediate synchronized cardioversion starting at 50–100 J biphasic.',
    wardTrigger: 'Post-op catecholamine surge, caffeine, sympathomimetics, hypokalemia, or central line guidewire irritation.',
    attendingPearl:
      'Always warn the patient before pushing Adenosine ("you will feel a brief 5-second chest heaviness/doom") and run a continuous rhythm strip during the push.',
    quizActionPrompt: 'Hemodynamically stable patient in regular narrow tachycardia at 182 bpm:',
    quizActionOptions: [
      'Modified Valsalva -> IV Adenosine 6 mg rapid push (sync cardioversion if unstable)',
      'IV Magnesium sulfate 2 g over 10 min',
      'Transcutaneous pacing at 70 bpm',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'mobitz-1',
    name: '2nd-Degree AV Block — Mobitz I (Wenckebach)',
    shortName: 'Mobitz I',
    category: 'AV Block',
    hrDisplay: '62',
    prDisplay: '160→300 ms',
    qrsDisplay: '86 ms',
    qtcDisplay: '410 ms',
    criteria: [
      'Progressive PR interval prolongation beat-to-beat (160 ms -> 230 ms -> 300 ms)',
      'Followed by a non-conducted P wave (dropped QRS), then cycle resets ("grouped beating")',
      'Narrow QRS — block is within the AV node (generally benign/reversible)',
    ],
    stableRx: 'Observe on telemetry; hold offending AV-nodal blockers (beta-blockers, CCBs, digoxin) and check electrolytes/inferior ischemia.',
    unstableRx: 'IV Atropine 1 mg q3–5min (max 3 mg) — usually effective because block is suprahisian (AV node); transcutaneous pacing if refractory.',
    wardTrigger: 'Excessive vagal tone (sleep/nausea), beta-blocker/diltiazem accumulation, inferior wall MI (RCA).',
    attendingPearl:
      '"Longer, longer, longer, drop — then you have a Wenckebach." Unlike Mobitz II, Mobitz I rarely progresses to complete heart block.',
    quizActionPrompt: 'Asymptomatic vs. Symptomatic bradycardia in Mobitz I (Wenckebach):',
    quizActionOptions: [
      'Asymptomatic: Observe & hold nodal blockers · Symptomatic: IV Atropine 1 mg',
      'Immediate permanent pacemaker in all asymptomatic cases',
      'Synchronized cardioversion at 100 J',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'mobitz-2',
    name: '2nd-Degree AV Block — Mobitz II',
    shortName: 'Mobitz II',
    category: 'AV Block',
    hrDisplay: '56',
    prDisplay: '160 ms',
    qrsDisplay: '105 ms',
    qtcDisplay: '415 ms',
    criteria: [
      'Constant P–P interval (75 bpm) with strictly constant PR interval (160 ms) on all conducted beats',
      'Sudden, intermittent non-conducted P waves (dropped QRS) without prior PR lengthening',
      'Infranhisian (His-Purkinje) block with high risk of sudden progression to 3rd-degree AV block',
    ],
    stableRx:
      'Place transcutaneous pacer pads IMMEDIATELY on standby; urgent Cardiology consult for transvenous / permanent pacemaker.',
    unstableRx:
      'Immediate transcutaneous pacing (TCP) + Dopamine/Epinephrine infusion. Do NOT rely on Atropine (ineffective below the AV node and may worsen block).',
    wardTrigger: 'Anterior MI (LAD septal perforators), post-aortic/mitral valve surgery, conduction system fibrosis.',
    attendingPearl:
      'Atropine speeds up the SA node without improving infranodal His-Purkinje conduction—which can paradoxically worsen Mobitz II into complete heart block.',
    quizActionPrompt: 'High-risk infranodal block with sudden dropped beats. Critical management:',
    quizActionOptions: [
      'Pads on immediately; TCP + Epinephrine/Dopamine if unstable; urgent pacemaker (do NOT rely on Atropine)',
      'Reassure and observe without pacer pads',
      'IV Metoprolol 5 mg push',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'third-degree-avb',
    name: '3rd-Degree (Complete) AV Block',
    shortName: '3rd° AVB',
    category: 'AV Block',
    hrDisplay: '38',
    prDisplay: 'Dissociated',
    qrsDisplay: '140 ms',
    qtcDisplay: '440 ms',
    criteria: [
      'Complete AV dissociation: regular P waves (80 bpm) march completely independently of QRS complexes',
      'Regular slow wide-complex ventricular escape rhythm (38 bpm, QRS 140 ms)',
      'No constant PR relationship ("P waves marching through the QRS")',
    ],
    stableRx:
      'Apply transcutaneous pacer pads immediately; hold all nodal blockers; urgent Cardiology consult for transvenous / permanent pacemaker.',
    unstableRx:
      'Immediate transcutaneous pacing (TCP) + Epinephrine (2–10 mcg/min) or Dopamine (5–20 mcg/kg/min) while arranging emergent transvenous pacing. Atropine is ineffective.',
    wardTrigger: 'Acute MI (inferior or anterior), post-valve/cardiac surgery, hyperkalemia, Lyme carditis, digoxin toxicity.',
    attendingPearl:
      'Wide escape QRS (<40 bpm) indicates an unreliable ventricular pacemaker below the His bundle—keep pacer pads on and confirm mechanical capture by palpating a femoral/carotid pulse.',
    quizActionPrompt: 'Patient dizzy with BP 78/42 and complete AV dissociation at 38 bpm:',
    quizActionOptions: [
      'Immediate transcutaneous pacing + Epinephrine/Dopamine infusion -> transvenous pacemaker',
      'IV Atropine 1 mg repeated x3 as sole definitive therapy',
      'IV Amiodarone 150 mg bolus',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'monomorphic-vt',
    name: 'Monomorphic Ventricular Tachycardia (VT)',
    shortName: 'Mono VT',
    category: 'Ventricular',
    hrDisplay: '175',
    prDisplay: 'N/A',
    qrsDisplay: '160 ms',
    qtcDisplay: 'N/A',
    criteria: [
      'Regular wide-complex tachycardia (QRS >=120 ms, here 160 ms) at 175 bpm',
      'Uniform, identical QRS morphology from beat to beat',
      'Absent preceding P waves (AV dissociation / fusion or capture beats confirm VT)',
    ],
    stableRx:
      'Treat ANY regular wide-complex tachycardia as VT until proven otherwise: IV Amiodarone 150 mg over 10 min (or Procainamide 20–50 mg/min if no HFrEF/QT prolongation). Avoid CCBs (Verapamil/Diltiazem).',
    unstableRx:
      'With pulse + unstable: immediate synchronized cardioversion (100 J biphasic). Pulseless VT: immediate unsynchronized defibrillation (200 J) + high-quality CPR + Epinephrine.',
    wardTrigger: 'Acute myocardial ischemia, prior MI scar, severe hypokalemia/hypomagnesemia, post-cardiac surgery.',
    attendingPearl:
      'Never give Verapamil or Diltiazem to a wide-complex tachycardia—if it is VT, calcium channel blockade causes refractory hypotension and cardiac arrest.',
    quizActionPrompt: 'Regular wide-complex tachycardia at 175 bpm. Stable vs. Pulseless action:',
    quizActionOptions: [
      'Stable: IV Amiodarone 150 mg · Unstable w/ pulse: Sync 100 J · Pulseless: Defib 200 J + CPR',
      'Stable: IV Diltiazem 20 mg · Unstable: IV Atropine 1 mg',
      'Stable: Oral Metoprolol · Unstable: Adenosine 6 mg',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'torsades',
    name: 'Torsades de Pointes (Polymorphic VT)',
    shortName: 'Torsades',
    category: 'Ventricular',
    hrDisplay: '220',
    prDisplay: 'N/A',
    qrsDisplay: 'Polymorphic',
    qtcDisplay: '>=500 ms',
    criteria: [
      'Polymorphic wide-complex tachycardia (>200 bpm) with continuously shifting QRS axis',
      'Characteristic waxing-and-waning sinusoidal envelope ("twisting of the points") around baseline',
      'Triggered by prolonged baseline QTc (>=500 ms) + R-on-T premature beat',
    ],
    stableRx:
      'IV Magnesium Sulfate 2 g over 1–2 min (even if serum Mg2+ is normal!), replete K+ >4.5, stop all QT-prolonging drugs (Zofran, Haldol, Amiodarone, FQs); overdrive pacing or Isoproterenol if pause-dependent.',
    unstableRx:
      'Immediate UNSYNCHRONIZED defibrillation (200 J biphasic) + IV Magnesium Sulfate 2 g push + CPR if pulseless.',
    wardTrigger: 'QT-prolonging meds (Ondansetron, Haloperidol, Amiodarone, Levofloxacin), hypomagnesemia, hypokalemia, bradycardia.',
    attendingPearl:
      'Do NOT give Amiodarone for Torsades—Amiodarone further prolongs the QT interval! Magnesium stabilizes the myocardium immediately regardless of serum level.',
    quizActionPrompt: 'Polymorphic "twisting" VT on telemetry. First-line drug (stable) & unstable action:',
    quizActionOptions: [
      'Stable: IV Magnesium Sulfate 2 g + stop QT drugs · Unstable: Unsynchronized defibrillation 200 J',
      'Stable: IV Amiodarone 150 mg bolus · Unstable: Synchronized cardioversion 50 J',
      'Stable: IV Adenosine 6 mg · Unstable: IV Atropine 1 mg',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'vfib',
    name: 'Ventricular Fibrillation (VFib)',
    shortName: 'VFib',
    category: 'Ventricular',
    hrDisplay: '---',
    prDisplay: 'N/A',
    qrsDisplay: 'None',
    qtcDisplay: 'N/A',
    criteria: [
      'Completely chaotic, irregular electrical undulations of varying amplitude and frequency',
      'Zero identifiable P waves, QRS complexes, or T waves',
      'No coordinated ventricular contraction -> cardiac arrest (zero cardiac output)',
    ],
    stableRx: 'There is NO "stable" VFib—always check pulse/patient immediately (rule out loose telemetry lead artifact if patient is awake and talking).',
    unstableRx:
      'Immediate UNSYNCHRONIZED defibrillation (200 J biphasic) + uninterrupted high-quality CPR (100–120/min) + Epinephrine 1 mg q3–5min + Amiodarone 300 mg after 3rd shock.',
    wardTrigger: 'Acute coronary occlusion (STEMI), severe electrolyte derangement, electrocution, R-on-T phenomenon.',
    attendingPearl:
      'Before shocking a monitor, look at the patient! Loose EKG electrodes or brushing teeth can mimic VFib on central telemetry ("toothbrush sign").',
    quizActionPrompt: 'Unresponsive, pulseless patient with chaotic undulating trace:',
    quizActionOptions: [
      'Immediate unsynchronized defibrillation 200 J + CPR + Epinephrine q3–5min',
      'Synchronized cardioversion at 50 J + IV Diltiazem',
      'IV Atropine 1 mg + transcutaneous pacing',
    ],
    quizCorrectActionIdx: 0,
  },
  {
    id: 'hyperkalemia',
    name: 'Severe Hyperkalemia (Peaked T + Wide QRS)',
    shortName: 'HyperK+',
    category: 'Metabolic',
    hrDisplay: '64',
    prDisplay: '220 ms',
    qrsDisplay: '150 ms',
    qtcDisplay: '390 ms',
    criteria: [
      'Tall, narrow-based, symmetrically peaked ("tented") T waves (>0.8 mV)',
      'Flattened / nearly absent P waves with prolonged PR interval',
      'Progressive QRS widening (150 ms) — precursor to sine-wave pattern and VFib/asystole',
    ],
    stableRx:
      '1) STABILIZE membrane immediately: IV Calcium Gluconate 1–2g (or CaCl2 1g via central line). 2) SHIFT: Regular Insulin 10 U IV + D50W, Albuterol neb, NaHCO3 if acidotic. 3) EXCRETE: Loop diuretic, Lokelma, or emergent HD.',
    unstableRx:
      'IV Calcium Chloride 1 g rapid push (acts in 1–3 min to prevent sine-wave arrest) + emergent shift/dialysis.',
    wardTrigger: 'AKI/ESRD, rhabdomyolysis/crush injury, tumor lysis, ischemic bowel, massive transfusion, ACEi/spironolactone.',
    attendingPearl:
      'IV Calcium does NOT lower serum potassium—it raises the cardiac threshold potential within 1–3 minutes to prevent imminent VFib while insulin/dialysis take effect.',
    quizActionPrompt: 'ECG shows peaked T waves and wide QRS (150 ms) with K+ 7.2. Immediate first drug:',
    quizActionOptions: [
      'IV Calcium Gluconate 1–2 g (membrane stabilization) -> Insulin/D50 + Albuterol -> Excretion/HD',
      'Oral Kayexalate alone and recheck BMP in 6 hours',
      'IV Amiodarone 150 mg bolus',
    ],
    quizCorrectActionIdx: 0,
  },
] as const;

// ============================================================================
// Deterministic Parametric Lead II Waveform Engine (calibrated in mV vs. sec)
// ============================================================================

function gaussian(x: number, mu: number, sigma: number, amp: number): number {
  const z = (x - mu) / sigma;
  return amp * Math.exp(-0.5 * z * z);
}

function narrowQrsT(dt: number): number {
  // dt = seconds relative to R peak (0)
  const q = gaussian(dt, -0.023, 0.007, -0.14);
  const r = gaussian(dt, 0.0, 0.011, 1.22);
  const s = gaussian(dt, 0.024, 0.0085, -0.24);
  // Slight physiologic T-wave asymmetry (gentler upslope, sharper downslope)
  const tSigma = dt < 0.22 ? 0.044 : 0.032;
  const t = gaussian(dt, 0.22, tSigma, 0.29);
  return q + r + s + t;
}

function pWave(dtFromP: number, amp = 0.16, sigma = 0.022): number {
  return gaussian(dtFromP, 0, sigma, amp);
}

// Precomputed cumulative R-peak times for deterministic irregularly irregular AFib (~142 bpm avg)
const AFIB_RR_CYCLE = [
  0.34, 0.52, 0.39, 0.46, 0.31, 0.56, 0.38, 0.43, 0.35, 0.49, 0.41, 0.36, 0.54, 0.37,
];
const AFIB_CYCLE_DURATION = AFIB_RR_CYCLE.reduce((a, b) => a + b, 0);
const AFIB_R_TIMES: number[] = (() => {
  const arr: number[] = [];
  let acc = 0.12;
  for (const rr of AFIB_RR_CYCLE) {
    arr.push(acc);
    acc += rr;
  }
  return arr;
})();

export function sampleEcgMv(rhythmId: RhythmId, tSec: number): number {
  // Wrap time safely to positive domain
  const t = tSec >= 0 ? tSec : tSec - Math.floor(tSec / 60) * 60;

  switch (rhythmId) {
    case 'nsr': {
      const rr = 60 / 72; // 0.8333 s
      const phase = ((t % rr) + rr) % rr;
      const rTime = 0.28;
      const dt = phase - rTime;
      const p = pWave(phase - (rTime - 0.16));
      return p + narrowQrsT(dt);
    }

    case 'sinus-tach': {
      const rr = 60 / 124; // 0.4839 s
      const phase = ((t % rr) + rr) % rr;
      const rTime = 0.19;
      const dt = phase - rTime;
      const p = pWave(phase - (rTime - 0.135), 0.17, 0.019);
      // Slightly compressed QT at 124 bpm
      const q = gaussian(dt, -0.021, 0.0065, -0.12);
      const r = gaussian(dt, 0.0, 0.01, 1.18);
      const s = gaussian(dt, 0.022, 0.008, -0.22);
      const tw = gaussian(dt, 0.165, 0.03, 0.26);
      return p + q + r + s + tw;
    }

    case 'afib-rvr': {
      const cycT = ((t % AFIB_CYCLE_DURATION) + AFIB_CYCLE_DURATION) % AFIB_CYCLE_DURATION;
      // Chaotic fibrillatory baseline (~4.8 - 8.7 Hz)
      const fBase =
        0.028 * Math.sin(2 * Math.PI * 5.3 * t + 0.4) +
        0.022 * Math.sin(2 * Math.PI * 6.9 * t + 1.7) +
        0.018 * Math.sin(2 * Math.PI * 8.4 * t + 2.9) +
        0.014 * Math.sin(2 * Math.PI * 4.1 * t + 0.9);

      let qrsSum = 0;
      for (const rPos of AFIB_R_TIMES) {
        // Shortest circular distance within cycle
        let dt = cycT - rPos;
        if (dt > AFIB_CYCLE_DURATION / 2) dt -= AFIB_CYCLE_DURATION;
        if (dt < -AFIB_CYCLE_DURATION / 2) dt += AFIB_CYCLE_DURATION;
        if (Math.abs(dt) < 0.24) {
          const q = gaussian(dt, -0.021, 0.0065, -0.12);
          const r = gaussian(dt, 0.0, 0.01, 1.16);
          const s = gaussian(dt, 0.022, 0.008, -0.21);
          const tw = gaussian(dt, 0.155, 0.028, 0.22);
          qrsSum += q + r + s + tw;
        }
      }
      return fBase + qrsSum;
    }

    case 'aflutter-2-1': {
      // Classic negative sawtooth F-waves at exactly 300/min (0.200 s cycle)
      const fPeriod = 0.2;
      const fPhase = ((t % fPeriod) + fPeriod) % fPeriod / fPeriod; // 0..1
      // Sharp downstroke then gradual upward sawtooth ramp
      const saw =
        fPhase < 0.22
          ? 0.08 - (fPhase / 0.22) * 0.26
          : -0.18 + ((fPhase - 0.22) / 0.78) * 0.26;

      // 2:1 regular conduction -> 150 bpm (0.400 s R-R)
      const rr = 0.4;
      const qPhase = (((t - 0.09) % rr) + rr) % rr;
      const dt = qPhase - 0.15;
      const q = gaussian(dt, -0.02, 0.0065, -0.11);
      const r = gaussian(dt, 0.0, 0.01, 1.12);
      const s = gaussian(dt, 0.022, 0.008, -0.22);
      return saw + q + r + s;
    }

    case 'svt-avnrt': {
      const rr = 60 / 182; // 0.3297 s
      const phase = ((t % rr) + rr) % rr;
      const dt = phase - 0.14;
      const q = gaussian(dt, -0.019, 0.006, -0.1);
      const r = gaussian(dt, 0.0, 0.0095, 1.18);
      const s = gaussian(dt, 0.021, 0.0075, -0.24);
      const tw = gaussian(dt, 0.13, 0.024, 0.23);
      return q + r + s + tw;
    }

    case 'mobitz-1': {
      // Repeating 4:3 Wenckebach cycle: 4 P waves at 0.72 s P-P (cycle = 2.88 s)
      // PR1 = 0.16s, PR2 = 0.23s, PR3 = 0.30s, P4 = dropped!
      const pp = 0.72;
      const cycle = pp * 4;
      const cycT = ((t % cycle) + cycle) % cycle;
      const prs: Array<number | null> = [0.16, 0.23, 0.30, null];
      let val = 0;

      for (let i = 0; i < 4; i++) {
        const pTime = 0.14 + i * pp;
        let dp = cycT - pTime;
        if (dp > cycle / 2) dp -= cycle;
        if (dp < -cycle / 2) dp += cycle;
        if (Math.abs(dp) < 0.12) {
          val += pWave(dp, 0.17, 0.022);
        }

        const pr = prs[i];
        if (pr !== null) {
          const rTime = pTime + pr;
          let dr = cycT - rTime;
          if (dr > cycle / 2) dr -= cycle;
          if (dr < -cycle / 2) dr += cycle;
          if (Math.abs(dr) < 0.36) {
            val += narrowQrsT(dr);
          }
        }
      }
      return val;
    }

    case 'mobitz-2': {
      // Constant P-P = 0.80 s (75 bpm), constant PR = 0.16 s, 4:3 (4th P wave non-conducted)
      const pp = 0.8;
      const cycle = pp * 4;
      const cycT = ((t % cycle) + cycle) % cycle;
      let val = 0;

      for (let i = 0; i < 4; i++) {
        const pTime = 0.15 + i * pp;
        let dp = cycT - pTime;
        if (dp > cycle / 2) dp -= cycle;
        if (dp < -cycle / 2) dp += cycle;
        if (Math.abs(dp) < 0.12) {
          val += pWave(dp, 0.17, 0.022);
        }

        if (i !== 3) {
          const rTime = pTime + 0.16;
          let dr = cycT - rTime;
          if (dr > cycle / 2) dr -= cycle;
          if (dr < -cycle / 2) dr += cycle;
          if (Math.abs(dr) < 0.36) {
            val += narrowQrsT(dr);
          }
        }
      }
      return val;
    }

    case 'third-degree-avb': {
      // Complete AV dissociation: independent P waves at 80 bpm (0.75 s)
      const pp = 60 / 80;
      const pPhase = ((t % pp) + pp) % pp;
      const p = pWave(pPhase - 0.18, 0.17, 0.022);

      // Independent wide-complex ventricular escape at 38 bpm (1.579 s, QRS ~140 ms)
      const rr = 60 / 38;
      const rPhase = (((t + 0.35) % rr) + rr) % rr;
      const dt = rPhase - 0.55;
      const q = gaussian(dt, -0.045, 0.015, -0.18);
      const r = gaussian(dt, 0.0, 0.026, 1.05);
      const s = gaussian(dt, 0.055, 0.022, -0.52);
      const tw = gaussian(dt, 0.28, 0.055, -0.22); // discordant T
      return p + q + r + s + tw;
    }

    case 'monomorphic-vt': {
      // Regular wide-complex tachycardia at 175 bpm (0.3429 s), QRS 160 ms
      const rr = 60 / 175;
      const phase = ((t % rr) + rr) % rr;
      const dt = phase - 0.16;
      const rBroad = gaussian(dt, -0.018, 0.032, 1.02);
      const rNotch = gaussian(dt, 0.032, 0.022, 0.42);
      const sDeep = gaussian(dt, 0.088, 0.032, -0.68);
      return rBroad + rNotch + sDeep;
    }

    case 'torsades': {
      // Polymorphic wide-complex VT at ~220 bpm with sinusoidal "twisting of the points" envelope
      const freq = 220 / 60; // 3.667 Hz
      const twistFreq = 0.42; // 1 full twist every ~2.38 s
      const env = Math.sin(2 * Math.PI * twistFreq * t + 0.35);
      // Combine fundamental + 2nd harmonic for pointed QRS-like peaks that invert smoothly
      const carrier =
        0.78 * Math.sin(2 * Math.PI * freq * t) +
        0.34 * Math.sin(4 * Math.PI * freq * t - 0.6) +
        0.15 * Math.sin(2 * Math.PI * (freq * 1.07) * t + 1.1);
      // Keep minimum amplitude ~0.18 mV at twist nodes so waveform stays visibly polymorphic
      const modulated = (0.88 * env + 0.16 * Math.cos(2 * Math.PI * twistFreq * t)) * carrier;
      return modulated;
    }

    case 'vfib': {
      // Chaotic irregular undulations with zero P, QRS, or T waves
      const env = 0.65 + 0.35 * Math.sin(2 * Math.PI * 0.47 * t + 0.8);
      const wave =
        0.32 * Math.sin(2 * Math.PI * 4.1 * t + 0.2) +
        0.26 * Math.sin(2 * Math.PI * 5.7 * t + 1.5) +
        0.21 * Math.sin(2 * Math.PI * 6.8 * t + 2.8) +
        0.16 * Math.sin(2 * Math.PI * 3.3 * t + 4.1) +
        0.12 * Math.sin(2 * Math.PI * 8.2 * t + 0.7);
      return env * wave;
    }

    case 'hyperkalemia': {
      // Flattened/nearly absent P wave, widened QRS (150 ms), tall narrow symmetrically peaked T wave (0.9 mV)
      const rr = 60 / 64; // 0.9375 s
      const phase = ((t % rr) + rr) % rr;
      const rTime = 0.3;
      const dt = phase - rTime;
      const flatP = pWave(phase - (rTime - 0.22), 0.035, 0.03);
      const q = gaussian(dt, -0.048, 0.014, -0.16);
      const r = gaussian(dt, 0.0, 0.026, 0.96);
      const s = gaussian(dt, 0.056, 0.022, -0.44);
      const peakedT = gaussian(dt, 0.245, 0.024, 0.92);
      return flatP + q + r + s + peakedT;
    }
  }
}

// ============================================================================
// ACLS & Post-Op Protocols (6 Cards)
// ============================================================================

export const ACLS_PROTOCOLS: readonly AclsProtocolCard[] = [
  {
    id: 'acls-postop-afib',
    title: 'Post-Op Atrial Fibrillation (RVR)',
    tag: 'SURGICAL WARDS · POD 2–3',
    firstLine: 'IV Metoprolol 5 mg q5min (x3) or Diltiazem 0.25 mg/kg IV -> PO transition; replete K+ >4.0 & Mg2+ >2.0.',
    unstableAction: 'Immediate synchronized cardioversion (120–200 J biphasic) for shock, ischemia, AMS, or pulmonary edema.',
    keyPitfall: 'Avoid Diltiazem/Verapamil in HFrEF (EF <40%) — use Amiodarone or Digoxin instead; always rule out anastomotic leak, sepsis, or PE.',
    steps: [
      'Assess hemodynamic stability (BP, mental status, chest pain, SpO2).',
      'Check BMP, Mg2+, CBC, and surgical exam for hidden triggers (bleeding, leak, infection).',
      'Anticoagulate if AFib persists >48h (weigh surgical bleeding risk vs. CHA2DS2-VASc).',
    ],
  },
  {
    id: 'acls-narrow-tach',
    title: 'Narrow-Complex Tachycardia (SVT / Flutter)',
    tag: 'ACLS · QRS < 120 MS',
    firstLine: 'Regular SVT: Modified Valsalva -> IV Adenosine 6 mg rapid push (then 12 mg). 2:1 Flutter (~150 bpm): Beta-blocker or Diltiazem.',
    unstableAction: 'Immediate synchronized cardioversion at 50–100 J biphasic (sedate briefly if awake and BP tolerates).',
    keyPitfall: 'Never give Adenosine for irregular AFib with pre-excitation (WPW) — AV nodal blockade accelerates conduction down the accessory pathway into VFib.',
    steps: [
      'Confirm regular vs. irregular R–R on 12-lead ECG and check for hidden 150 bpm flutter waves.',
      'Push Adenosine through proximal large-bore IV followed immediately by 20 mL saline flush.',
      'Record a continuous rhythm strip during vagal/Adenosine administration.',
    ],
  },
  {
    id: 'acls-wide-tach',
    title: 'Wide-Complex Tachycardia (Treat as VT)',
    tag: 'ACLS · QRS >= 120 MS',
    firstLine: 'Treat ANY unknown regular WCT as VT until proven otherwise: IV Amiodarone 150 mg over 10 min (or Procainamide if normal EF).',
    unstableAction: 'Pulse + unstable: Synchronized cardioversion 100 J. Pulseless VT: Immediate UNSYNCHRONIZED defibrillation 200 J + CPR.',
    keyPitfall: 'Never administer Verapamil or Diltiazem for a wide-complex tachycardia—can trigger refractory shock or VFib arrest.',
    steps: [
      'Check pulse immediately: pulseless = immediate defibrillation + CPR.',
      'If stable with pulse, obtain 12-lead ECG and start IV Amiodarone 150 mg over 10 min.',
      'Replete K+ (>4.0) and Mg2+ (>2.0) and evaluate for acute coronary ischemia.',
    ],
  },
  {
    id: 'acls-bradycardia',
    title: 'Symptomatic Bradycardia & High-Grade Blocks',
    tag: 'ACLS · HR < 50 + PERFUSION DEFICIT',
    firstLine: 'Sinus brady / Mobitz I: IV Atropine 1 mg q3–5min (max 3 mg). Mobitz II / 3rd-Degree AVB: Skip reliance on Atropine -> TCP immediately.',
    unstableAction: 'Transcutaneous pacing (TCP) + Epinephrine (2–10 mcg/min) or Dopamine (5–20 mcg/kg/min) -> emergent transvenous pacer.',
    keyPitfall: 'Atropine FAILS in infranodal blocks (Mobitz II and 3rd-degree AV block) and can paradoxically worsen conduction block.',
    steps: [
      'Verify true hypoperfusion (hypotension, AMS, shock, ischemic chest pain, acute HF).',
      'Apply pacer pads early; confirm both electrical AND mechanical capture (palpable pulse).',
      'Check reversible causes: hyperkalemia, beta-blocker/CCB overdose, inferior MI, increased ICP (Cushing reflex).',
    ],
  },
  {
    id: 'acls-hyperkalemia',
    title: 'Hyperkalemia (Stabilize · Shift · Excrete)',
    tag: 'METABOLIC EMERGENCY · K+ >= 6.0 / ECG CHANGES',
    firstLine: '1) IV Calcium Gluconate 1–2g (stabilize) · 2) Regular Insulin 10 U IV + D50W + Albuterol 10–20 mg neb (shift) · 3) Furosemide / Lokelma / HD (excrete).',
    unstableAction: 'Wide QRS or sine wave: IV Calcium Chloride 1 g rapid push via central line (or 2–3 g Ca Gluconate peripheral) + emergent hemodialysis.',
    keyPitfall: 'Always recheck fingerstick glucose q30–60min for 4h after IV insulin (especially in ESRD/CKD patients with impaired insulin clearance).',
    steps: [
      'STABILIZE: Calcium protects myocardium in 1–3 min (repeat q5–10min if ECG changes persist).',
      'SHIFT: Insulin lowers K+ by ~0.5–1.2 mEq/L in 15–30 min; add NaHCO3 only if acidemic.',
      'EXCRETE: Loop diuretic (if making urine), Patiromer/SZC, or emergent dialysis.',
    ],
  },
  {
    id: 'acls-torsades',
    title: 'Torsades de Pointes (Polymorphic VT)',
    tag: 'PROLONGED QTc >= 500 MS',
    firstLine: 'IV Magnesium Sulfate 2 g over 1–2 min (even if Mg2+ is normal), replete K+ >4.5, discontinue all QT-prolonging medications.',
    unstableAction: 'Immediate UNSYNCHRONIZED defibrillation (200 J biphasic) + IV Magnesium 2 g push + CPR if pulseless.',
    keyPitfall: 'Never give Amiodarone for Torsades—it prolongs the QT further. For recurrent pause-dependent Torsades, overdrive pace at 90–110 bpm.',
    steps: [
      'Push IV Magnesium Sulfate 2 g immediately (stabilizes early afterdepolarizations).',
      'Audit MAR immediately: hold Ondansetron, Haloperidol, Amiodarone, Fluoroquinolones, Macrolides.',
      'Target serum K+ >4.5 mEq/L and Mg2+ >2.2 mg/dL.',
    ],
  },
] as const;

// ============================================================================
// 12-Lead STEMI Territory Map & Inpatient QT-Prolonging Drugs
// ============================================================================

export const TWELVE_LEAD_GRID: readonly (readonly string[])[] = [
  ['I', 'aVR', 'V1', 'V4'],
  ['II', 'aVL', 'V2', 'V5'],
  ['III', 'aVF', 'V3', 'V6'],
] as const;

export const STEMI_TERRITORIES: readonly StemiTerritory[] = [
  {
    id: 'inferior',
    label: 'Inferior',
    leadsChip: 'II · III · aVF',
    primaryLeads: ['II', 'III', 'aVF'],
    reciprocalLeads: ['I', 'aVL'],
    culpritArtery: 'Right Coronary Artery (RCA ~80%) or Left Circumflex (LCx ~20%)',
    hemodynamicTrap: 'Always obtain a right-sided ECG (V4R) to rule out Right Ventricular infarction—avoid nitrates/morphine if RV involved!',
    managementPearl: 'ST elevation III > II + ST depression in I/aVL strongly favors RCA; watch for bradycardia and AV nodal block.',
  },
  {
    id: 'anterior',
    label: 'Anterior / Septal',
    leadsChip: 'V1 – V4',
    primaryLeads: ['V1', 'V2', 'V3', 'V4'],
    reciprocalLeads: ['II', 'III', 'aVF'],
    culpritArtery: 'Left Anterior Descending (LAD)',
    hemodynamicTrap: 'Highest risk of cardiogenic shock, LV aneurysm/free-wall rupture, and infranodal Mobitz II / complete heart block.',
    managementPearl: 'Biphasic or deeply inverted T waves in V2–V3 in a pain-free patient = Wellens syndrome (critical proximal LAD stenosis -> urgent cath, NO stress test).',
  },
  {
    id: 'lateral',
    label: 'Lateral',
    leadsChip: 'I · aVL · V5 · V6',
    primaryLeads: ['I', 'aVL', 'V5', 'V6'],
    reciprocalLeads: ['II', 'III', 'aVF'],
    culpritArtery: 'Left Circumflex (LCx) or Diagonal branch of LAD',
    hemodynamicTrap: 'Isolated high-lateral MI (I, aVL) can be subtle—look closely for prominent reciprocal ST depression in Lead III.',
    managementPearl: 'Combined anterior + lateral (V1–V6, I, aVL) = proximal LAD or Left Main occlusion with massive myocardium at risk.',
  },
  {
    id: 'posterior',
    label: 'Posterior',
    leadsChip: 'V1–V3 ST↓ (V7–V9 ST↑)',
    primaryLeads: ['V1', 'V2', 'V3'],
    reciprocalLeads: ['V7', 'V8', 'V9'],
    culpritArtery: 'Left Circumflex (LCx) or Posterior Descending Artery (RCA)',
    hemodynamicTrap: 'Frequently misread as "anterior NSTEMI/ischemia"! Horizontal ST depression + tall R waves in V1–V3 = STEMI equivalent.',
    managementPearl: 'Confirm with posterior leads V7–V9 (>=0.5 mm ST elevation) and activate cath lab immediately.',
  },
  {
    id: 'rv',
    label: 'Right Ventricular',
    leadsChip: 'V4R (with II/III/aVF)',
    primaryLeads: ['II', 'III', 'aVF', 'V4R'],
    reciprocalLeads: ['I', 'aVL'],
    culpritArtery: 'Proximal Right Coronary Artery (proximal to RV marginal branch)',
    hemodynamicTrap: 'PRELOAD-DEPENDENT! Nitroglycerin, morphine, or diuretics cause precipitous refractory hypotension.',
    managementPearl: 'Classic triad: hypotension + JVD + clear lung fields. Treat hypotension with cautious IV crystalloid boluses and emergent PCI.',
  },
] as const;

export const QT_PROLONGING_DRUGS: readonly { drug: string; className: string; note: string }[] = [
  { drug: 'Haloperidol (Haldol)', className: 'Antipsychotic', note: 'IV route carries highest QTc prolongation & Torsades risk in ICU delirium.' },
  { drug: 'Ondansetron (Zofran)', className: 'Antiemetic', note: 'Dose-dependent QT prolongation; avoid stacking with other QT offenders.' },
  { drug: 'Amiodarone / Sotalol', className: 'Class III Antiarrhythmic', note: 'Sotalol has high Torsades risk (renally cleared); Amiodarone prolongs QT markedly.' },
  { drug: 'Levofloxacin / Ciprofloxacin', className: 'Fluoroquinolone', note: 'Common post-op PCN-allergy antibiotic that stacks QT risk.' },
  { drug: 'Azithromycin / Erythromycin', className: 'Macrolide', note: 'IV Erythromycin (used as GI prokinetic) is a potent QT prolonger.' },
  { drug: 'Methadone', className: 'Opioid', note: 'Blocks hERG K+ channels; check baseline & serial ECGs on pain/addiction regimens.' },
  { drug: 'Fluconazole / Voriconazole', className: 'Azole Antifungal', note: 'Direct QT prolongation + CYP inhibition raising levels of other QT drugs.' },
] as const;
