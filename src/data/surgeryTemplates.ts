export interface SurgeryTemplate {
  id: string;
  title: string;
  shortTitle: string;
  category: 'Post-Op Rounds' | 'Pre-Op' | 'Operative Note';
  oneLiner: string;
  keywords: string;
  templateText: string;
  attendingTips: string[];
}

export const SURGERY_TEMPLATES: readonly SurgeryTemplate[] = [
  {
    id: 'surg-pod-soap',
    title: 'SOAP / POD1–POD3 Post-Op Check',
    shortTitle: 'POD1–3 SOAP',
    category: 'Post-Op Rounds',
    oneLiner: 'Tight surgical pre-rounding note anchored to pain, flatus, I&Os, drains, and diet advancement.',
    keywords: 'soap pod1 pod2 pod3 post op post-op check rounds flatus ambulate incision jp drain',
    attendingTips: [
      'Report Vitals as Ranges (Tmax, HR range, BP range) + exact 24h UOP (mL/kg/h) and drain totals.',
      'Start the Assessment with POD# + exact procedure name (e.g., "POD2 s/p lap sigmoid colectomy").',
      'End with "Disposition / Barriers to Discharge" (e.g., awaiting return of flatus & PO pain control).',
    ],
    templateText: `POD# ___ s/p [Procedure Name] — [Primary Indication]

S: Overnight events: [None | FEVER / tachycardia / hypotension / nausea]
   Pain: [Controlled on PO / PCA / IV PRN] | Flatus: [Y / N] | BM: [Y / N]
   Ambulation: [OOB to chair | Ambulated ___ laps] | Diet tolerance: [NPO | Clears | Soft | Regular]

O: Tmax: ___ (Tc ___) | HR: ___–___ | BP: ___–___ | RR: ___ | SpO2: ___% on [RA / ___ L]
   I/O (24h): In ___ | Out ___ | UOP: ___ mL (___ mL/kg/h) | Drains: [JP #1: ___ mL SS]
   PE:
   - Gen: [NAD / comfortable / resting]
   - CV/Pulm: [RRR | CTAB, IS ___ mL]
   - Abd: [Soft, non-distended, appropriately tender around port sites, no peritonitis]
   - Incision/Wound: [CDI, dressings intact, no erythema/drainage/hematoma]
   - Ext: [No calf tenderness/edema, SCDs ON]
   Labs: WBC ___ | Hgb ___ (Δ ___) | Plt ___ | Cr ___ | K+ ___ | Mg2+ ___

A/P: [Age][M/F] POD# ___ s/p [Procedure], progressing [well / slow return of bowel function].
   - GI / Diet: [Advance to ___ | Continue NPO; keep NG to LIWS]
   - Pain: [Multimodal: Scheduled APAP, Ibuprofen/Celecoxib if OK, taper opioids; bowel regimen ON]
   - Drains / Tubes: [Pull Foley today | Continue JP; trend output]
   - Pulm / Mobility: [IS q1h while awake, ambulate TID]
   - VTE Ppx: [Lovenox 40 mg SC daily / Heparin 5000 U q8h + SCDs]
   - Labs / Meds: [Replete K+/Mg2+; restart home meds: ___]
   - Dispo: [Target DC ___ once tolerating PO, passing flatus, pain controlled on PO]`,
  },
  {
    id: 'surg-preop-hp',
    title: 'Pre-Op Surgical H&P Template',
    shortTitle: 'Pre-Op H&P',
    category: 'Pre-Op',
    oneLiner: 'Focused surgical admission/clearance note covering NPO, anticoagulation, consent, and anesthesia flags.',
    keywords: 'pre-op preop h&p clearance npo consent anticoagulation blood type screen mark site',
    attendingTips: [
      'Always verify last dose of anticoagulants/GLP-1/SGLT2i and last oral intake (NPO status).',
      'Confirm site marking, Type & Screen status, and any prior anesthesia complications (MH/difficult airway).',
    ],
    templateText: `PRE-OP SURGICAL H&P
ID: [Age][M/F] presenting for [Planned Procedure — Laterality: Right / Left / Bilateral].
Indication: [Diagnosis + key symptom/imaging finding]

HPI: [Concise chronological onset, severity, prior conservative tx, imaging summary, ED interventions].
Prior Surgical Hx: [List abd/relevant ops — note adhesions/mesh/laparoscopic vs open].
Anesthesia Hx: [Prior intubation difficulty, severe PONV, personal/family hx Malignant Hyperthermia].
Meds (HOLD CHECK): [Anticoags/DOACs/P2Y12 last dose: ___ | SGLT2i: ___ | GLP-1: ___ | Beta-blocker: CONTINUE]
Allergies: [Drug + reaction — esp. PCN/cephalosporin, latex, contrast]
NPO Status: Last solids ___ | Last clear liquids ___

PE: Vitals ___ | Airway/Mallampati ___ | CV/Pulm ___ | Focused Surgical Site Exam [reducible? pulsatile? neurovascular intact?]
Labs/Imaging: CBC ___, BMP ___, Coags (INR/Plt) ___, T&S [Active?], ECG/Echo (if indicated), Beta-hCG [if applicable]

A/P:
- Procedure & Informed Consent: [Signed & witnessed; risks discussed: bleeding, infection, injury to ___]
- Site Marked: [Yes / N/A]
- Pre-op Abx (SCIP): [Cefazolin 2 g (3 g if >=120 kg) IV w/in 60 min of incision]
- VTE Ppx: [SCDs prior to induction +/- chemoprophylaxis]
- Special OR Equipment / Prep: [Mesh / Lap tower / Blood on hold / Bowel prep]`,
  },
  {
    id: 'surg-brief-op-note',
    title: 'Brief Op-Note (Quick Post-Op Note)',
    shortTitle: 'Brief Op-Note',
    category: 'Operative Note',
    oneLiner: 'Standard EHR brief operative note skeleton entered immediately after leaving the OR before dictating the full op report.',
    keywords: 'brief op note operative note ebl specimens drains complications attending resident',
    attendingTips: [
      'Always enter immediately in PACU so nursing has exact diet, weight-bearing, drain, and abx orders.',
      'Document "Specimens sent" (fresh vs. formalin), exact drain type/count, and any implanted mesh/hardware.',
    ],
    templateText: `BRIEF OPERATIVE NOTE
Date of Operation: [YYYY-MM-DD]
Pre-Op Diagnosis: [Diagnosis]
Post-Op Diagnosis: [Same / Updated intraoperative finding]
Procedure Performed: [Exact procedure + laterality + approach (laparoscopic / open / robotic)]
Surgeon (Attending): [Name] | Assistants: [Resident(s) / MS3]
Anesthesia: [GETA / MAC / Spinal / Local]

Findings: [1–2 concise sentences describing key intraoperative anatomy/pathology]
Estimated Blood Loss (EBL): [___ mL]
Fluids Given: [Crystalloid ___ mL | Colloid/Blood ___] | UOP: [___ mL]
Specimens: [None | e.g., Gallbladder (formalin), Frozen section: ___]
Drains / Tubes / Implants: [None | e.g., 10 Fr flat JP in RUQ, Foley, Mesh type/size]
Complications: [None apparent]
Counts: [Sponge, needle, and instrument counts correct x2]
Condition & Disposition: [Stable, extubated, transferred to PACU]
Post-Op Orders Highlight: [Diet ___, Pain ___, Abx stop/continue ___, Drain care ___]`,
  },
];
