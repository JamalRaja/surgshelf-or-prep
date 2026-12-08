export type PeriopCategory =
  | 'anticoag'
  | 'cardiac'
  | 'endocrine'
  | 'pain-rheum'
  | 'psych-other';

export type PeriopAction = 'hold' | 'modify' | 'continue';

export type TimelineBucket = '7-14d' | '5d' | '3-4d' | '1-2d' | 'morning' | 'continue';

export interface PeriopMedEntry {
  id: string;
  drugClass: string;
  examples: string;
  category: PeriopCategory;
  action: PeriopAction;
  holdWindow: string;
  timelineBucket: TimelineBucket;
  rationale: string;
  resumeRule: string;
  attendingPearl: string;
  searchKeywords: string;
}

export interface PauseDoacRow {
  id: string;
  agent: string;
  renalStratum: string;
  lowModHold: string;
  highHold: string;
  lowModResume: string;
  highResume: string;
}

export const TIMELINE_FILTERS: readonly { id: TimelineBucket | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: '7-14d', label: '7–14d' },
  { id: '5d', label: '5d' },
  { id: '3-4d', label: '3–4d' },
  { id: '1-2d', label: '1–2d' },
  { id: 'morning', label: 'Morning Of' },
  { id: 'continue', label: 'Continue' },
] as const;

