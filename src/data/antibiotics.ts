export type CoverageLevel = 'full' | 'partial' | 'none';

export type BugKey =
  | 'mssa'
  | 'mrsa'
  | 'enterococcus'
  | 'gnr'
  | 'pseudomonas'
  | 'anaerobes';

export interface BugColumnMeta {
  key: BugKey;
  label: string;
  shortLabel: string;
}

export const BUG_COLUMNS: readonly BugColumnMeta[] = [
  { key: 'mssa', label: 'MSSA', shortLabel: 'MSSA' },
  { key: 'mrsa', label: 'MRSA', shortLabel: 'MRSA' },
  { key: 'enterococcus', label: 'Enterococcus', shortLabel: 'Entero' },
  { key: 'gnr', label: 'GNRs', shortLabel: 'GNRs' },
  { key: 'pseudomonas', label: 'Pseudomonas', shortLabel: 'Pseudo' },
  { key: 'anaerobes', label: 'Anaerobes', shortLabel: 'Anaerobes' },
] as const;

export interface SpectrumAgent {
  id: string;
  name: string;
  brand: string;
  drugClass: string;
  aliases?: string[];
  coverage: Record<BugKey, CoverageLevel>;
  surgicalPearl: string;
  warningTag?: string;
}

export interface EmpiricRegimen {
  id: string;
  scenario: string;
  category: string;
  keywords: string;
  firstLine: string;
  pcnAllergy: string;
  keyBugs: string;
  durationOrStopRule: string;
  attendingPearl: string;
}

export interface AbxTrap {
  id: string;
  title: string;
  summary: string;
}

export interface ProphylaxisProcedureRow {
  id: string;
  procedure: string;
  preferred: string;
  pcnAllergy: string;
  notes: string;
}

export interface RedosingRow {
  agent: string;
  standardDose: string;
  redoseInterval: string;
  notes: string;
}

