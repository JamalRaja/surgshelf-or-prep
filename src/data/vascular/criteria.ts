export interface RutherfordAliRow {
  classLabel: string;
  category: string;
  sensoryLoss: string;
  muscleWeakness: string;
  arterialDoppler: string;
  venousDoppler: string;
  action: string;
  tone: 'emerald' | 'amber' | 'crimson' | 'zinc';
}

export const RUTHERFORD_ALI_ROWS: RutherfordAliRow[] = [
  {
    classLabel: 'Class I',
    category: 'Viable',
    sensoryLoss: 'None',
    muscleWeakness: 'None',
    arterialDoppler: 'Audible',
    venousDoppler: 'Audible',
    action: 'Start IV UFH immediately + urgent CTA/angiogram -> elective/urgent revascularization or CDT.',
    tone: 'emerald',
  },
  {
    classLabel: 'Class IIa',
    category: 'Marginally Threatened',
    sensoryLoss: 'Minimal (toes) or none',
    muscleWeakness: 'None',
    arterialDoppler: 'Often inaudible',
    venousDoppler: 'Audible',
    action: 'Start IV UFH immediately + urgent revascularization (catheter-directed lysis or surgical thrombectomy/bypass within hours).',
    tone: 'amber',
  },
  {
    classLabel: 'Class IIb',
    category: 'Immediately Threatened',
    sensoryLoss: 'More than toes + rest pain',
    muscleWeakness: 'Mild to moderate',
    arterialDoppler: 'Inaudible',
    venousDoppler: 'Audible',
    action: 'IV UFH + EMERGENT OR revascularization (open Fogarty thrombectomy / bypass +/- fasciotomy); DO NOT delay for prolonged lysis.',
    tone: 'crimson',
  },
  {
    classLabel: 'Class III',
    category: 'Irreversible',
    sensoryLoss: 'Profound, anesthetic',
    muscleWeakness: 'Profound, paralysis (rigor)',
    arterialDoppler: 'Inaudible',
    venousDoppler: 'Inaudible',
    action: 'Primary amputation (reperfusion risks lethal hyperkalemia, myoglobinuria, and metabolic acidosis).',
    tone: 'zinc',
  },
];

export interface EndoleakRow {
  type: string;
  mechanism: string;
  urgency: string;
  management: string;
  critical: boolean;
}

export const EVAR_ENDOLEAKS: EndoleakRow[] = [
  {
    type: 'Type Ia',
    mechanism: 'Proximal attachment site seal failure (aortic neck)',
    urgency: 'High Pressure — Treat Immediately',
    management: 'Balloon molding, proximal aortic cuff, Palmaz stent, EndoAnchors, or open conversion.',
    critical: true,
  },
  {
    type: 'Type Ib',
    mechanism: 'Distal attachment site seal failure (iliac limb)',
    urgency: 'High Pressure — Treat Immediately',
    management: 'Balloon angioplasty or distal iliac limb extension (coil hypogastric if extending to EIA).',
    critical: true,
  },
  {
    type: 'Type II',
    mechanism: 'Retrograde collateral flow into sac (IMA, lumbar arteries)',
    urgency: 'Most Common — Usually Benign',
    management: 'Observe with serial CTA/Duplex; embolize branch vessels ONLY if aneurysm sac expands (>= 5 mm).',
    critical: false,
  },
  {
    type: 'Type III',
    mechanism: 'Graft fabric tear or modular component separation',
    urgency: 'High Pressure — Treat Immediately',
    management: 'Endovascular relining / bridging stent-graft across junctional separation or defect.',
    critical: true,
  },
  {
    type: 'Type IV',
    mechanism: 'Trans-graft fabric porosity (seen on completion angiogram while heparinized)',
    urgency: 'Self-Limited',
    management: 'Resolves spontaneously once heparin is reversed/cleared; no intervention needed.',
    critical: false,
  },
  {
    type: 'Type V',
    mechanism: 'Endotension (sac enlargement without visible contrast leak)',
    urgency: 'Surveillance -> Treat if Growing',
    management: 'Rule out occult Type I/III leak; consider graft relining or open sac exploration/explant if expanding.',
    critical: false,
  },
];

export const AAA_SURVEILLANCE_ROWS = [
  { size: '3.0 – 3.9 cm', interval: 'Duplex US every 3 years' },
  { size: '4.0 – 4.9 cm', interval: 'Duplex US every 12 months' },
  { size: '5.0 – 5.4 cm', interval: 'Duplex US every 6 months (consider repair in women >= 5.0 cm)' },
] as const;

