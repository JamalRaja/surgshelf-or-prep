export type SicuAbbrevCategory =
  | 'Lines & Access'
  | 'Tubes & Drains'
  | 'Vent & Pulm'
  | 'Neuro & Trauma'
  | 'Rounding Shorthand';

export const SICU_ABBREV_CATEGORIES: readonly SicuAbbrevCategory[] = [
  'Lines & Access',
  'Tubes & Drains',
  'Vent & Pulm',
  'Neuro & Trauma',
  'Rounding Shorthand',
] as const;

export interface SicuAbbreviation {
  id: string;
  term: string;
  expansion: string;
  category: SicuAbbrevCategory;
  pearl: string;
  aliases?: string[];
}

export const SICU_ABBREVIATIONS: SicuAbbreviation[] = [
  // ==================== LINES & ACCESS ====================
  {
    id: 'abbr-rij-tlc',
    term: 'R IJ TLC',
    expansion: 'Right Internal Jugular Triple-Lumen Catheter',
    category: 'Lines & Access',
    pearl: 'Confirm tip at cavoatrial junction on CXR prior to use; preferred central access for pressors and TPN.',
    aliases: ['central line', 'cvc', 'triple lumen'],
  },
  {
    id: 'abbr-cordis',
    term: 'Cordis',
    expansion: '7–9Fr Large-Bore Central Introducer Sheath',
    category: 'Lines & Access',
    pearl: 'Short, wide bore for rapid MTP and massive volume resuscitation (Poiseuille law: flow scales with r^4).',
    aliases: ['introducer', 'sheath', '9fr'],
  },
  {
    id: 'abbr-mac',
    term: 'MAC',
    expansion: 'Multi-Lumen Access Catheter',
    category: 'Lines & Access',
    pearl: 'Combines a 9Fr large-bore resuscitation introducer port with two standard central lumens in one stick.',
  },
  {
    id: 'abbr-ric',
    term: 'RIC',
    expansion: 'Rapid Infusion Catheter (7–8.5Fr Peripheral)',
    category: 'Lines & Access',
    pearl: 'Large-bore peripheral catheter placed over a wire via an existing peripheral IV for rapid trauma transfusion.',
  },
  {
    id: 'abbr-aline',
    term: 'A-line',
    expansion: 'Radial / Femoral Arterial Catheter',
    category: 'Lines & Access',
    pearl: 'Provides continuous beat-to-beat MAP and frequent ABGs; zero transducer at phlebostatic axis (4th ICS mid-axillary).',
    aliases: ['art line', 'arterial line'],
  },
  {
    id: 'abbr-picc',
    term: 'PICC',
    expansion: 'Peripherally Inserted Central Catheter',
    category: 'Lines & Access',
    pearl: 'Suitable for long-term IV antibiotics/TPN; poor for acute resuscitation due to long length and narrow lumen.',
  },
  {
    id: 'abbr-midline',
    term: 'Midline',
    expansion: 'Extended-Dwell Peripheral Venous Catheter',
    category: 'Lines & Access',
    pearl: 'Tip terminates in the axillary/basilic vein (NOT central) — do not infuse vesicants, TPN, or prolonged pressors.',
  },
  {
    id: 'abbr-trialysis',
    term: 'Trialysis',
    expansion: 'Triple-Lumen Hemodialysis Catheter',
    category: 'Lines & Access',
    pearl: 'Two high-flow dialysis ports (red/blue) plus a third standard infusion lumen (purple) for CRRT/HD patients.',
    aliases: ['quinton', 'hd line', 'crrt'],
  },

  // ==================== TUBES & DRAINS ====================
  {
    id: 'abbr-pigtail',
    term: 'Pigtail',
    expansion: '8–14Fr Small-Bore Percutaneous Catheter',
    category: 'Tubes & Drains',
    pearl: 'First-line for uncomplicated pneumothorax, simple pleural effusion, or IR-guided intra-abdominal abscess drainage.',
  },
  {
    id: 'abbr-ct',
    term: 'CT (Chest Tube)',
    expansion: 'Tube Thoracostomy (28–36Fr vs. 14Fr)',
    category: 'Tubes & Drains',
    pearl: 'Use 28–36Fr for hemothorax vs. 14Fr pigtail for simple PTX; thoracotomy threshold: >1500 mL immediate or >200 mL/hr x 2–4h.',
    aliases: ['chest tube', 'thoracostomy'],
  },
  {
    id: 'abbr-jp',
    term: 'JP',
    expansion: 'Jackson-Pratt Closed Bulb Suction Drain',
    category: 'Tubes & Drains',
    pearl: 'Record 24h output and character (serous, serosanguinous, bilious, chylous, feculent) daily on pre-rounds.',
    aliases: ['jackson pratt'],
  },
  {
    id: 'abbr-blake',
    term: 'Blake',
    expansion: 'Fluted Silastic Closed Suction Drain',
    category: 'Tubes & Drains',
    pearl: 'Channel-fluted silicone drain less prone to clogging than perforated drains; common in cardiothoracic and pelvic cases.',
  },
  {
    id: 'abbr-penrose',
    term: 'Penrose',
    expansion: 'Open Passive Gravity Rubber Drain',
    category: 'Tubes & Drains',
    pearl: 'Drains via capillary action into overlying gauze; advance out incrementally and pin externally to prevent retraction.',
  },
  {
    id: 'abbr-ngt-ogt',
    term: 'NGT / OGT',
    expansion: 'Nasogastric / Orogastric Tube (LIWS vs. LCWS)',
    category: 'Tubes & Drains',
    pearl: 'Set Salem Sump to LIWS (Low Intermittent Wall Suction) for routine decompression vs. LCWS for active upper GI bleed; avoid NGT in basilar skull fracture.',
    aliases: ['liws', 'lcws', 'salem sump'],
  },
  {
    id: 'abbr-dht',
    term: 'DHT / Dobhoff',
    expansion: 'Small-Bore Weighted Post-Pyloric Feeding Tube',
    category: 'Tubes & Drains',
    pearl: 'Flexible enteral feeding tube (not for decompression); always confirm subdiaphragmatic/post-pyloric position on KUB before starting feeds.',
    aliases: ['dobhoff', 'feeding tube'],
  },
  {
    id: 'abbr-evd',
    term: 'EVD',
    expansion: 'External Ventricular Drain',
    category: 'Tubes & Drains',
    pearl: 'Zero transducer at tragus (foramen of Monro); both measures ICP and therapeutically drains CSF (clamp before moving bed height!).',
    aliases: ['ventriculostomy'],
  },
  {
    id: 'abbr-icp-bolt',
    term: 'ICP Bolt',
    expansion: 'Intraparenchymal Intracranial Pressure Monitor',
    category: 'Tubes & Drains',
    pearl: 'Measures continuous ICP only (typically Camino or Codman fiberoptic probe) — cannot drain CSF.',
    aliases: ['camino', 'bolt'],
  },

  // ==================== VENT & PULM ====================
  {
    id: 'abbr-acvc',
    term: 'AC/VC',
    expansion: 'Assist-Control Volume Control Ventilation',
    category: 'Vent & Pulm',
    pearl: 'Every breath (mandatory or patient-triggered) delivers a set tidal volume; monitor plateau pressure and watch for breath-stacking.',
  },
  {
    id: 'abbr-psv',
    term: 'PSV',
    expansion: 'Pressure Support Ventilation',
    category: 'Vent & Pulm',
    pearl: 'Patient-triggered weaning mode delivering set inspiratory pressure above PEEP (e.g., PS 5 / PEEP 5 for SBT).',
  },
  {
    id: 'abbr-peep',
    term: 'PEEP',
    expansion: 'Positive End-Expiratory Pressure',
    category: 'Vent & Pulm',
    pearl: 'Prevents alveolar derecruitment and improves oxygenation; high PEEP reduces venous return and can lower BP.',
  },
  {
    id: 'abbr-fio2',
    term: 'FiO2',
    expansion: 'Fraction of Inspired Oxygen (21%–100%)',
    category: 'Vent & Pulm',
    pearl: 'Wean toward <= 40–50% as SpO2 allows (goal 88–95% in ARDS) to avoid absorption atelectasis and oxygen toxicity.',
  },
  {
    id: 'abbr-pplat',
    term: 'Pplat',
    expansion: 'Plateau Pressure (Inspiratory Hold)',
    category: 'Vent & Pulm',
    pearl: 'Reflects alveolar compliance (keep < 30 cmH2O); high Peak with normal Pplat indicates airway resistance (secretions, kinked ETT, bronchospasm).',
  },
  {
    id: 'abbr-pf',
    term: 'P/F Ratio',
    expansion: 'PaO2 / FiO2 Oxygenation Index',
    category: 'Vent & Pulm',
    pearl: 'Defines Berlin ARDS severity on PEEP >= 5: Mild 200–300, Moderate 100–200, Severe < 100 mmHg.',
  },
  {
    id: 'abbr-satsbt',
    term: 'SAT / SBT',
    expansion: 'Spontaneous Awakening & Breathing Trials',
    category: 'Vent & Pulm',
    pearl: 'Daily paired sedation pause + 30–120 min low-support breathing trial (PS 5/5) to assess extubation readiness.',
  },
  {
    id: 'abbr-rsbi',
    term: 'RSBI',
    expansion: 'Rapid Shallow Breathing Index (RR / TV in L)',
    category: 'Vent & Pulm',
    pearl: 'Measured during SBT; RSBI < 105 breaths/min/L predicts higher likelihood of successful extubation.',
  },
  {
    id: 'abbr-niv',
    term: 'NIV / BiPAP',
    expansion: 'Non-Invasive Positive Pressure Ventilation',
    category: 'Vent & Pulm',
    pearl: 'Indicated for COPD exacerbation or cardiogenic pulmonary edema; requires intact mental status and airway protection.',
  },
  {
    id: 'abbr-hfnc',
    term: 'HFNC',
    expansion: 'High-Flow Nasal Cannula (up to 60 L/min)',
    category: 'Vent & Pulm',
    pearl: 'Delivers heated, humidified oxygen with dead-space washout and modest low-level PEEP; track ROX index for failure.',
  },

  // ==================== NEURO & TRAUMA ====================
  {
    id: 'abbr-mtp',
    term: 'MTP',
    expansion: 'Massive Transfusion Protocol',
    category: 'Neuro & Trauma',
    pearl: 'Balanced 1:1:1 pRBC:FFP:Platelets + TXA (1g IV load within 3h of injury); monitor ionized Ca2+ closely (citrate chelation).',
  },
  {
    id: 'abbr-teg',
    term: 'TEG / ROTEM',
    expansion: 'Thromboelastography / Rotational Thromboelastometry',
    category: 'Neuro & Trauma',
    pearl: 'Point-of-care clot mechanics: high R -> FFP; low alpha angle -> Cryo; low MA -> Platelets; high LY30 -> TXA.',
  },
  {
    id: 'abbr-cpp',
    term: 'CPP',
    expansion: 'Cerebral Perfusion Pressure (MAP − ICP)',
    category: 'Neuro & Trauma',
    pearl: 'Goal 60–70 mmHg in severe TBI; avoid hypotension (SBP < 100–110) and keep MAP transduced at tragus when calculating CPP.',
  },
  {
    id: 'abbr-icp',
    term: 'ICP',
    expansion: 'Intracranial Pressure',
    category: 'Neuro & Trauma',
    pearl: 'Normal < 15 mmHg; treat sustained > 20–22 mmHg (HOB 30 deg, midline neck, sedation, 3% HTS/mannitol, CSF drainage).',
  },
  {
    id: 'abbr-q1h-neuro',
    term: 'q1h Neuro',
    expansion: 'Hourly Neurological Examinations',
    category: 'Neuro & Trauma',
    pearl: 'Track GCS, pupils (size/reactivity), and focal motor exams hourly in acute TBI, ICH, or post-craniotomy patients.',
  },
  {
    id: 'abbr-dvtppx',
    term: 'DVT / GI Ppx',
    expansion: 'Venous Thromboembolism & Stress Ulcer Prophylaxis',
    category: 'Neuro & Trauma',
    pearl: 'Mechanical SCDs immediately + chemoprophylaxis (enoxaparin/heparin) once bleeding stable; GI ppx for vent > 48h or coagulopathy.',
  },

  // ==================== ROUNDING SHORTHAND ====================
  {
    id: 'abbr-uop',
    term: 'UOP',
    expansion: 'Urine Output (mL/kg/hr)',
    category: 'Rounding Shorthand',
    pearl: 'Standard adult resuscitation goal >= 0.5 mL/kg/hr (1.0 mL/kg/hr in rhabdomyolysis or electrical burns).',
  },
  {
    id: 'abbr-ios',
    term: 'I/Os (Net)',
    expansion: '24-Hour Fluid Intake vs. Output Balance',
    category: 'Rounding Shorthand',
    pearl: 'Always present 24h totals AND cumulative hospital net balance; include drains, NGT output, and stool alongside urine.',
  },
  {
    id: 'abbr-pod',
    term: 'POD / HD',
    expansion: 'Post-Operative Day / Hospital Day',
    category: 'Rounding Shorthand',
    pearl: 'Anchor every morning presentation ("POD 3 s/p ex-lap, HD 5") and match fever workup to the 5 Ws timeline.',
  },
  {
    id: 'abbr-npo-diet',
    term: 'NPO / CLD / TF',
    expansion: 'Nothing by Mouth / Clear Liquid Diet / Tube Feeds',
    category: 'Rounding Shorthand',
    pearl: 'Check gastric residuals/tolerance and confirm if patient is at goal enteral rate (mL/hr) or holding for OR/extubation.',
  },
  {
    id: 'abbr-abx-day',
    term: 'Abx Day X/Y',
    expansion: 'Antimicrobial Therapy Day Count',
    category: 'Rounding Shorthand',
    pearl: 'Always state exact start day and planned stop date (e.g., Zosyn Day 3/4 for complicated intra-abdominal infection post-source control).',
  },
];
