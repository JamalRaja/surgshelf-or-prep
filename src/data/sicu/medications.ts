export type SicuMedClass =
  | 'Pressors & Inotropes'
  | 'Antihypertensives'
  | 'Sedation & Analgesia'
  | 'Antimicrobials'
  | 'Neuro, Reversal & Fluids'
  | 'GI, Renal & DVT';

export const SICU_MED_CLASSES: readonly SicuMedClass[] = [
  'Pressors & Inotropes',
  'Antihypertensives',
  'Sedation & Analgesia',
  'Antimicrobials',
  'Neuro, Reversal & Fluids',
  'GI, Renal & DVT',
] as const;

export interface SicuMedication {
  id: string;
  brand: string;
  generic: string;
  medClass: SicuMedClass;
  pearl: string;
  aliases?: string[];
}

export const SICU_MEDICATIONS: SicuMedication[] = [
  // ==================== PRESSORS & INOTROPES ====================
  {
    id: 'med-levophed',
    brand: 'Levophed',
    generic: 'Norepinephrine',
    medClass: 'Pressors & Inotropes',
    pearl: '1st-line vasopressor for septic and vasodilatory shock (potent alpha-1 > beta-1); titrate to MAP >= 65 mmHg.',
    aliases: ['levo', 'norepi', 'noradrenaline'],
  },
  {
    id: 'med-neo',
    brand: 'Neo / Neo-Synephrine',
    generic: 'Phenylephrine',
    medClass: 'Pressors & Inotropes',
    pearl: 'Pure alpha-1 agonist; causes reflex bradycardia and increases afterload—useful in tachydysrhythmias or spinal shock.',
    aliases: ['neo', 'phenyl'],
  },
  {
    id: 'med-vasostrict',
    brand: 'Vasostrict',
    generic: 'Vasopressin',
    medClass: 'Pressors & Inotropes',
    pearl: 'Fixed-dose 0.03–0.04 U/min catecholamine-sparing V1 adjunct (non-titratable); watch for digital/mesenteric ischemia.',
    aliases: ['vaso'],
  },
  {
    id: 'med-epi',
    brand: 'Epi',
    generic: 'Epinephrine',
    medClass: 'Pressors & Inotropes',
    pearl: '1st-line in anaphylaxis and post-cardiotomy shock, or 2nd/3rd-line septic shock; causes tachycardia and beta-2 hyperlactatemia.',
    aliases: ['adrenaline'],
  },
  {
    id: 'med-dobutrex',
    brand: 'Dobutrex',
    generic: 'Dobutamine',
    medClass: 'Pressors & Inotropes',
    pearl: 'Beta-1 inotrope for low-output cardiogenic shock; mild beta-2 vasodilation can lower BP and trigger arrhythmias.',
  },
  {
    id: 'med-primacor',
    brand: 'Primacor',
    generic: 'Milrinone',
    medClass: 'Pressors & Inotropes',
    pearl: 'PDE3 inhibitor inodilator (raises CO, lowers SVR/PVR); renally cleared with long half-life—caution in AKI and hypotension.',
  },

  // ==================== ANTIHYPERTENSIVES ====================
  {
    id: 'med-cardene',
    brand: 'Cardene',
    generic: 'Nicardipine',
    medClass: 'Antihypertensives',
    pearl: 'Titratable dihydropyridine CCB infusion; SICU/neuro favorite for ICH, SAH, and severe postoperative hypertension.',
  },
  {
    id: 'med-cleviprex',
    brand: 'Cleviprex',
    generic: 'Clevidipine',
    medClass: 'Antihypertensives',
    pearl: 'Ultra-short-acting IV CCB metabolized by blood esterases; formulated in lipid emulsion (track triglycerides, avoid soy/egg allergy).',
  },
  {
    id: 'med-brevibloc',
    brand: 'Brevibloc',
    generic: 'Esmolol',
    medClass: 'Antihypertensives',
    pearl: 'Ultra-short beta-1 blocker; gold standard for anti-impulse HR/dP/dt control in acute aortic dissection and blunt thoracic aortic injury.',
  },
  {
    id: 'med-trandate',
    brand: 'Trandate',
    generic: 'Labetalol',
    medClass: 'Antihypertensives',
    pearl: 'Combined alpha/beta blocker available as IV push or continuous drip; watch for bradycardia and bronchospasm.',
  },
  {
    id: 'med-nipride',
    brand: 'Nipride',
    generic: 'Nitroprusside',
    medClass: 'Antihypertensives',
    pearl: 'Potent arterial/venous vasodilator; prolonged high-dose infusion or renal failure risks cyanide/thiocyanate toxicity and methemoglobinemia.',
  },

  // ==================== SEDATION & ANALGESIA ====================
  {
    id: 'med-diprivan',
    brand: 'Diprivan',
    generic: 'Propofol',
    medClass: 'Sedation & Analgesia',
    pearl: 'Rapid on/off ideal for q1h neuro checks; monitor hypotension, triglycerides (lipid vehicle), and PRIS (lactic acidosis, rhabdo, hyperK).',
  },
  {
    id: 'med-precedex',
    brand: 'Precedex',
    generic: 'Dexmedetomidine',
    medClass: 'Sedation & Analgesia',
    pearl: 'Central alpha-2 agonist providing cooperative sedation with NO respiratory depression; watch bradycardia and hypotension.',
    aliases: ['dex'],
  },
  {
    id: 'med-versed',
    brand: 'Versed',
    generic: 'Midazolam',
    medClass: 'Sedation & Analgesia',
    pearl: 'Benzodiazepine with active metabolites accumulating in renal impairment/elderly; strongly associated with ICU delirium.',
    aliases: ['midaz'],
  },
  {
    id: 'med-sublimaze',
    brand: 'Sublimaze',
    generic: 'Fentanyl',
    medClass: 'Sedation & Analgesia',
    pearl: 'Hemodynamically neutral opioid (minimal histamine release); lipophilic—accumulates in adipose tissue after prolonged drips.',
  },
  {
    id: 'med-dilaudid',
    brand: 'Dilaudid',
    generic: 'Hydromorphone',
    medClass: 'Sedation & Analgesia',
    pearl: 'Potent opioid preferred over morphine in renal dysfunction (fewer active renal metabolites); watch neuroexcitatory myoclonus at high doses.',
  },
  {
    id: 'med-ketalar',
    brand: 'Ketalar',
    generic: 'Ketamine',
    medClass: 'Sedation & Analgesia',
    pearl: 'NMDA antagonist preserving airway reflexes and sympathetic tone/BP; valuable opioid-sparing adjunct in trauma and rib fractures.',
  },
  {
    id: 'med-toradol',
    brand: 'Toradol',
    generic: 'Ketorolac',
    medClass: 'Sedation & Analgesia',
    pearl: 'Potent IV NSAID (max 5 days); strictly avoid in AKI, active hemorrhage, GI ulcer history, or high-risk fresh anastomoses/neurosurgery.',
  },

  // ==================== ANTIMICROBIALS ====================
  {
    id: 'med-zosyn',
    brand: 'Zosyn',
    generic: 'Piperacillin-Tazobactam',
    medClass: 'Antimicrobials',
    pearl: 'Broad gram-negative, anaerobic, and Pseudomonas coverage; watch higher AKI risk when paired with vancomycin.',
    aliases: ['pip-tazo', 'piptazo'],
  },
  {
    id: 'med-maxipime',
    brand: 'Maxipime',
    generic: 'Cefepime',
    medClass: 'Antimicrobials',
    pearl: '4th-gen cephalosporin with Pseudomonas coverage (NO anaerobic coverage — pair with metronidazole for intra-abdominal sepsis); watch neurotoxicity in AKI.',
  },
  {
    id: 'med-flagyl',
    brand: 'Flagyl',
    generic: 'Metronidazole',
    medClass: 'Antimicrobials',
    pearl: 'Anaerobic coverage (Bacteroides fragilis) for intra-abdominal, biliary, and necrotizing infections; excellent oral bioavailability.',
  },
  {
    id: 'med-ancef',
    brand: 'Ancef',
    generic: 'Cefazolin',
    medClass: 'Antimicrobials',
    pearl: '1st-gen cephalosporin covering MSSA/streptococci; standard clean surgical prophylaxis (2g IV, 3g if >= 120 kg, redose q4h).',
  },
  {
    id: 'med-rocephin',
    brand: 'Rocephin',
    generic: 'Ceftriaxone',
    medClass: 'Antimicrobials',
    pearl: '3rd-gen cephalosporin (no Pseudomonas, no Enterococcus, no MRSA); pairs with Flagyl for community-acquired intra-abdominal infection.',
  },
  {
    id: 'med-unasyn',
    brand: 'Unasyn',
    generic: 'Ampicillin-Sulbactam',
    medClass: 'Antimicrobials',
    pearl: 'Covers Enterococcus, streptococci, and oral/abdominal anaerobes; high E. coli resistance limits empiric intra-abdominal use.',
  },
  {
    id: 'med-merrem',
    brand: 'Merrem',
    generic: 'Meropenem',
    medClass: 'Antimicrobials',
    pearl: 'Broad carbapenem covering ESBL, Pseudomonas, and anaerobes; reserve for septic shock, prior ESBL, or severe hospital-acquired infection.',
    aliases: ['mero'],
  },
  {
    id: 'med-invanz',
    brand: 'Invanz',
    generic: 'Ertapenem',
    medClass: 'Antimicrobials',
    pearl: 'Once-daily carbapenem with ESBL and anaerobic coverage — does NOT cover Pseudomonas or Acinetobacter.',
  },
  {
    id: 'med-vanc',
    brand: 'Vanc / Vancocin',
    generic: 'Vancomycin',
    medClass: 'Antimicrobials',
    pearl: 'Empiric MRSA gram-positive coverage; dose via AUC/MIC monitoring (or troughs) and watch for nephrotoxicity.',
    aliases: ['vanc'],
  },

  // ==================== NEURO, REVERSAL & FLUIDS ====================
  {
    id: 'med-keppra',
    brand: 'Keppra',
    generic: 'Levetiracetam',
    medClass: 'Neuro, Reversal & Fluids',
    pearl: 'Early post-traumatic seizure prophylaxis in severe TBI or BIG 3 intracranial hemorrhage (standard 7-day course).',
  },
  {
    id: 'med-kcentra',
    brand: 'Kcentra',
    generic: '4-Factor PCC',
    medClass: 'Neuro, Reversal & Fluids',
    pearl: 'Rapid reversal of warfarin (and off-label Factor Xa inhibitors) in life-threatening bleeding/ICH; always co-administer IV Vitamin K 10 mg for warfarin.',
    aliases: ['pcc', 'prothrombin complex'],
  },
  {
    id: 'med-praxbind',
    brand: 'Praxbind',
    generic: 'Idarucizumab',
    medClass: 'Neuro, Reversal & Fluids',
    pearl: 'Monoclonal antibody fragment providing immediate, specific reversal of dabigatran (Pradaxa) in emergent surgery or ICH.',
  },
  {
    id: 'med-hts',
    brand: '3% HTS',
    generic: 'Hypertonic Saline (3% NaCl)',
    medClass: 'Neuro, Reversal & Fluids',
    pearl: 'Osmolar therapy for elevated ICP/cerebral edema; check serum Na q4–6h (typical ceiling Na < 155–160 mEq/L).',
    aliases: ['hypertonic', '3%'],
  },
  {
    id: 'med-mannitol',
    brand: 'Osmitrol / Mannitol',
    generic: 'Mannitol',
    medClass: 'Neuro, Reversal & Fluids',
    pearl: 'Osmotic diuretic (0.5–1 g/kg IV) for acute ICP crisis; monitor osmolar gap (< 20) and avoid in hypovolemia/hypotension.',
  },

  // ==================== GI, RENAL & DVT ====================
  {
    id: 'med-lovenox',
    brand: 'Lovenox',
    generic: 'Enoxaparin',
    medClass: 'GI, Renal & DVT',
    pearl: 'Standard trauma/SICU VTE prophylaxis (30 mg SC q12h or 40 mg daily); check CrCl > 30 mL/min and hold for active bleed or unstable ICH.',
  },
  {
    id: 'med-protonix',
    brand: 'Protonix',
    generic: 'Pantoprazole',
    medClass: 'GI, Renal & DVT',
    pearl: 'IV/PO PPI for upper GI bleed and ICU stress ulcer prophylaxis (ventilated > 48h, coagulopathy, history of GI bleed).',
  },
  {
    id: 'med-pepcid',
    brand: 'Pepcid',
    generic: 'Famotidine',
    medClass: 'GI, Renal & DVT',
    pearl: 'H2-receptor antagonist alternative for stress ulcer prophylaxis; renally adjust in AKI/CKD to prevent delirium.',
  },
  {
    id: 'med-reglan',
    brand: 'Reglan',
    generic: 'Metoclopramide',
    medClass: 'GI, Renal & DVT',
    pearl: 'Prokinetic agent for gastroparesis and high enteral tube-feed residuals; strictly contraindicated in mechanical bowel obstruction.',
  },
  {
    id: 'med-zofran',
    brand: 'Zofran',
    generic: 'Ondansetron',
    medClass: 'GI, Renal & DVT',
    pearl: '5-HT3 antagonist antiemetic for postoperative nausea/vomiting; monitor QTc interval when combined with other QT-prolonging meds.',
  },
  {
    id: 'med-lasix',
    brand: 'Lasix',
    generic: 'Furosemide',
    medClass: 'GI, Renal & DVT',
    pearl: 'Loop diuretic for volume overload/pulmonary edema (IV is ~2x PO potency); track K+, Mg2+, and contraction alkalosis.',
  },
  {
    id: 'med-bumex',
    brand: 'Bumex',
    generic: 'Bumetanide',
    medClass: 'GI, Renal & DVT',
    pearl: 'High-potency loop diuretic (1 mg Bumex approx. 40 mg IV Lasix) with better oral bioavailability in edematous bowel.',
  },
];