export const PERIOP_MEDS: readonly PeriopMedEntry[] = [
  {
    id: 'periop-warfarin',
    drugClass: 'Warfarin (Vitamin K Antagonist)',
    examples: 'Warfarin (Coumadin, Jantoven)',
    category: 'anticoag',
    action: 'hold',
    holdWindow: 'HOLD 5d',
    timelineBucket: '5d',
    rationale: 'Requires 5 full days off to reach surgical target INR <1.5; check morning-of INR.',
    resumeRule: 'Restart evening of surgery or POD 1 once hemostasis is secure (takes 3–5d to re-therapeutic).',
    attendingPearl:
      'BRIDGE trial: Do NOT routinely bridge AFib patients (bridging triples major bleeding without reducing stroke). Bridge ONLY high thrombotic risk: mechanical mitral valve, recent VTE <3 mo, severe thrombophilia, or CHA2DS2-VASc >=7 / recent stroke.',
    searchKeywords: 'warfarin coumadin inr bridge trial mechanical valve vte anticoagulation',
  },
  {
    id: 'periop-xa-doac',
    drugClass: 'Factor Xa Inhibitors (DOACs)',
    examples: 'Apixaban (Eliquis), Rivaroxaban (Xarelto), Edoxaban (Savaysa)',
    category: 'anticoag',
    action: 'hold',
    holdWindow: 'HOLD 1–2d',
    timelineBucket: '1-2d',
    rationale: 'PAUSE protocol: 1 full day off for low/moderate bleeding risk; 2 full days off for high bleeding risk. No bridging.',
    resumeRule: 'POD 1 (24h) for low/moderate bleeding risk; POD 2–3 (48–72h) for high bleeding risk once hemostasis confirmed.',
    attendingPearl:
      'Never bridge DOACs with heparin/enoxaparin—their rapid offset/onset mimics LMWH and bridging only adds bleeding risk. Avoid neuraxial blocks until full 72h off.',
    searchKeywords: 'apixaban eliquis rivaroxaban xarelto edoxaban doac pause protocol factor xa',
  },
  {
    id: 'periop-dabigatran',
    drugClass: 'Direct Thrombin Inhibitor (DOAC)',
    examples: 'Dabigatran (Pradaxa)',
    category: 'anticoag',
    action: 'hold',
    holdWindow: 'HOLD 1–4d',
    timelineBucket: '1-2d',
    rationale: '80% renally cleared: CrCl >=50 -> 1d low / 2d high risk; CrCl <50 -> 2d low / 4d high risk.',
    resumeRule: 'POD 1 (24h) for low/moderate bleeding risk; POD 2–3 (48–72h) for high bleeding risk.',
    attendingPearl:
      'Always calculate Cockcroft-Gault CrCl before scheduling surgery on Dabigatran; Idarucizumab (Praxbind) is the specific rapid reversal agent for emergent surgery.',
    searchKeywords: 'dabigatran pradaxa crcl renal pause protocol praxbind direct thrombin',
  },
  {
    id: 'periop-p2y12',
    drugClass: 'P2Y12 Antiplatelet Inhibitors',
    examples: 'Clopidogrel (Plavix), Ticagrelor (Brilinta), Prasugrel (Effient)',
    category: 'anticoag',
    action: 'hold',
    holdWindow: 'HOLD 3–7d',
    timelineBucket: '5d',
    rationale: 'Hold Clopidogrel 5d, Ticagrelor 3–5d, Prasugrel 7d prior to high-bleeding-risk surgery when safe from stent thrombosis.',
    resumeRule: 'Restart as soon as surgical hemostasis is achieved (typically within 24–48h; consider loading dose if high stent risk).',
    attendingPearl:
      'HARD WARNING: Never stop DAPT prematurely after a recent coronary DES without Cardiology sign-off—premature cessation carries catastrophic in-stent thrombosis mortality (>30%).',
    searchKeywords: 'clopidogrel plavix ticagrelor brilinta prasugrel effient p2y12 dapt stent',
  },
  {
    id: 'periop-aspirin',
    drugClass: 'Aspirin (ASA)',
    examples: 'Aspirin 81 mg / 325 mg (Ecotrin)',
    category: 'anticoag',
    action: 'modify',
    holdWindow: 'CONTINUE / HOLD 7d',
    timelineBucket: '1-2d',
    rationale: 'Continue 81 mg for secondary prevention / coronary stents (except closed-space neuro/posterior eye); hold 7d if primary prevention + high bleed risk.',
    resumeRule: 'If held, resume 81 mg on POD 1–2 once surgical bleeding is controlled.',
    attendingPearl:
      'POISE-2 trial showed continuing ASA for primary prevention increases bleeding without reducing MI; however, ALWAYS continue ASA 81 mg in patients with prior PCI/stents or vascular bypass unless neuro/ophtho prohibits it.',
    searchKeywords: 'aspirin asa poise-2 antiplatelet stent secondary prevention',
  },
  {
    id: 'periop-sglt2',
    drugClass: 'SGLT2 Inhibitors',
    examples: 'Empagliflozin (Jardiance), Dapagliflozin (Farxiga), Canagliflozin (Invokana), Ertugliflozin (Steglatro)',
    category: 'endocrine',
    action: 'hold',
    holdWindow: 'HOLD 3–4d',
    timelineBucket: '3-4d',
    rationale: 'Hold 3 full days for empa/dapa/cana and 4 full days for ertugliflozin per 2024 AHA/ACC & FDA guidance to prevent euglycemic DKA.',
    resumeRule: 'Resume post-op only once patient is eating reliably, euvolemic, and without acidosis or AKI.',
    attendingPearl:
      'TRAP: Euglycemic DKA presents with anion-gap metabolic acidosis and ketonemia despite a normal blood glucose (<200–250 mg/dL)! Check BMP + beta-hydroxybutyrate in any nauseated/tachypneic post-op patient on an SGLT2i.',
    searchKeywords: 'sglt2 sglt2i empagliflozin jardiance dapagliflozin farxiga canagliflozin ertugliflozin euglycemic dka',
  },
  {
    id: 'periop-glp1',
    drugClass: 'GLP-1 Receptor Agonists',
    examples: 'Semaglutide (Ozempic, Wegovy), Tirzepatide (Mounjaro, Zepbound), Liraglutide (Victoza), Dulaglutide (Trulicity)',
    category: 'endocrine',
    action: 'modify',
    holdWindow: 'MODIFY / 24h LIQ',
    timelineBucket: '1-2d',
    rationale: 'Oct 2024 Multisociety Guidance: most low-risk maintenance patients may continue; escalation phase / GI symptoms -> 24h liquid diet, gastric POCUS/RSI, or hold.',
    resumeRule: 'Resume next scheduled dose once tolerating oral intake without nausea/ileus.',
    attendingPearl:
      'Delayed gastric emptying increases aspiration risk under general anesthesia. Note that many local anesthesia departments still enforce the 2023 ASA rule (hold 1 day for daily / 1 week for weekly dosing)—verify institutional policy.',
    searchKeywords: 'glp-1 glp1 semaglutide ozempic wegovy tirzepatide mounjaro zepbound liraglutide aspiration',
  },
  {
    id: 'periop-metformin',
    drugClass: 'Metformin (Biguanide)',
    examples: 'Metformin (Glucophage)',
    category: 'endocrine',
    action: 'hold',
    holdWindow: 'HOLD AM',
    timelineBucket: 'morning',
    rationale: 'Hold morning of surgery to avoid metformin-associated lactic acidosis (MALA) if intraoperative hypoperfusion or AKI occurs.',
    resumeRule: 'Resume 24–48h post-op once tolerating PO and renal function (Cr/eGFR >=30) is confirmed stable.',
    attendingPearl:
      'Also hold for 48h after IV iodinated contrast only if eGFR <30 or acute kidney injury develops.',
    searchKeywords: 'metformin glucophage biguanide lactic acidosis mala diabetes',
  },
  {
    id: 'periop-sulfonylureas',
    drugClass: 'Sulfonylureas & Meglitinides',
    examples: 'Glipizide (Glucotrol), Glimepiride (Amaryl), Glyburide',
    category: 'endocrine',
    action: 'hold',
    holdWindow: 'HOLD AM',
    timelineBucket: 'morning',
    rationale: 'Stimulate endogenous insulin secretion independent of glucose -> high risk of severe NPO hypoglycemia.',
    resumeRule: 'Resume only once patient is eating full meals consistently without NPO periods.',
    attendingPearl:
      'Glyburide has active renally cleared metabolites and causes prolonged, refractory hypoglycemia—always check morning-of fingerstick glucose before induction.',
    searchKeywords: 'sulfonylurea glipizide glimepiride glyburide hypoglycemia npo diabetes',
  },
  {
    id: 'periop-basal-insulin',
    drugClass: 'Basal (Long-Acting) Insulin',
    examples: 'Insulin Glargine (Lantus, Toujeo), Detemir (Levemir), Degludec (Tresiba)',
    category: 'endocrine',
    action: 'modify',
    holdWindow: 'REDUCE 50–80%',
    timelineBucket: 'morning',
    rationale: 'Give 50–80% of usual evening/morning basal dose (often 75–80% for T1DM or tightly controlled T2DM) to prevent ketogenesis while avoiding hypoglycemia.',
    resumeRule: 'Resume 100% home basal dose once tolerating PO diet.',
    attendingPearl:
      'NEVER completely hold basal insulin in Type 1 Diabetes! Even while strictly NPO, total absence of basal insulin rapidly precipitates DKA.',
    searchKeywords: 'basal insulin glargine lantus detemir levemir degludec tresiba t1dm dka',
  },
  {
    id: 'periop-bolus-insulin',
    drugClass: 'Bolus / Prandial Insulin',
    examples: 'Insulin Lispro (Humalog), Aspart (NovoLog), Glulisine (Apidra), Regular',
    category: 'endocrine',
    action: 'hold',
    holdWindow: 'HOLD AM',
    timelineBucket: 'morning',
    rationale: 'Hold all mealtime rapid-acting insulin while NPO to prevent intraoperative hypoglycemia.',
    resumeRule: 'Cover hyperglycemia with correctional sliding-scale insulin while NPO; restart mealtime boluses once eating.',
    attendingPearl:
      'Target perioperative blood glucose 140–180 mg/dL (NICE-SUGAR trial: overly tight <110 mg/dL increases hypoglycemia and mortality).',
    searchKeywords: 'bolus prandial insulin lispro humalog aspart novolog sliding scale npo',
  },
  {
    id: 'periop-ace-arb',
    drugClass: 'ACE Inhibitors & ARBs',
    examples: 'Lisinopril, Enalapril, Losartan (Cozaar), Valsartan (Diovan)',
    category: 'cardiac',
    action: 'hold',
    holdWindow: 'HOLD AM',
    timelineBucket: 'morning',
    rationale: 'Hold 24h / morning of surgery for HTN to prevent refractory vasoplegic hypotension after anesthetic induction.',
    resumeRule: 'Restart POD 1–2 once euvolemic, normotensive, and Cr/K+ are stable (delaying >48h increases 30-day mortality).',
    attendingPearl:
      '2024 AHA/ACC nuance: Hold for hypertension, but consider continuing if prescribed for HFrEF to avoid acute decompensation. Vasopressin is effective if ACEi-induced refractory hypotension occurs.',
    searchKeywords: 'ace inhibitor arb lisinopril losartan valsartan enalapril hypotension',
  },
  {
    id: 'periop-beta-blockers',
    drugClass: 'Beta-Blockers',
    examples: 'Metoprolol (Lopressor, Toprol), Carvedilol (Coreg), Atenolol, Bisoprolol',
    category: 'cardiac',
    action: 'continue',
    holdWindow: 'CONTINUE',
    timelineBucket: 'continue',
    rationale: 'Always continue chronic beta-blocker therapy on the morning of surgery with a sip of water to prevent rebound tachycardia and perioperative MI.',
    resumeRule: 'Continue without interruption post-op (use IV Metoprolol/Esmolol if NPO).',
    attendingPearl:
      'POISE trial: NEVER initiate high-dose beta-blockers acutely on the morning of surgery in beta-blocker-naive patients (reduces MI but significantly increases stroke and all-cause mortality).',
    searchKeywords: 'beta blocker metoprolol carvedilol atenolol poise trial rebound tachycardia',
  },
  {
    id: 'periop-statins',
    drugClass: 'Statins (HMG-CoA Reductase Inhibitors)',
    examples: 'Atorvastatin (Lipitor), Rosuvastatin (Crestor), Simvastatin',
    category: 'cardiac',
    action: 'continue',
    holdWindow: 'CONTINUE',
    timelineBucket: 'continue',
    rationale: 'Anti-inflammatory plaque stabilization reduces perioperative MACE and mortality (especially in vascular surgery).',
    resumeRule: 'Continue daily without interruption; restart immediately once PO/enteral access available.',
    attendingPearl:
      'Stopping chronic statins perioperatively triggers a rebound pro-inflammatory state linked to higher post-op troponin elevation and MI.',
    searchKeywords: 'statin atorvastatin lipitor rosuvastatin crestor simvastatin mace vascular',
  },
  {
    id: 'periop-diuretics',
    drugClass: 'Loop & Thiazide Diuretics',
    examples: 'Furosemide (Lasix), Bumetanide (Bumex), Torsemide, Hydrochlorothiazide (HCTZ)',
    category: 'cardiac',
    action: 'hold',
    holdWindow: 'HOLD AM',
    timelineBucket: 'morning',
    rationale: 'Hold morning of surgery to avoid compounding NPO hypovolemia, hypotension, and hypokalemia/arrhythmias.',
    resumeRule: 'Resume post-op once patient is euvolemic and hemodynamic status is stable.',
    attendingPearl:
      'Exception: Continue morning loop diuretic only if the patient is in active decompensated volume overload / pulmonary edema.',
    searchKeywords: 'diuretic furosemide lasix bumetanide hctz hydrochlorothiazide hypokalemia',
  },
  {
    id: 'periop-nsaids',
    drugClass: 'NSAIDs (Non-Selective)',
    examples: 'Ibuprofen (Advil), Naproxen (Aleve), Meloxicam (Mobic), Ketorolac (Toradol)',
    category: 'pain-rheum',
    action: 'hold',
    holdWindow: 'HOLD 3–7d',
    timelineBucket: '3-4d',
    rationale: 'Reversible COX-1 platelet inhibition increases surgical bleeding: hold 1–3d for short half-life (ibuprofen) and 4–7d for long half-life (naproxen, meloxicam).',
    resumeRule: 'Resume post-op when hemostasis and renal function are secure (avoid in CKD/high anastomotic leak risk per surgeon preference).',
    attendingPearl:
      'Selective COX-2 inhibitors (Celecoxib) spare platelet aggregation and are frequently CONTINUED or given pre-op as part of ERAS multimodal analgesia protocols.',
    searchKeywords: 'nsaid ibuprofen naproxen meloxicam ketorolac toradol celecoxib eras bleeding',
  },
  {
    id: 'periop-steroids',
    drugClass: 'Chronic Glucocorticoids',
    examples: 'Prednisone (>=5 mg/d for >3 wks), Hydrocortisone, Dexamethasone, Methylprednisolone',
    category: 'endocrine',
    action: 'continue',
    holdWindow: 'CONTINUE',
    timelineBucket: 'continue',
    rationale: 'Always give morning home steroid dose; assess HPA-axis suppression for supplemental IV stress-dose hydrocortisone in moderate/major surgery.',
    resumeRule: 'Taper stress-dose hydrocortisone back to home oral dose over 1–3 days once surgical stress resolves.',
    attendingPearl:
      'Stress-Dose Steroids rule: <5 mg/d Prednisone or <3 wks -> home dose only. >=20 mg/d (or Cushingoid) for >3 wks -> stress-dose IV Hydrocortisone (50 mg IV pre-op then 25 mg q8h for moderate; 100 mg IV then 50 mg q8h for major surgery) to prevent adrenal crisis.',
    searchKeywords: 'steroids prednisone hydrocortisone dexamethasone stress dose steroids hpa adrenal crisis',
  },
  {
    id: 'periop-herbals',
    drugClass: 'Herbal Supplements & Vitamins',
    examples: "Ginkgo biloba, Garlic, Ginseng, Vitamin E, Fish Oil, St. John's Wort, Ephedra",
    category: 'psych-other',
    action: 'hold',
    holdWindow: 'HOLD 7–14d',
    timelineBucket: '7-14d',
    rationale: "Antiplatelet bleeding risk (Ginkgo, Garlic, Ginseng, Vit E) and potent CYP450 / serotonergic anesthetic interactions (St. John's Wort).",
    resumeRule: 'Resume 1–2 weeks post-op once wound healing and hemostasis are complete.',
    attendingPearl:
      'Classic 4 "G"s + E bleeding mnemonic: Garlic, Ginkgo, Ginseng, Ginger, and Vitamin E. Always ask specifically about over-the-counter supplements during pre-op H&P.',
    searchKeywords: 'herbal supplements ginkgo garlic ginseng vitamin e st johns wort bleeding',
  },
  {
    id: 'periop-estrogens',
    drugClass: 'Estrogens, OCPs & SERMs',
    examples: 'Combined OCPs (Ethinyl Estradiol), HRT, Tamoxifen, Raloxifene',
    category: 'psych-other',
    action: 'modify',
    holdWindow: 'HOLD 4w / VTE PROPH',
    timelineBucket: '7-14d',
    rationale: 'Increases venous thromboembolism (VTE) risk; consider holding 4 weeks prior to high-VTE-risk major/orthopedic surgery if feasible.',
    resumeRule: 'Restart once fully ambulatory and past acute post-op VTE risk window (or continue with strict pharmacologic VTE prophylaxis).',
    attendingPearl:
      'For low-to-moderate risk surgery (or when stopping OCPs risks unintended pregnancy), continue therapy and use Caprini-guided pharmacologic + mechanical VTE prophylaxis.',
    searchKeywords: 'estrogen ocp hrt tamoxifen raloxifene serm vte dvt pe caprini',
  },
  {
    id: 'periop-psych-lithium',
    drugClass: 'Lithium & Psychiatric Medications',
    examples: 'Lithium, SSRIs (Sertraline, Fluoxetine), TCAs (Amitriptyline), MAOIs (Phenelzine, Tranylcypromine)',
    category: 'psych-other',
    action: 'modify',
    holdWindow: 'HOLD Li 24–72h',
    timelineBucket: '1-2d',
    rationale: 'Continue SSRIs/TCAs to avoid withdrawal; hold Lithium 24–72h before major surgery with fluid shifts/AKI risk; flag irreversible MAOIs for Anesthesia.',
    resumeRule: 'Restart Lithium once euvolemic, electrolytes/renal function stable, and tolerating PO (check level).',
    attendingPearl:
      'Irreversible MAOIs: Do NOT abruptly stop without Psych (severe relapse), but MUST alert Anesthesia—avoid Meperidine (serotonin syndrome) and indirect sympathomimetics like Ephedrine (hypertensive crisis; use Phenylephrine instead).',
    searchKeywords: 'lithium ssri tca maoi phenelzine meperidine ephedrine psych sertraline',
  },
] as const;

