export type DrainMechanism = 'Active Suction' | 'Passive' | 'Pleural / Water Seal' | 'Enteric' | 'Vascular Access';

export interface DrainDevice {
  id: string;
  name: string;
  shortTag: string;
  mechanism: DrainMechanism;
  checkAt5Am: string[];
  normalOutput: string;
  redFlagOutput: string;
  removalCriteria: string;
  pearl: string;
  keywords: string;
}

export const DRAINS_GUIDE: readonly DrainDevice[] = [
  {
    id: 'drain-jp',
    name: 'Jackson-Pratt (JP) Drain',
    shortTag: 'Closed-Suction Bulb',
    mechanism: 'Active Suction',
    checkAt5Am: [
      'Verify bulb is compressed/charged (negative pressure intact).',
      'Record exact 24h volume (mL) and character (SS, SS→serous, bilious, bloody).',
      'Strip/milk tubing gently only if fibrin clots obstruct flow; check suture anchor.',
    ],
    normalOutput: 'Serosanguinous (SS) → serous; volume trending down day-over-day (< 30–50 mL/24h late post-op).',
    redFlagOutput: 'Bright red blood > 100 mL/h, green bilious (bile leak), milky white (chyle leak), cloudy/foul pus, or enteric contents (anastomotic leak).',
    removalCriteria: 'Typically < 20–30 mL/24h x 1–2 consecutive days (check attending threshold; e.g., pancreatic drains may check POD3 drain amylase).',
    pearl: 'Always check drain fluid amylase (pancreas), bilirubin (liver/biliary), or triglycerides (> 110 mg/dL = chyle) before pulling if leak is suspected.',
    keywords: 'jp jackson pratt drain bulb closed suction serosanguinous chyle bile leak amylase',
  },
  {
    id: 'drain-blake',
    name: 'Blake Drain',
    shortTag: 'Fluted Channel',
    mechanism: 'Active Suction',
    checkAt5Am: [
      'Confirm closed-suction reservoir is compressed and connections are sealed.',
      'Check 24h volume & color; inspect fluted exit site for erythema or leakage around skin.',
      'Ensure drain is coiled neatly without kinks under patient during turns.',
    ],
    normalOutput: 'Clear-to-serosanguinous fluid; steady decline in volume.',
    redFlagOutput: 'Sudden spike in bloody output, turbid/purulent fluid, or loss of suction with fluid pooling under dressings.',
    removalCriteria: 'Generally < 25–30 mL/24h of non-bloody, non-bilious, non-chylous output.',
    pearl: 'Fluted silicone channels resist clogging compared to perforated tubes — commonly used in cardiac, ortho, and breast/axillary cases.',
    keywords: 'blake drain fluted silicone closed suction cardiac ortho breast',
  },
  {
    id: 'drain-hemovac',
    name: 'Hemovac Drain',
    shortTag: 'Accordion Spring',
    mechanism: 'Active Suction',
    checkAt5Am: [
      'Verify round spring-loaded drum is compressed flat (re-charge after emptying).',
      'Record 24h output volume and color; note if output is increasing after mobilization.',
      'Inspect skin insertion site for hematoma, dehiscence, or erythema.',
    ],
    normalOutput: 'Moderate serosanguinous output initially (first 24–48h post-ortho/vascular/neck), tapering downward.',
    redFlagOutput: 'Brisk bright red blood filling reservoir quickly (expanding hematoma!), fever + purulence.',
    removalCriteria: 'Typically < 30 mL/24h (often pulled POD1–POD3 for joint/spine/neck dissections).',
    pearl: 'Holds larger volume (~400 mL) than a JP bulb (~100 mL), making it ideal for high-dead-space orthopedic or ventral hernia pockets.',
    keywords: 'hemovac accordion spring drain hematoma ortho spine neck hernia',
  },
  {
    id: 'drain-penrose',
    name: 'Penrose Drain',
    shortTag: 'Flat Gravity Wick',
    mechanism: 'Passive',
    checkAt5Am: [
      'Count saturated gauze pads / dressing changes since last shift (cannot measure exact mL cleanly).',
      'Confirm safety pin is intact outside the skin so the drain CANNOT retract into the cavity!',
      'Inspect periwound skin for maceration or spreading cellulitis.',
    ],
    normalOutput: 'Decreasing dampness on outer dressings; clearing from purulent/bloody to serous.',
    redFlagOutput: 'Disappearing/retracted drain (safety pin missing), worsening erythema, foul thick purulence.',
    removalCriteria: 'Gradually backed out 1–2 cm/day as cavity granulates from deep to superficial; remove once minimal drainage.',
    pearl: 'Works purely by capillary action / gravity — never hook a Penrose to suction, and ALWAYS place a visible safety pin externally.',
    keywords: 'penrose passive flat wick safety pin abscess gravity drain',
  },
  {
    id: 'drain-chest-tube',
    name: 'Chest Tube (Thoracostomy)',
    shortTag: '3-Chamber Pleural',
    mechanism: 'Pleural / Water Seal',
    checkAt5Am: [
      'Check Atrium setting: Suction (-20 cmH2O) vs. Water Seal (WS); verify orange bellows is expanded if on suction.',
      'Inspect Air Leak Chamber (1–5 scale): tidaling = patent & pleural pressure swings; continuous bubbling = air leak!',
      'Record 24h output (mL) & character; confirm dressing occlusive with no subcutaneous emphysema.',
    ],
    normalOutput: 'Gradual drop in serosanguinous fluid; gentle tidaling on WS; NO continuous air leak bubbling.',
    redFlagOutput: '> 1,500 mL immediate blood OR > 200 mL/h x 2–4h (hemothorax -> OR!); sudden stop in tidaling (kink/clot or re-expanded lung); new massive air leak.',
    removalCriteria: 'Pneumothorax: lung re-expanded on CXR + NO air leak on WS x 24h. Effusion/hemothorax: < 100–200 mL/24h serous.',
    pearl: 'Troubleshooting air leak: briefly clamp tube near chest wall (bubbles STOP = patient/lung leak) vs. near Atrium (bubbles continue = system/tubing leak). Never leave a bubbling tube clamped!',
    keywords: 'chest tube thoracostomy water seal suction air leak tidaling bubbling hemothorax pneumothorax atrium',
  },
  {
    id: 'drain-ng-dobhoff',
    name: 'NG Tube / Dobhoff (FT)',
    shortTag: 'Gastric / Post-Pyloric',
    mechanism: 'Enteric',
    checkAt5Am: [
      'NG (Salem Sump): check blue air-vent pigtail is patent/above stomach level & verify LIWS vs. clamp trial.',
      'Note exact cm marking at nare & check nasal septum for pressure necrosis.',
      'Record 24h output (mL) & color (bilious green/yellow vs. coffee-ground vs. dark feculent).',
    ],
    normalOutput: 'Bilious/gastric fluid trending < 300–500 mL/24h as ileus/SBO resolves.',
    redFlagOutput: 'Output > 1 L/24h (replace 1:1 with LR/NS + K+), bright red blood, tube pulled back into esophagus (aspiration risk).',
    removalCriteria: 'Return of flatus/BM, decreased output (< 300–500 mL/24h), soft non-distended abdomen, tolerating clamp trial.',
    pearl: 'Dobhoff is a thin weighted feeding tube (never hook to suction!). Always confirm tip position with CXR/abdominal X-ray BEFORE starting tube feeds.',
    keywords: 'ng nGT nasogastric salem sump dobhoff feeding tube sbo ileus liws clamp trial',
  },
  {
    id: 'drain-central-line',
    name: 'Central Venous Line (IJ / Subclavian / Femoral)',
    shortTag: 'Multi-Lumen Access',
    mechanism: 'Vascular Access',
    checkAt5Am: [
      'Inspect dressing: clean, dry, intact, dated (q7d CHG or q48h gauze); check sutures & insertion site for erythema/pus.',
      'Trace every lumen/infusion line (pressors, TPN, blood, abx); confirm daily if line is STILL clinically necessary!',
      'Review tip position on CXR (cavoatrial junction for IJ/SC) if newly placed.',
    ],
    normalOutput: 'Clean, non-tender site; all lumens flush smoothly and draw dark venous blood.',
    redFlagOutput: 'Erythema/purulence/tenderness, new fever/bacteremia (CLABSI!), air embolism risk on uncapped lumen, sudden arm/neck swelling (DVT).',
    removalCriteria: 'Remove ASAP once pressors/TPN/frequent vesicants stop (femoral lines carry highest infection risk).',
    pearl: 'Removal safety: lay patient FLAT/Trendelenburg, pull while humming/exhaling (prevents air embolism), hold firm pressure + apply occlusive Vaseline gauze x 24–48h.',
    keywords: 'central line cvc ij subclavian femoral picc clabsi air embolism trendelenburg cavoatrial',
  },
  {
    id: 'drain-art-line',
    name: 'Arterial Line (Radial / Femoral)',
    shortTag: 'Beat-to-Beat BP',
    mechanism: 'Vascular Access',
    checkAt5Am: [
      'Confirm transducer is leveled to phlebostatic axis (4th ICS, mid-axillary line) and zeroed.',
      'Inspect waveform: crisp dicrotic notch (overdamped = clot/air/kink; underdamped = falsely high SBP).',
      'Check distal hand/digits for perfusion, cap refill, warmth, and blanching (Allen/Barbeau concern).',
    ],
    normalOutput: 'Crisp arterial waveform matching cuff MAP within ~5–10 mmHg; warm, pink distal digits.',
    redFlagOutput: 'Cool, pale, mottled hand or thumb (radial thrombosis/ischemia -> REMOVE IMMEDIATELY!), expanding wrist hematoma, accidental intra-arterial injection.',
    removalCriteria: 'Remove once hemodynamically stable off titrated vasopressors and frequent ABGs no longer needed.',
    pearl: 'NEVER push medications through an arterial line! Hold direct firm pressure >= 5–10 min (longer if femoral/anticoagulated) on removal.',
    keywords: 'arterial line art line a-line radial femoral transducer phlebostatic dicrotic notch ischemia',
  },
];