export const SPECTRUM_MATRIX: readonly SpectrumAgent[] = [
  {
    id: 'abx-cefazolin',
    name: 'Cefazolin',
    brand: 'Ancef',
    drugClass: '1st-Gen Cephalosporin',
    aliases: ['Ancef', 'Kefzol', '1st gen'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'none',
      gnr: 'partial',
      pseudomonas: 'none',
      anaerobes: 'none',
    },
    surgicalPearl:
      'Gold-standard clean OR prophylaxis (PEcK GNRs: Proteus, E. coli, Klebsiella). Dose 2g IV (<120 kg) or 3g IV (>=120 kg) and redose q4h.',
    warningTag: 'No Anaerobes / No MRSA',
  },
  {
    id: 'abx-cefoxitin',
    name: 'Cefoxitin',
    brand: 'Mefoxin',
    drugClass: '2nd-Gen Cephamycin',
    aliases: ['Mefoxin', '2nd gen', 'cephamycin'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'none',
      gnr: 'partial',
      pseudomonas: 'none',
      anaerobes: 'full',
    },
    surgicalPearl:
      'Single-agent colorectal/appendectomy prophylaxis with B. fragilis coverage; short half-life requires strict q2h intraoperative redosing.',
    warningTag: 'Redose q2h Intra-Op',
  },
  {
    id: 'abx-ceftriaxone',
    name: 'Ceftriaxone',
    brand: 'Rocephin',
    drugClass: '3rd-Gen Cephalosporin',
    aliases: ['Rocephin', 'CTX', '3rd gen'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'none',
      gnr: 'full',
      pseudomonas: 'none',
      anaerobes: 'none',
    },
    surgicalPearl:
      'Pair with Metronidazole (Flagyl) for community-acquired intra-abdominal infections; biliary excretion makes it high-yield for cholecystitis/SBP.',
    warningTag: 'No Pseudomonas / No Anaerobes',
  },
  {
    id: 'abx-cefepime',
    name: 'Cefepime',
    brand: 'Maxipime',
    drugClass: '4th-Gen Cephalosporin',
    aliases: ['Maxipime', '4th gen'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'none',
      gnr: 'full',
      pseudomonas: 'full',
      anaerobes: 'none',
    },
    surgicalPearl:
      'Preferred anti-pseudomonal partner with Vancomycin (avoids Vanc+Zosyn AKI); MUST add Metronidazole for intra-abdominal or necrotic pelvic/perineal sources.',
    warningTag: 'No Anaerobes',
  },
  {
    id: 'abx-pip-tazo',
    name: 'Piperacillin-Tazobactam',
    brand: 'Zosyn',
    drugClass: 'Anti-Pseudomonal PCN / BLI',
    aliases: ['Zosyn', 'Pip-Tazo', 'PipTazo', 'PTZ'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'full',
      gnr: 'full',
      pseudomonas: 'full',
      anaerobes: 'full',
    },
    surgicalPearl:
      'Broad single-agent coverage (E. faecalis, Pseudomonas, B. fragilis) for septic intra-abdominal infections; never add Flagyl (redundant anaerobes).',
    warningTag: 'Vanc+Zosyn AKI',
  },
  {
    id: 'abx-amp-sulbactam',
    name: 'Ampicillin-Sulbactam',
    brand: 'Unasyn',
    drugClass: 'Aminopenicillin / BLI',
    aliases: ['Unasyn', 'Amp-Sulbactam'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'full',
      gnr: 'partial',
      pseudomonas: 'none',
      anaerobes: 'full',
    },
    surgicalPearl:
      'Strong for bite wounds, head/neck, and E. faecalis; avoid as empiric monotherapy for intra-abdominal sepsis due to high E. coli resistance (>35%).',
    warningTag: 'High E. coli Resistance',
  },
  {
    id: 'abx-ertapenem',
    name: 'Ertapenem',
    brand: 'Invanz',
    drugClass: 'Group 1 Carbapenem',
    aliases: ['Invanz', 'carbapenem'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'none',
      gnr: 'full',
      pseudomonas: 'none',
      anaerobes: 'full',
    },
    surgicalPearl:
      'Once-daily ESBL + anaerobic coverage ideal for community-acquired intra-abdominal infections or colorectal prophylaxis—but zero Pseudomonas or Enterococcus activity.',
    warningTag: 'No Pseudomonas',
  },
  {
    id: 'abx-meropenem',
    name: 'Meropenem',
    brand: 'Merrem',
    drugClass: 'Group 2 Carbapenem',
    aliases: ['Merrem', 'Mero', 'carbapenem'],
    coverage: {
      mssa: 'full',
      mrsa: 'none',
      enterococcus: 'partial',
      gnr: 'full',
      pseudomonas: 'full',
      anaerobes: 'full',
    },
    surgicalPearl:
      'Reserve for septic shock, ESBL/AmpC risk, or necrotizing pancreatitis with infected necrosis; E. faecalis activity is variable (never covers E. faecium).',
  },
  {
    id: 'abx-vancomycin',
    name: 'Vancomycin',
    brand: 'Vancocin',
    drugClass: 'Glycopeptide',
    aliases: ['Vanc', 'Vanco', 'Vancocin'],
    coverage: {
      mssa: 'full',
      mrsa: 'full',
      enterococcus: 'full',
      gnr: 'none',
      pseudomonas: 'none',
      anaerobes: 'none',
    },
    surgicalPearl:
      'Empiric IV MRSA backbone (target AUC/MIC 400–600); inferior to Cefazolin/Nafcillin for MSSA bacteremia—always de-escalate once cultures return MSSA.',
    warningTag: 'Vanc+Zosyn AKI',
  },
  {
    id: 'abx-linezolid',
    name: 'Linezolid',
    brand: 'Zyvox',
    drugClass: 'Oxazolidinone',
    aliases: ['Zyvox', 'LZD'],
    coverage: {
      mssa: 'full',
      mrsa: 'full',
      enterococcus: 'full',
      gnr: 'none',
      pseudomonas: 'none',
      anaerobes: 'none',
    },
    surgicalPearl:
      '100% PO bioavailability, covers VRE and MRSA, and inhibits ribosomal exotoxin production (excellent single-drug replacement for Vanc + Clinda in NSTI).',
    warningTag: 'Serotonin Syndrome / Cytopenias',
  },
  {
    id: 'abx-daptomycin',
    name: 'Daptomycin',
    brand: 'Cubicin',
    drugClass: 'Lipopeptide',
    aliases: ['Cubicin', 'Dapto'],
    coverage: {
      mssa: 'full',
      mrsa: 'full',
      enterococcus: 'full',
      gnr: 'none',
      pseudomonas: 'none',
      anaerobes: 'none',
    },
    surgicalPearl:
      'Rapidly bactericidal against MRSA and VRE for bacteremia, endocarditis, and hardware/graft infections; check weekly CPK for myopathy.',
    warningTag: 'Inactivated in Lung',
  },
  {
    id: 'abx-metronidazole',
    name: 'Metronidazole',
    brand: 'Flagyl',
    drugClass: 'Nitroimidazole',
    aliases: ['Flagyl', 'Metro'],
    coverage: {
      mssa: 'none',
      mrsa: 'none',
      enterococcus: 'none',
      gnr: 'none',
      pseudomonas: 'none',
      anaerobes: 'full',
    },
    surgicalPearl:
      'Gold standard for below-the-diaphragm anaerobes (B. fragilis) and IV adjunct in fulminant C. diff; ~100% oral bioavailability—switch IV to PO early.',
    warningTag: 'Avoid Double Anaerobic Coverage',
  },
  {
    id: 'abx-clindamycin',
    name: 'Clindamycin',
    brand: 'Cleocin',
    drugClass: 'Lincosamide',
    aliases: ['Cleocin', 'Clinda'],
    coverage: {
      mssa: 'full',
      mrsa: 'partial',
      enterococcus: 'none',
      gnr: 'none',
      pseudomonas: 'none',
      anaerobes: 'partial',
    },
    surgicalPearl:
      '50S ribosomal toxin suppression for GAS/Staph NSTI; rising B. fragilis resistance limits intra-abdominal use, and inducible MRSA resistance requires a negative D-test.',
    warningTag: 'High C. diff Risk / Check D-Test',
  },
  {
    id: 'abx-ciprofloxacin',
    name: 'Ciprofloxacin',
    brand: 'Cipro',
    drugClass: 'Fluoroquinolone',
    aliases: ['Cipro', 'FQ', 'fluoroquinolone'],
    coverage: {
      mssa: 'partial',
      mrsa: 'none',
      enterococcus: 'none',
      gnr: 'full',
      pseudomonas: 'full',
      anaerobes: 'none',
    },
    surgicalPearl:
      'Oral anti-pseudomonal step-down and severe PCN-allergy backbone when paired with Metronidazole; monitor for QT prolongation, tendinopathy, and aortic aneurysm risk.',
    warningTag: 'No Anaerobes / Tendon & Aorta Risk',
  },
] as const;

