export interface AsaClassRow {
  cls: string;
  definition: string;
  examples: string;
}

export interface MallampatiRow {
  cls: string;
  visible: string;
  airwayNote: string;
}

export interface NpoRule {
  hours: string;
  intake: string;
  note: string;
}

export type AnesthesiaDrugGroup = 'Induction' | 'Paralytic' | 'Reversal' | 'Volatile';

export interface AnesthesiaDrug {
  id: string;
  name: string;
  group: AnesthesiaDrugGroup;
  mechanism: string;
  keyEffects: string;
  surgicalPearl: string;
  warningTag?: string;
}

export interface LocalAnestheticSpec {
  id: string;
  name: string;
  family: 'lidocaine' | 'bupivacaine';
  withEpi: boolean;
  mgPerKg: number;
  absMaxMg: number;
  concentrations: readonly { label: string; mgPerMl: number }[];
  note: string;
}

export interface OrEmergencyCard {
  id: string;
  title: string;
  trigger: string;
  earliestSigns: string;
  firstLineTx: string;
  criticalSteps: readonly string[];
  avoidOrTrap: string;
}

export const NPO_RULES: readonly NpoRule[] = [
  { hours: '2h', intake: 'Clear Liquids', note: 'Water, black coffee, clear juice without pulp, sports drinks.' },
  { hours: '4h', intake: 'Breast Milk', note: 'Human breast milk (infants/pediatrics).' },
  { hours: '6h', intake: 'Formula / Light Meal', note: 'Infant formula, nonhuman milk, toast & clear liquid.' },
  { hours: '8h', intake: 'Heavy / Fatty Meal', note: 'Fried or fatty foods, meat — prolong gastric emptying.' },
] as const;

export const ASA_CLASSES: readonly AsaClassRow[] = [
  { cls: 'ASA I', definition: 'Normal healthy patient', examples: 'Non-smoker, minimal alcohol, healthy BMI <30.' },
  { cls: 'ASA II', definition: 'Mild systemic disease', examples: 'Well-controlled HTN/DM, current smoker, BMI 30–40, pregnancy.' },
  { cls: 'ASA III', definition: 'Severe systemic disease', examples: 'Poorly controlled DM/HTN, COPD, BMI >=40, ESRD on HD, MI/CVA >3 mo ago.' },
  { cls: 'ASA IV', definition: 'Constant threat to life', examples: 'Recent MI/CVA/stent <3 mo, severe sepsis, ongoing cardiac ischemia, DIC.' },
  { cls: 'ASA V', definition: 'Moribund (not expected to survive without OR)', examples: 'Ruptured AAA, massive trauma, intracranial bleed with mass effect.' },
  { cls: 'ASA VI', definition: 'Brain-dead organ donor', examples: 'Procurement for donor transplantation.' },
  { cls: '+ E', definition: 'Emergency modifier', examples: 'Appended to any class (e.g., ASA II-E) when delay increases threat to life/limb.' },
] as const;

export const MALLAMPATI_CLASSES: readonly MallampatiRow[] = [
  { cls: 'Class I', visible: 'Soft palate, uvula, fauces, tonsillar pillars', airwayNote: 'Lowest risk of difficult laryngoscopy.' },
  { cls: 'Class II', visible: 'Soft palate, uvula, fauces (pillars obscured)', airwayNote: 'Generally straightforward intubation.' },
  { cls: 'Class III', visible: 'Soft palate & base of uvula only', airwayNote: 'Increased risk — prepare video laryngoscope.' },
  { cls: 'Class IV', visible: 'Hard palate only (soft palate not visible)', airwayNote: 'High difficult-airway risk — have backup plan & glidescope ready.' },
] as const;

export const DIFFICULT_AIRWAY_PREDICTORS: readonly string[] = [
  'Thyromental distance <6 cm (<3 fingerbreadths)',
  'Inter-incisor mouth opening <3 cm (<2 fingerbreadths)',
  'Limited cervical spine extension / C-collar',
  'Mallampati III–IV, thick neck (>40 cm), OSA, or heavy beard (hard mask seal)',
] as const;