export const AAA_REPAIR_TRIGGERS = [
  'Diameter >= 5.5 cm in men or >= 5.0 cm in women',
  'Rapid growth > 0.5 cm in 6 months or > 1.0 cm in 1 year',
  'Symptomatic (abdominal/back/flank pain, tenderness, distal embolization) -> Urgent/Emergent repair',
  'Saccular morphology (higher rupture risk even below size threshold)',
] as const;

export const CAROTID_NASCET_ROWS = [
  {
    group: 'Symptomatic (TIA, amaurosis fugax, or nondisabling stroke <= 6 mo)',
    threshold: '>= 50–69% (moderate) & >= 70–99% (strong)',
    action: 'CEA (or TCAR) ideally within 2 weeks of index neurologic event + optimal medical therapy (ASA + high-intensity statin).',
  },
  {
    group: 'Asymptomatic',
    threshold: '>= 70–80% stenosis',
    action: 'Consider CEA/TCAR if life expectancy > 3–5 years AND institutional perioperative stroke/death rate < 3%.',
  },
  {
    group: 'Complete ICA Occlusion (100%)',
    threshold: 'No antegrade flow',
    action: 'Do NOT operate (medical therapy only — ASA, statin, BP/risk-factor control).',
  },
] as const;

export interface PostOpChecklist {
  id: string;
  title: string;
  subtitle: string;
  items: { label: string; detail: string }[];
}

export const POSTOP_CHECKLISTS: PostOpChecklist[] = [
  {
    id: 'chk-cea',
    title: 'Post-CEA / TCAR',
    subtitle: 'Carotid Revascularization',
    items: [
      {
        label: 'Hourly Neuro & Cranial Nerve Exam',
        detail: 'Test motor/speech + CN VII (smile/marginal mandibular), IX/X (hoarseness/swallow), XII (tongue deviates toward injured side).',
      },
      {
        label: 'Strict SBP Goal & Hyperperfusion Watch',
        detail: 'Maintain SBP per attending (typically < 140–160 mmHg; Cardene drip if needed). Unilateral throbbing headache, HTN, or seizure = cerebral hyperperfusion syndrome -> urgent BP lowering + CT head.',
      },
      {
        label: 'Neck Incision & Airway Safety',
        detail: 'Check for expanding neck hematoma, stridor, or tracheal deviation. Keep bedside suture/staple removal kit at bedside; decompress immediately if airway compromised.',
      },
      {
        label: 'Antiplatelet & Statin Verification',
        detail: 'Confirm ASA 81 mg (CEA) or DAPT ASA + Plavix (TCAR) + high-intensity statin are active.',
      },
    ],
  },
  {
    id: 'chk-bypass',
    title: 'Post-Lower Extremity Bypass / Angiogram',
    subtitle: 'Infrainguinal Revascularization & Access',
    items: [
      {
        label: 'Bilateral Pulses & Doppler vs. Baseline',
        detail: 'Compare Fem, Pop, DP, PT and graft pulse/Doppler directly to immediate post-op PACU note. Loss of previously palpable/audible signal -> notify attending immediately.',
      },
      {
        label: 'Motor / Sensory Exam (6 Ps)',
        detail: 'Verify toe dorsiflexion/plantarflexion and light touch; new foot drop or numbness signals graft thrombosis or compartment syndrome.',
      },
      {
        label: 'Groin Puncture / Incision Site',
        detail: 'Inspect for hematoma, expanding pulsatile mass/bruit (pseudoaneurysm), or flank pain + hypotension + Hgb drop (retroperitoneal hematoma -> STAT CT & resuscitation).',
      },
      {
        label: 'Compartments & Reperfusion',
        detail: 'Palpate anterior/lateral/posterior calf compartments for tightness or pain with passive stretch (reperfusion compartment syndrome -> emergent 4-compartment fasciotomy).',
      },
    ],
  },
  {
    id: 'chk-evar',
    title: 'Post-EVAR / TEVAR',
    subtitle: 'Endovascular Aortic Repair',
    items: [
      {
        label: 'Groin Access & Bilateral Pedal Pulses',
        detail: 'Check percutaneous closure/cutdown sites and bilateral DP/PT pulses to rule out iliac limb thrombosis or atheroembolic "trash foot" (blue toes).',
      },
      {
        label: 'Renal Function & Urine Output',
        detail: 'Trend UOP (>= 0.5 mL/kg/hr) and morning Cr/BUN (contrast nephropathy or inadvertent renal artery ostium coverage).',
      },
      {
        label: 'TEVAR Spinal Cord Ischemia Bundle',
        detail: 'For TEVAR: enforce strict MAP goal (often >= 80–90 mmHg), perform frequent LE motor exams (hip flexion/dorsiflexion), keep Hgb >= 9–10, and check lumbar CSF drain pressure/output (usually <= 10–15 mL/hr).',
      },
      {
        label: 'Post-Implantation Syndrome',
        detail: 'Low-grade fever/leukocytosis/CRP bump POD 1–2 is common after endograft; still rule out infectious source or ischemic colitis.',
      },
    ],
  },
  {
    id: 'chk-access',
    title: 'AVF / AVG Dialysis Access',
    subtitle: 'Hemodialysis Access Rounds',
    items: [
      {
        label: 'Thrill & Continuous Bruit',
        detail: 'Palpate soft continuous thrill (strongest at anastomosis) and auscultate low-pitched continuous bruit. Hyperpulsatile/bounding water-hammer pulse without thrill = outflow stenosis or impending thrombosis.',
      },
      {
        label: 'Hand Perfusion (Steal Syndrome)',
        detail: 'Assess finger warmth, capillary refill, radial/ulnar Doppler, pain, and intrinsic motor strength. Cold, painful, weak hand = severe steal -> urgent attending review.',
      },
      {
        label: 'Limb Alert Signage',
        detail: 'Confirm "Limb Alert" wristband and bedside sign: ZERO BP cuffs, venipuncture, or peripheral IVs on the access arm.',
      },
    ],
  },
  {
    id: 'chk-wound',
    title: 'Wound / Toe / Amputation Rounds',
    subtitle: 'Podiatry / Limb Salvage / Stump Care',
    items: [
      {
        label: 'Demarcation & Gangrene Type',
        detail: 'Distinguish dry gangrene (mummified, no erythema — may observe/auto-demarcate after revasc) from wet gangrene (purulence, crepitus, boggy erythema — surgical emergency for I&D/guillotine amp).',
      },
      {
        label: 'Tracking Erythema & Purulence',
        detail: 'Outline erythema border with skin marker + time stamp; check plantar arch/deep spaces for fluctuance or probe-to-bone.',
      },
      {
        label: 'Offloading & Heel Protection',
        detail: 'Ensure heel-suspension boots (Prevalon) are on for bedbound PAD patients to prevent catastrophic pressure necrosis.',
      },
      {
        label: 'Amputation Stump & Drains',
        detail: 'Keep knee immobilizer on BKA (prevents flexion contracture), monitor JP drain output/character, and confirm dressing integrity.',
      },
    ],
  },
];

