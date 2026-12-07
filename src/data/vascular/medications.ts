export type VascularMedClass =
  | 'Anticoagulants'
  | 'Antiplatelets'
  | 'BP & Impulse Control'
  | 'Thrombolysis & Reversal'
  | 'Statins & Claudication';

export const VASCULAR_MED_CLASSES: readonly VascularMedClass[] = [
  'Anticoagulants',
  'Antiplatelets',
  'BP & Impulse Control',
  'Thrombolysis & Reversal',
  'Statins & Claudication',
] as const;

export interface VascularMedication {
  id: string;
  brand: string;
  generic: string;
  medClass: VascularMedClass;
  pearl: string;
  aliases?: string[];
}

export const VASCULAR_MEDICATIONS: VascularMedication[] = [
  // ==================== ANTICOAGULANTS ====================
  {
    id: 'vmed-heparin',
    brand: 'Heparin IV',
    generic: 'Unfractionated Heparin (UFH)',
    medClass: 'Anticoagulants',
    pearl: 'First-line acute anticoagulation for ALI, threatened bypass grafts, and perioperative bridging; rapidly titratable/reversible (protamine). Monitor PTT or anti-Xa.',
    aliases: ['ufh', 'heparin drip', 'iv heparin'],
  },
  {
    id: 'vmed-lovenox',
    brand: 'Lovenox',
    generic: 'Enoxaparin (LMWH)',
    medClass: 'Anticoagulants',
    pearl: '1 mg/kg SC q12h therapeutic (or 1 mg/kg q24h if CrCl < 30; prefer UFH in ESRD/severe AKI). Partially reversible with protamine (~60%).',
    aliases: ['enoxaparin', 'lmwh'],
  },
  {
    id: 'vmed-eliquis',
    brand: 'Eliquis',
    generic: 'Apixaban',
    medClass: 'Anticoagulants',
    pearl: 'Direct Factor Xa inhibitor (AFib, DVT/PE); lowest renal dependence (~27%) among DOACs. Hold 48h before high-bleed-risk vascular surgery.',
    aliases: ['apixaban', 'doac'],
  },
  {
    id: 'vmed-xarelto',
    brand: 'Xarelto',
    generic: 'Rivaroxaban',
    medClass: 'Anticoagulants',
    pearl: 'COMPASS / VOYAGER PAD vascular dose: 2.5 mg PO BID + Aspirin 81 mg daily reduces MACE and major adverse limb events (MALE) in PAD and post-revascularization.',
    aliases: ['rivaroxaban', 'compass', 'voyager'],
  },
  {
    id: 'vmed-coumadin',
    brand: 'Coumadin',
    generic: 'Warfarin',
    medClass: 'Anticoagulants',
    pearl: 'Vitamin K antagonist (INR 2.0–3.0) used for high-risk prosthetic/spliced bypass grafts, mechanical valves, or antiphospholipid syndrome; bridge with UFH/LMWH.',
    aliases: ['warfarin', 'vka'],
  },
  {
    id: 'vmed-angiomax',
    brand: 'Angiomax',
    generic: 'Bivalirudin',
    medClass: 'Anticoagulants',
    pearl: 'Direct thrombin inhibitor (short half-life ~25 min) used intraoperatively or in ICU for Heparin-Induced Thrombocytopenia (HIT) during vascular/endovascular cases.',
    aliases: ['bivalirudin', 'hit', 'dti'],
  },
  {
    id: 'vmed-argatroban',
    brand: 'Argatroban',
    generic: 'Argatroban',
    medClass: 'Anticoagulants',
    pearl: 'Hepatically cleared IV direct thrombin inhibitor for acute HIT (preferred over bivalirudin in severe renal failure); monitor aPTT (1.5–3x baseline) and beware false INR elevation.',
    aliases: ['hit', 'dti'],
  },

  // ==================== ANTIPLATELETS ====================
  {
    id: 'vmed-aspirin',
    brand: 'Aspirin (ASA)',
    generic: 'Acetylsalicylic Acid',
    medClass: 'Antiplatelets',
    pearl: '81 mg PO daily lifelong for all PAD, carotid disease, and post-bypass/stent patients; NEVER hold ASA perioperatively for CEA or infrainguinal bypass.',
    aliases: ['asa', 'ecotrin', 'baby aspirin'],
  },
  {
    id: 'vmed-plavix',
    brand: 'Plavix',
    generic: 'Clopidogrel',
    medClass: 'Antiplatelets',
    pearl: 'P2Y12 inhibitor (75 mg daily; 300–600 mg load); cornerstone of DAPT with ASA after TCAR, carotid stenting, and peripheral endovascular stenting (typically 1–6 mo).',
    aliases: ['clopidogrel', 'dapt'],
  },
  {
    id: 'vmed-brilinta',
    brand: 'Brilinta',
    generic: 'Ticagrelor',
    medClass: 'Antiplatelets',
    pearl: 'Reversible P2Y12 inhibitor (90 mg BID) used when clopidogrel resistance/non-response is suspected (e.g., acute stent thrombosis or failed P2Y12 assay).',
    aliases: ['ticagrelor', 'p2y12'],
  },
  {
    id: 'vmed-pletal',
    brand: 'Pletal',
    generic: 'Cilostazol',
    medClass: 'Statins & Claudication',
    pearl: 'PDE3 inhibitor (100 mg PO BID) that improves walking distance in lifestyle-limiting claudication; STRICTLY CONTRAINDICATED in any heart failure / HFrEF (black-box mortality risk).',
    aliases: ['cilostazol', 'claudication', 'pde3'],
  },

  // ==================== BP & IMPULSE CONTROL ====================
  {
    id: 'vmed-cardene',
    brand: 'Cardene',
    generic: 'Nicardipine IV',
    medClass: 'BP & Impulse Control',
    pearl: 'Go-to titratable dihydropyridine CCB drip (5–15 mg/hr) post-CEA (prevent hyperperfusion/neck hematoma) and aortic surgery; arterial vasodilator with minimal negative inotropy.',
    aliases: ['nicardipine', 'cardene drip'],
  },
  {
    id: 'vmed-cleviprex',
    brand: 'Cleviprex',
    generic: 'Clevidipine IV',
    medClass: 'BP & Impulse Control',
    pearl: 'Ultra-short-acting IV CCB (~1 min half-life, esterase-metabolized) for tight beat-to-beat BP titration post-CEA or aortic repair; lipid emulsion (check triglycerides/soy-egg allergy).',
    aliases: ['clevidipine'],
  },
  {
    id: 'vmed-brevibloc',
    brand: 'Brevibloc',
    generic: 'Esmolol IV',
    medClass: 'BP & Impulse Control',
    pearl: 'First-line anti-impulse therapy in acute aortic dissection (Type A/B): rapidly reduce dP/dt to HR < 60 bpm FIRST, then titrate SBP to 100–120 mmHg.',
    aliases: ['esmolol', 'anti-impulse', 'dissection'],
  },
  {
    id: 'vmed-trandate',
    brand: 'Trandate',
    generic: 'Labetalol',
    medClass: 'BP & Impulse Control',
    pearl: 'Combined alpha-1 / non-selective beta-blocker (IV push 10–20 mg or continuous drip) for aortic dissection impulse control and post-CEA hypertension; avoid in severe bradycardia/asthma.',
    aliases: ['labetalol'],
  },
  {
    id: 'vmed-nipride',
    brand: 'Nipride',
    generic: 'Sodium Nitroprusside',
    medClass: 'BP & Impulse Control',
    pearl: 'Potent arterial/venous vasodilator; ALWAYS give beta-blocker (esmolol/labetalol) FIRST in aortic dissection to prevent reflex tachycardia/increased dP/dt. Watch cyanide toxicity.',
    aliases: ['nitroprusside'],
  },

  // ==================== THROMBOLYSIS & REVERSAL ====================
  {
    id: 'vmed-activase',
    brand: 'Activase (tPA)',
    generic: 'Alteplase',
    medClass: 'Thrombolysis & Reversal',
    pearl: 'Catheter-directed thrombolysis (CDT, typically 0.5–1 mg/hr via infusion catheter) for Rutherford I/IIa ALI; check q6h fibrinogen/Hgb/PTT — reduce or hold drip if fibrinogen < 150–200 mg/dL.',
    aliases: ['alteplase', 'tpa', 'cdt', 'lysis'],
  },
  {
    id: 'vmed-protamine',
    brand: 'Protamine',
    generic: 'Protamine Sulfate',
    medClass: 'Thrombolysis & Reversal',
    pearl: 'IV heparin reversal: 1 mg per 100 units of active UFH (max 50 mg per dose, slow IV push over >= 10 min) to prevent severe hypotension, pulmonary vasoconstriction, or anaphylaxis (fish/NPH insulin allergy).',
    aliases: ['heparin reversal'],
  },
  {
    id: 'vmed-kcentra',
    brand: 'Kcentra',
    generic: '4-Factor Prothrombin Complex Concentrate (4F-PCC)',
    medClass: 'Thrombolysis & Reversal',
    pearl: 'Rapid reversal of warfarin (plus IV Vitamin K 10 mg) or life-threatening Factor Xa inhibitor bleeding (25–50 units/kg) before emergent vascular OR.',
    aliases: ['pcc', '4f-pcc', 'warfarin reversal'],
  },

  // ==================== STATINS & CLAUDICATION ====================
  {
    id: 'vmed-lipitor',
    brand: 'Lipitor',
    generic: 'Atorvastatin (40–80 mg)',
    medClass: 'Statins & Claudication',
    pearl: 'High-intensity statin mandatory for all PAD, carotid stenosis, and AAA patients; stabilizes plaque, lowers perioperative MI/stroke, and improves bypass patency.',
    aliases: ['atorvastatin', 'statin'],
  },
  {
    id: 'vmed-crestor',
    brand: 'Crestor',
    generic: 'Rosuvastatin (20–40 mg)',
    medClass: 'Statins & Claudication',
    pearl: 'High-intensity statin alternative (hydrophilic, fewer CYP3A4 interactions); goal LDL < 70 mg/dL (< 55 mg/dL in very-high-risk polyvascular disease).',
    aliases: ['rosuvastatin', 'statin'],
  },
];