export const INDUCTION_AND_NMB_AGENTS: readonly AnesthesiaDrug[] = [
  {
    id: 'anes-propofol',
    name: 'Propofol',
    group: 'Induction',
    mechanism: 'GABA-A agonist (enhances Cl- influx)',
    keyEffects: 'Rapid onset/offset (30s), marked vasodilation/hypotension, apnea, intrinsic antiemetic.',
    surgicalPearl: 'Workhorse IV induction agent (1.5–2.5 mg/kg); lowers ICP and reduces PONV, but avoid full dose in hemorrhagic/septic shock.',
  },
  {
    id: 'anes-etomidate',
    name: 'Etomidate',
    group: 'Induction',
    mechanism: 'GABA-A agonist',
    keyEffects: 'Hemodynamically neutral (preserves BP & HR); zero analgesia; myoclonus.',
    surgicalPearl: 'Preferred RSI induction agent in shock/trauma/unstable cardiac patients (0.3 mg/kg).',
    warningTag: 'Adrenal Suppression (11β-Hydroxylase)',
  },
  {
    id: 'anes-ketamine',
    name: 'Ketamine',
    group: 'Induction',
    mechanism: 'NMDA receptor antagonist',
    keyEffects: 'Sympathomimetic (raises HR/BP), potent bronchodilator, dissociative analgesia, preserves airway reflexes.',
    surgicalPearl: 'Ideal for shock, severe asthma/bronchospasm, or opioid-sparing multimodal analgesia (1–2 mg/kg IV induction); watch for emergence delirium.',
  },
  {
    id: 'anes-succinylcholine',
    name: 'Succinylcholine',
    group: 'Paralytic',
    mechanism: 'Depolarizing nAChR agonist (Phase I block -> fasciculations)',
    keyEffects: 'Fastest RSI onset (45–60s) & shortest duration (6–10 min); metabolized by plasma pseudocholinesterase.',
    surgicalPearl: 'Classic RSI paralytic (1–1.5 mg/kg), but triggers massive K+ efflux from upregulated extrajunctional receptors.',
    warningTag: 'Avoid in HyperK+ · Burns/Crush >24–48h · MH',
  },
  {
    id: 'anes-rocuronium',
    name: 'Rocuronium',
    group: 'Paralytic',
    mechanism: 'Non-depolarizing competitive nAChR antagonist',
    keyEffects: 'Safe in hyperkalemia, burns, crush injury, and MH; RSI dose 1.2 mg/kg matches Sux onset (~60s).',
    surgicalPearl: 'Preferred RSI paralytic whenever Succinylcholine is contraindicated; immediately reversible with Sugammadex.',
  },
  {
    id: 'anes-sugammadex',
    name: 'Sugammadex (Bridion)',
    group: 'Reversal',
    mechanism: 'Direct cyclodextrin chelator of Rocuronium & Vecuronium',
    keyEffects: 'Reverses even deep neuromuscular blockade within 2–3 minutes without muscarinic side effects.',
    surgicalPearl: 'Encapsulates steroidal NMBs (does NOT reverse Cisatracurium or Succinylcholine).',
    warningTag: 'Binds Progesterone -> 7d Backup Contraception',
  },
  {
    id: 'anes-neostigmine',
    name: 'Neostigmine + Glycopyrrolate',
    group: 'Reversal',
    mechanism: 'Acetylcholinesterase inhibitor + Antimuscarinic',
    keyEffects: 'Increases ACh at NMJ (requires >=2–3 Train-of-Four twitches first); Glycopyrrolate prevents bradycardia & secretions.',
    surgicalPearl: 'Always pair Neostigmine with Glycopyrrolate (matches onset and does not cross BBB -> no CNS delirium unlike Atropine/Scopolamine).',
  },
  {
    id: 'anes-sevoflurane',
    name: 'Sevoflurane',
    group: 'Volatile',
    mechanism: 'Inhaled volatile anesthetic (MAC ~2.0%)',
    keyEffects: 'Sweet-smelling, non-irritating to airways, bronchodilator, rapid inhalation induction.',
    surgicalPearl: 'Agent of choice for pediatric and difficult-airway inhalational mask induction; triggers Malignant Hyperthermia.',
  },
  {
    id: 'anes-desflurane',
    name: 'Desflurane',
    group: 'Volatile',
    mechanism: 'Inhaled volatile anesthetic (MAC ~6.0%)',
    keyEffects: 'Lowest blood:gas solubility (0.42) -> fastest emergence/wake-up, especially in obese patients.',
    surgicalPearl: 'Pungent airway irritant — NEVER use for mask induction (provokes coughing, breath-holding, and laryngospasm).',
    warningTag: 'Airway Irritant -> Laryngospasm',
  },
  {
    id: 'anes-isoflurane',
    name: 'Isoflurane',
    group: 'Volatile',
    mechanism: 'Inhaled volatile anesthetic (MAC ~1.2%)',
    keyEffects: 'Potent, inexpensive maintenance volatile; slower wake-up than Sevo/Des; vasodilation.',
    surgicalPearl: 'Lower MAC = higher potency (1 / MAC). Remember: ALL volatile anesthetics + Succinylcholine can trigger Malignant Hyperthermia.',
  },
] as const;