export const VASCULAR_SOAP_TEMPLATE = `1. ID / POD / Procedure
   - [Age][M/F], POD [#] s/p [Procedure + side + conduit/graft type]
   - Baseline post-op pulse exam: [e.g., R: Fem 2+ | Pop B | DP M | PT B]

2. Overnight Events
   - Chest pain / SOB, neuro changes, rest pain, bleeding, BP spikes/drips

3. Vitals & I&Os
   - Tmax, HR range, SBP/MAP range (vs. goal), SpO2
   - 24h I&O, hourly UOP, drain/lumbar CSF output

4. Focused Vascular Exam
   - Pulses / Dopplers: R: Fem [_] | Pop [_] | DP [_] | PT [_] ; L: Fem [_] | Pop [_] | DP [_] | PT [_]
   - Motor / Sensory: Toes/ankles intact (5/5), light touch intact
   - Incision / Access: Neck/groin/leg incisions C/D/I, no hematoma/bruit; calf compartments soft
   - Wound / Toes / Access: [Dry vs. wet gangrene / demarcation / AVF thrill + bruit]

5. Labs
   - Hgb/Hct (vs. prior), Plt, Cr/BUN, K+, Lactate
   - Coags if on drip/lysis: aPTT / Anti-Xa / Fibrinogen / INR

6. Assessment & Plan
   - Antithrombotic: [ASA 81 / DAPT / UFH / DOAC / Coumadin] + High-intensity Statin
   - Hemodynamics: [SBP/MAP target & IV/PO agents]
   - Imaging / Surveillance: [Duplex graft/carotid/EVAR CTA follow-up]
   - Wound / Rehab / Dispo: [Offloading, PT/OT, vascular clinic f/u]`;