export const CLASSIC_ABX_TRAPS: readonly AbxTrap[] = [
  {
    id: 'trap-vanc-zosyn',
    title: 'Vancomycin + Zosyn AKI Synergy',
    summary:
      'Concurrent Vancomycin + Piperacillin-Tazobactam triples acute kidney injury risk vs. Vancomycin + Cefepime. Prefer Vancomycin + Cefepime (+ Metronidazole if anaerobes needed).',
  },
  {
    id: 'trap-double-anaerobe',
    title: 'Double Anaerobic Coverage',
    summary:
      'Never add Metronidazole to Pip-Tazo, Amp-Sulbactam, Ertapenem, Meropenem, or Cefoxitin. Only exception: IV Metronidazole added for fulminant C. difficile colitis.',
  },
  {
    id: 'trap-ertapenem-pseudo',
    title: 'Ertapenem Misses Pseudomonas',
    summary:
      'Unlike Meropenem/Imipenem, Ertapenem has zero activity against Pseudomonas aeruginosa or Enterococcus—never use it for hospital-acquired sepsis or VAP.',
  },
  {
    id: 'trap-cefepime-anaerobe',
    title: 'Cefepime Misses Anaerobes',
    summary:
      'Cefepime covers MSSA, GNRs, and Pseudomonas, but has no B. fragilis activity. Always pair with Metronidazole for GI perforation, abscess, or perineal infections.',
  },
  {
    id: 'trap-dapto-lung',
    title: 'Daptomycin Is Inactivated in the Lung',
    summary:
      'Pulmonary surfactant binds and inactivates Daptomycin. Never prescribe Daptomycin for MRSA pneumonia (use Vancomycin or Linezolid).',
  },
] as const;