export const LOCAL_ANESTHETICS: readonly LocalAnestheticSpec[] = [
  {
    id: 'la-lido-plain',
    name: 'Lidocaine (Plain)',
    family: 'lidocaine',
    withEpi: false,
    mgPerKg: 4.5,
    absMaxMg: 300,
    concentrations: [
      { label: '1% (10 mg/mL)', mgPerMl: 10 },
      { label: '2% (20 mg/mL)', mgPerMl: 20 },
    ],
    note: 'Amide · Fast onset (2–5 min), duration 1–2h.',
  },
  {
    id: 'la-lido-epi',
    name: 'Lidocaine + Epinephrine',
    family: 'lidocaine',
    withEpi: true,
    mgPerKg: 7.0,
    absMaxMg: 500,
    concentrations: [
      { label: '1% (10 mg/mL)', mgPerMl: 10 },
      { label: '2% (20 mg/mL)', mgPerMl: 20 },
    ],
    note: 'Epi vasoconstricts -> slows systemic uptake & doubles duration (2–4h).',
  },
  {
    id: 'la-bupi-plain',
    name: 'Bupivacaine (Plain)',
    family: 'bupivacaine',
    withEpi: false,
    mgPerKg: 2.5,
    absMaxMg: 175,
    concentrations: [
      { label: '0.25% (2.5 mg/mL)', mgPerMl: 2.5 },
      { label: '0.5% (5 mg/mL)', mgPerMl: 5 },
    ],
    note: 'Amide · Long duration (4–8h); highest cardiotoxicity in LAST.',
  },
  {
    id: 'la-bupi-epi',
    name: 'Bupivacaine + Epinephrine',
    family: 'bupivacaine',
    withEpi: true,
    mgPerKg: 3.0,
    absMaxMg: 225,
    concentrations: [
      { label: '0.25% (2.5 mg/mL)', mgPerMl: 2.5 },
      { label: '0.5% (5 mg/mL)', mgPerMl: 5 },
    ],
    note: 'Prolongs wound infiltration / block duration (6–10h).',
  },
] as const;

export const NEURAXIAL_COMPARISON = {
  spinal: {
    title: 'Spinal Anesthesia (Intrathecal)',
    space: 'Subarachnoid space (CSF — below L1–L2 conus medullaris)',
    technique: 'Single-shot fine pencil-point needle; small drug volume.',
    onsetAndBlock: 'Rapid onset (<5 min), dense sensory & motor block.',
    useCases: 'C-section, hip/knee arthroplasty, urologic & perineal procedures.',
  },
  epidural: {
    title: 'Epidural Anesthesia / Analgesia',
    space: 'Epidural space (outside dura mater — loss-of-resistance technique)',
    technique: 'Indwelling catheter allows continuous infusion & post-op titration.',
    onsetAndBlock: 'Slower onset (15–20 min), segmental sensory block with minimal motor block.',
    useCases: 'Labor analgesia, thoracotomy, open laparotomy/esophagectomy ERAS pain control.',
  },
  sympathectomy:
    'Sympathectomy Hypotension: Neuraxial blockade dilates capacitance veins & lowers SVR -> treat with IV crystalloid bolus + Phenylephrine (alpha-1 agonist; use Ephedrine if concurrent bradycardia).',
  pdph:
    'Post-Dural Puncture Headache (PDPH): Frontoccipital headache markedly WORSE upright and relieved supine (CSF leak). First-line: fluids, caffeine, analgesia -> definitive cure: Autologous Epidural Blood Patch.',
} as const;