export const PAUSE_DOAC_ROWS: readonly PauseDoacRow[] = [
  {
    id: 'pause-apixaban-rivaroxaban',
    agent: 'Apixaban (Eliquis) / Rivaroxaban (Xarelto)',
    renalStratum: 'All surgical CrCl (>=30 mL/min)',
    lowModHold: '1 full day off (skip 1d pre-op)',
    highHold: '2 full days off (skip 2d pre-op)',
    lowModResume: 'POD 1 (~24h post-op)',
    highResume: 'POD 2–3 (48–72h post-op)',
  },
  {
    id: 'pause-dabigatran-normal',
    agent: 'Dabigatran (Pradaxa)',
    renalStratum: 'CrCl >= 50 mL/min',
    lowModHold: '1 full day off (skip 1d pre-op)',
    highHold: '2 full days off (skip 2d pre-op)',
    lowModResume: 'POD 1 (~24h post-op)',
    highResume: 'POD 2–3 (48–72h post-op)',
  },
  {
    id: 'pause-dabigatran-ckd',
    agent: 'Dabigatran (Pradaxa)',
    renalStratum: 'CrCl < 50 mL/min',
    lowModHold: '2 full days off (skip 2d pre-op)',
    highHold: '4 full days off (skip 4d pre-op)',
    lowModResume: 'POD 1 (~24h post-op)',
    highResume: 'POD 2–3 (48–72h post-op)',
  },
] as const;