export const EMPIRIC_REGIMENS: readonly EmpiricRegimen[] = [
  {
    id: 'reg-uncomp-iai',
    scenario: 'Uncomplicated Intra-Abdominal Infection',
    category: 'Appendicitis · Diverticulitis · Cholecystitis',
    keywords: 'appendicitis diverticulitis cholecystitis community acquired iai',
    firstLine: 'Ceftriaxone 1–2g IV q24h + Metronidazole 500mg IV/PO q8h (or Ertapenem 1g IV q24h)',
    pcnAllergy: 'Ciprofloxacin 400mg IV q12h (or Levofloxacin 750mg q24h) + Metronidazole 500mg q8h',
    keyBugs: 'E. coli, Klebsiella, Streptococcus spp., Bacteroides fragilis',
    durationOrStopRule:
      'STOP-IT trial: 4 days fixed duration after adequate source control (or stop <=24h post-op for non-perforated appendicitis/cholecystitis).',
    attendingPearl:
      'Do not cover Pseudomonas or Enterococcus routinely in low-risk, community-acquired IAI—and do not prolong antibiotics until WBC normalizes if source control is achieved.',
  },
  {
    id: 'reg-severe-iai',
    scenario: 'Severe / Septic Intra-Abdominal or Ascending Cholangitis',
    category: 'Septic Shock · Healthcare-Associated · Biliary Sepsis',
    keywords: 'septic shock cholangitis biliary perforation peritonitis health care associated',
    firstLine: 'Cefepime 2g IV q8h + Metronidazole 500mg IV q8h (or Pip-Tazo 4.5g IV q6h, or Meropenem 1g IV q8h if ESBL risk)',
    pcnAllergy: 'Aztreonam 2g IV q8h + Metronidazole 500mg IV q8h + Vancomycin (for Gram-positive coverage)',
    keyBugs: 'Enterobacterales (incl. ESBL), Pseudomonas, B. fragilis, Enterococcus (add Vanc if septic shock/prior abx)',
    durationOrStopRule:
      '4 days after definitive source control (ERCP biliary decompression or operative washout/resection).',
    attendingPearl:
      'Antibiotics alone never cure ascending cholangitis or feculent peritonitis—urgent biliary decompression (ERCP) or operative source control is the mortality-changing step.',
  },
  {
    id: 'reg-nsti',
    scenario: "Necrotizing Soft Tissue Infection (NSTI / Fournier's)",
    category: 'Surgical Emergency · Polymicrobial & GAS',
    keywords: 'nsti necrotizing fasciitis fournier gangrene gas clindamycin linezolid antitoxin',
    firstLine:
      'Vancomycin + Cefepime (or Meropenem / Pip-Tazo) + Clindamycin 900mg IV q8h [Alternative: Linezolid 600mg IV q12h replaces BOTH Vanc + Clinda]',
    pcnAllergy: 'Linezolid 600mg IV q12h (or Vancomycin + Clindamycin) + Aztreonam 2g IV q8h + Metronidazole 500mg IV q8h',
    keyBugs: 'Type I (polymicrobial: GNRs, anaerobes, Strep) & Type II (monomicrobial GAS / MRSA)',
    durationOrStopRule:
      'Continue until serial OR debridements show viable margins, afebrile >=48–72h, and hemodynamic stability; stop Clindamycin once toxin-mediated shock resolves.',
    attendingPearl:
      'Clindamycin or Linezolid is mandatory to shut down 50S ribosomal exotoxin/superantigen synthesis (SPE-A/TSST-1)—and NEVER delay emergent OR debridement for CT/MRI.',
  },
  {
    id: 'reg-dfi',
    scenario: 'Diabetic Foot Infection (Mild vs. Moderate-Severe / Wet Gangrene)',
    category: 'Podiatry / Vascular · Limb Salvage',
    keywords: 'diabetic foot ulcer dfi wet gangrene osteomyelitis charcot',
    firstLine:
      'Mild (PO): Cephalexin or Amox-Clav (+ Doxy/TMP-SMX if MRSA). Moderate-Severe / Wet Gangrene (IV): Vancomycin + Cefepime + Metronidazole (or Pip-Tazo)',
    pcnAllergy: 'Vancomycin + Ciprofloxacin 400mg IV q12h (or Aztreonam) + Metronidazole 500mg IV q8h',
    keyBugs: 'S. aureus (MSSA/MRSA), Beta-hemolytic Strep, GNRs, Pseudomonas (macerated/warm foot), Anaerobes (necrotic/ischemic)',
    durationOrStopRule:
      'Soft tissue: 1–2 weeks. Osteomyelitis: 6 weeks IV/high-bioavailability PO, OR 2–5 days if all infected bone is cleanly resected (clear proximal margin).',
    attendingPearl:
      'Always check ABI/TBI and pedal Dopplers—wet gangrene with pus requires emergent bedside/OR I&D first, followed by revascularization before definitive closure.',
  },
  {
    id: 'reg-open-fx',
    scenario: 'Gustilo-Anderson Open Fractures',
    category: 'Orthopedic Trauma · Type I/II vs. III vs. Soil',
    keywords: 'gustilo anderson open fracture ortho trauma soil farmyard clostridium',
    firstLine:
      'Type I/II: Cefazolin 2g IV q8h. Type III: Cefazolin + Gentamicin (or Ceftriaxone 2g IV q24h). Soil / Farmyard / Crush: Add Penicillin G or Metronidazole (or Pip-Tazo)',
    pcnAllergy: 'Type I/II: Clindamycin or Vancomycin. Type III: Vancomycin + Aztreonam or Ciprofloxacin (+ Metronidazole if soil)',
    keyBugs: 'Skin flora (Staph/Strep); Type III adds GNRs; farmyard/soil adds Clostridium perfringens & anaerobes',
    durationOrStopRule:
      'Administer within 1 hour of arrival (most important modifiable infection predictor). Duration: 24h for Type I/II; up to 72h (or 24h after soft-tissue closure) for Type III.',
    attendingPearl:
      'Every hour of antibiotic delay increases osteomyelitis/non-union risk; confirm Tetanus (Tdap/TIG) status and avoid Aminoglycosides in elderly/CKD patients (use Ceftriaxone instead).',
  },
  {
    id: 'reg-ssi',
    scenario: 'Surgical Site Infection (Clean vs. GI / GU Tract)',
    category: 'Post-Op Wound · Superficial vs. Deep',
    keywords: 'ssi surgical site infection wound erythema dehiscence abscess',
    firstLine:
      'Superficial Clean SSI: Open/pack wound (no abx if <5 cm erythema & no SIRS); if systemic -> Cefazolin or Vancomycin (if MRSA risk). GI/GU/Perineal SSI: Ceftriaxone + Metronidazole (or Pip-Tazo)',
    pcnAllergy: 'Clean: Vancomycin or Doxycycline/TMP-SMX (PO). GI/GU: Ciprofloxacin + Metronidazole',
    keyBugs: 'Clean: S. aureus (MSSA/MRSA), CoNS, Strep. GI/GU/Axilla/Perineum: GNRs + B. fragilis',
    durationOrStopRule:
      '5–7 days once opened and drained; always probe the fascia to rule out fascial dehiscence ("salmon-colored fluid").',
    attendingPearl:
      'For a superficial clean wound infection without fever, tachycardia, or >5 cm spreading cellulitis, removing staples and opening the wound is curative without antibiotics.',
  },
  {
    id: 'reg-hap-vap',
    scenario: 'Post-Op Pneumonia (HAP / VAP)',
    category: 'SICU / Wards · Nosocomial Respiratory',
    keywords: 'hap vap hospital acquired ventilator associated pneumonia post-op fever lung',
    firstLine: 'Vancomycin (or Linezolid) + Cefepime 2g IV q8h (or Pip-Tazo 4.5g IV q6h, or Meropenem 1g IV q8h)',
    pcnAllergy: 'Vancomycin (or Linezolid) + Aztreonam 2g IV q8h (or Levofloxacin 750mg IV q24h)',
    keyBugs: 'MRSA, Pseudomonas aeruginosa, Klebsiella, E. coli, Enterobacter',
    durationOrStopRule:
      '7 days total for HAP/VAP; de-escalate at 48–72h using MRSA nasal swab (95–98% NPV) and quantitative BAL/sputum cultures.',
    attendingPearl:
      'NEVER use Daptomycin for pneumonia (inactivated by pulmonary surfactant) and do not treat routine aspiration pneumonitis with Metronidazole unless empyema/lung abscess is present.',
  },
  {
    id: 'reg-cdiff',
    scenario: 'Severe / Fulminant C. difficile Colitis',
    category: 'Colorectal / SICU · Toxic Megacolon',
    keywords: 'cdiff c. diff clostridioides difficile colitis megacolon vancomycin enema subtotal colectomy',
    firstLine:
      'Non-Severe/Severe: PO Vancomycin 125mg q6h (or Fidaxomicin 200mg PO q12h). Fulminant (Hypotension/Ileus/Megacolon): PO Vancomycin 500mg q6h + IV Metronidazole 500mg q8h (+ PR Vancomycin enemas if ileus)',
    pcnAllergy: 'Same regimen (no beta-lactams used); ensure oral/enteral Vancomycin—IV Vancomycin does NOT reach the colonic lumen.',
    keyBugs: 'Clostridioides difficile (Toxins A & B)',
    durationOrStopRule:
      '10 days for initial episode; early surgical consult for WBC >= 15k, Cr >= 1.5, lactate > 5, peritonitis, or megacolon.',
    attendingPearl:
      'Classic surgical pimp: What operation is performed for fulminant C. diff refractory to medical therapy? Subtotal colectomy with end ileostomy (or diverting loop ileostomy + intraoperative colonic lavage with PEG + Vancomycin).',
  },
] as const;