export const OR_EMERGENCIES: readonly OrEmergencyCard[] = [
  {
    id: 'emerg-mh',
    title: 'Malignant Hyperthermia (MH)',
    trigger: 'Volatile anesthetics (Sevo/Des/Iso) or Succinylcholine (RYR1 Ca2+ channel mutation)',
    earliestSigns: 'Unexplained steep rise in ETCO2 (EARLIEST sign) + sinus tachycardia + masseter muscle rigidity (hyperthermia is a LATE sign!).',
    firstLineTx: 'IV Dantrolene 2.5 mg/kg rapid push (repeat q5–10min PRN) + STOP all volatile triggers',
    criticalSteps: [
      'Turn OFF volatile vaporizer, switch to 100% O2 at high fresh gas flow (>=10 L/min), and hyperventilate.',
      'Push IV Dantrolene 2.5 mg/kg (blocks RYR1 sarcoplasmic Ca2+ release) and call for MH cart + help.',
      'Active cooling (cold IV saline, ice packs), treat hyperkalemia (Ca2+/insulin/D50) and metabolic acidosis (NaHCO3), maintain UOP >1–2 mL/kg/h (rhabdo).',
    ],
    avoidOrTrap: 'NEVER give Calcium Channel Blockers (Verapamil/Diltiazem) with Dantrolene -> causes refractory hyperkalemia and cardiovascular collapse.',
  },
  {
    id: 'emerg-last',
    title: 'LAST (Local Anesthetic Systemic Toxicity)',
    trigger: 'Inadvertent intravascular injection or max-dose overdose (Bupivacaine carries highest refractory cardiotoxicity)',
    earliestSigns: 'CNS prodrome: circumoral numbness, metallic taste, tinnitus, agitation -> generalized tonic-clonic seizures -> ventricular arrhythmias / arrest.',
    firstLineTx: '20% IV Lipid Emulsion (Intralipid): 1.5 mL/kg bolus over 1 min -> 0.25 mL/kg/min infusion',
    criticalSteps: [
      'Stop local anesthetic injection immediately, call for LAST rescue kit, and secure airway with 100% O2 (hypoxia/acidosis worsen toxicity).',
      'Administer 20% IV Lipid Emulsion ("lipid sink" pulls lipophilic bupivacaine off cardiac Na+ channels).',
      'Treat seizures with benzodiazepines (Midazolam); if arrest occurs, run modified ACLS with REDUCED Epinephrine (<=1 mcg/kg) and prolonged CPR.',
    ],
    avoidOrTrap: 'AVOID Vasopressin, Calcium Channel Blockers, Beta-Blockers, and Lidocaine during LAST resuscitation (do not use Propofol as a lipid substitute).',
  },
  {
    id: 'emerg-laryngospasm',
    title: 'Laryngospasm',
    trigger: 'Secretions, blood, or airway stimulation during light anesthesia (Stage 2 emergence or induction)',
    earliestSigns: 'High-pitched inspiratory stridor (partial) OR completely silent chest with paradoxical sternal/abdominal rocking & rapid desaturation (complete).',
    firstLineTx: '100% O2 + Firm Jaw Thrust (Larson’s Notch) + Positive-Pressure CPAP -> Propofol or Succinylcholine',
    criticalSteps: [
      'Clear secretions/blood from pharynx and apply 100% O2 with tight mask seal + continuous positive airway pressure (CPAP).',
      'Apply firm bilateral jaw thrust with inward pressure at Larson’s notch (posterior to mandibular ramus).',
      'If unbroken and SpO2 falling: deepen with low-dose IV Propofol (0.5–1 mg/kg) OR break cords immediately with low-dose Succinylcholine (0.1–0.5 mg/kg IV, or 4 mg/kg IM if no IV).',
    ],
    avoidOrTrap: 'Forceful bagging against closed vocal cords inflates the stomach and risks negative-pressure pulmonary edema (NPPE) — break the spasm early.',
  },
] as const;

export const APFEL_FACTORS = [
  { id: 'female', label: 'Female sex' },
  { id: 'nonsmoker', label: 'Non-smoker' },
  { id: 'history', label: 'History of PONV or motion sickness' },
  { id: 'opioids', label: 'Postoperative opioids planned' },
] as const;

export const APFEL_RISK_TABLE: readonly {
  score: number;
  riskPct: number;
  prophylaxis: string;
}[] = [
  { score: 0, riskPct: 10, prophylaxis: '0–1 agent (optional; low baseline risk)' },
  { score: 1, riskPct: 21, prophylaxis: '1–2 antiemetic classes (e.g., Dexamethasone OR Ondansetron)' },
  { score: 2, riskPct: 39, prophylaxis: '2 distinct classes (Dexamethasone 4–8 mg at induction + Ondansetron 4 mg at end)' },
  { score: 3, riskPct: 61, prophylaxis: '3 distinct classes (+ Scopolamine patch or Aprepitant / TIVA Propofol)' },
  { score: 4, riskPct: 79, prophylaxis: '3–4 distinct classes + Propofol TIVA + opioid-sparing ERAS; rescue with a DIFFERENT class' },
] as const;