export const OR_PROPHYLAXIS_PROCEDURES: readonly ProphylaxisProcedureRow[] = [
  {
    id: 'proph-clean',
    procedure: 'Clean (Hernia w/ Mesh, Vascular, Ortho, Breast, Cardiac)',
    preferred: 'Cefazolin 2g IV (3g if >=120 kg)',
    pcnAllergy: 'Vancomycin 15 mg/kg IV OR Clindamycin 900mg IV',
    notes: 'Add Vancomycin if known MRSA colonization or high-risk prosthetic/vascular implant.',
  },
  {
    id: 'proph-colorectal',
    procedure: 'Colorectal & Appendectomy (Clean-Contaminated)',
    preferred: 'Cefazolin 2g + Metronidazole 500mg IV (or Cefoxitin 2g IV / Ertapenem 1g IV)',
    pcnAllergy: 'Ciprofloxacin 400mg (or Gentamicin 5 mg/kg) + Metronidazole 500mg IV',
    notes: 'Plus mechanical bowel prep + oral Neomycin/Metronidazole for elective colorectal cases.',
  },
  {
    id: 'proph-biliary',
    procedure: 'Biliary / Upper GI / Gastroduodenal (High-Risk Lap Chole)',
    preferred: 'Cefazolin 2g IV (or Cefoxitin 2g IV)',
    pcnAllergy: 'Clindamycin 900mg (or Vancomycin) + Gentamicin 5 mg/kg (or Aztreonam 2g)',
    notes: 'Low-risk elective lap chole does NOT require prophylaxis per SAGES/ASHP guidelines.',
  },
  {
    id: 'proph-trauma',
    procedure: 'Penetrating Abdominal Trauma (Hollow Viscus Risk)',
    preferred: 'Cefazolin 2g + Metronidazole 500mg IV (or Cefoxitin 2g IV / Ertapenem 1g IV)',
    pcnAllergy: 'Clindamycin 900mg + Gentamicin 5 mg/kg (or Ciprofloxacin + Metronidazole)',
    notes: 'Stop after 1 dose if no hollow viscus injury; max 24h post-op even with colon injury (EAST guidelines).',
  },
] as const;

export const OR_REDOSING_INTERVALS: readonly RedosingRow[] = [
  {
    agent: 'Cefazolin (Ancef)',
    standardDose: '2g IV (<120 kg) · 3g IV (>=120 kg)',
    redoseInterval: 'q4h',
    notes: 'Most common OR pimp; redose from time of preoperative dose, not incision.',
  },
  {
    agent: 'Cefoxitin (Mefoxin)',
    standardDose: '2g IV',
    redoseInterval: 'q2h',
    notes: 'Very short half-life (~45–60 min); easy to miss during long colorectal cases.',
  },
  {
    agent: 'Piperacillin-Tazobactam (Zosyn)',
    standardDose: '3.375g or 4.5g IV',
    redoseInterval: 'q2h',
    notes: 'Redose every 2 hours intraoperatively if used for contaminated/dirty cases.',
  },
  {
    agent: 'Ampicillin-Sulbactam (Unasyn)',
    standardDose: '3g IV',
    redoseInterval: 'q2h',
    notes: 'Short half-life requires q2h intraoperative redosing.',
  },
  {
    agent: 'Metronidazole (Flagyl)',
    standardDose: '500mg IV',
    redoseInterval: 'q8h (or N/A)',
    notes: 'Long half-life (~8h); rarely requires intraoperative redosing unless massive blood loss.',
  },
  {
    agent: 'Vancomycin / Fluoroquinolones',
    standardDose: 'Vanc 15 mg/kg · Cipro 400mg',
    redoseInterval: 'N/A (start <=120 min pre-incision)',
    notes: 'Long infusion window (start within 120 min prior to incision); redose only for massive EBL >1500 mL.',
  },
] as const;
