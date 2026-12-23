export type ImMedCategory =
  | 'Diuretics'
  | 'GDMT'
  | 'DOACs / Anticoag'
  | 'Statins'
  | 'Insulins'
  | 'Antihypertensives';

export interface ImMedEntry {
  id: string;
  brand: string;
  generic: string;
  category: ImMedCategory;
  drugClass: string;
  renalHepaticFlag?: string;
  holdTriggers: string;
  bedsidePearl: string;
  keywords: string;
  ankiCloze: string;
}

export const IM_MED_CATEGORIES: readonly ImMedCategory[] = [
  'Diuretics',
  'GDMT',
  'DOACs / Anticoag',
  'Statins',
  'Insulins',
  'Antihypertensives',
];

export const IM_MEDS_REFERENCE: readonly ImMedEntry[] = [
  // Diuretics
  {
    id: 'immed-furosemide',
    brand: 'Lasix',
    generic: 'Furosemide',
    category: 'Diuretics',
    drugClass: 'Loop Diuretic',
    renalHepaticFlag: 'IV = 2x PO potency; sulfa-moiety note (rare cross-reactivity)',
    holdTriggers: 'Hold if SBP < 90, worsening oliguric AKI with dry exam, K+ < 3.0 (replete first), or anuria.',
    bedsidePearl: 'In ADHF, start IV at 2–2.5x home total daily PO dose. Monitor K+, Mg2+, Cr, and contraction alkalosis.',
    keywords: 'lasix furosemide loop diuretic adhf edema potasium k+',
    ankiCloze: '<b>[IM Med — Lasix / Furosemide]</b><br>IV-to-PO conversion: {{c1::20 mg IV ≈ 40 mg PO}} (2x bioavailable). Monitor {{c2::K+, Mg2+, Cr, contraction alkalosis}}.',
  },
  {
    id: 'immed-bumetanide',
    brand: 'Bumex',
    generic: 'Bumetanide',
    category: 'Diuretics',
    drugClass: 'Loop Diuretic',
    renalHepaticFlag: '1 mg IV = 1 mg PO (40:1 vs PO furosemide)',
    holdTriggers: 'Hold if SBP < 90, dry volume status, severe hypokalemia (< 3.0), or symptomatic orthostasis.',
    bedsidePearl: 'Preferred over PO furosemide when gut edema impairs absorption (~80–90% oral bioavailability).',
    keywords: 'bumex bumetanide loop diuretic 40 1 gut edema',
    ankiCloze: '<b>[IM Med — Bumex / Bumetanide]</b><br>Dose conversion: {{c1::1 mg Bumetanide ≈ 40 mg PO Furosemide}} (1:1 IV:PO).',
  },
  {
    id: 'immed-torsemide',
    brand: 'Demadex',
    generic: 'Torsemide',
    category: 'Diuretics',
    drugClass: 'Loop Diuretic',
    renalHepaticFlag: '1 mg = 2 mg PO furosemide; longer half-life',
    holdTriggers: 'Hold if SBP < 90, hypovolemic/dry exam, or refractory K+ < 3.0.',
    bedsidePearl: 'High oral bioavailability (~80–100%) and once-daily dosing; great discharge switch for recurrent ADHF.',
    keywords: 'demadex torsemide loop diuretic',
    ankiCloze: '<b>[IM Med — Demadex / Torsemide]</b><br>10–20 mg PO Torsemide ≈ {{c1::20–40 mg PO Furosemide}} with superior bioavailability.',
  },
  // GDMT
  {
    id: 'immed-entresto',
    brand: 'Entresto',
    generic: 'Sacubitril / Valsartan',
    category: 'GDMT',
    drugClass: 'ARNI',
    renalHepaticFlag: 'Renal/K+ sensitive; avoid severe hepatic impairment (Child-Pugh C)',
    holdTriggers: 'Hold if SBP < 90–100 symptomatic, K+ >= 5.5 mEq/L, Cr jump > 30% from baseline, AKI, or angioedema.',
    bedsidePearl: 'MANDATORY 36-hour washout when switching from an ACE inhibitor to Entresto to prevent fatal angioedema.',
    keywords: 'entresto sacubitril valsartan arni gdmt hfref angioedema 36 hour washout',
    ankiCloze: '<b>[IM Med — Entresto (ARNI)]</b><br>Mandatory washout after stopping an ACE inhibitor: {{c1::36 hours}} (prevents {{c2::angioedema}}).',
  },
  {
    id: 'immed-jardiance',
    brand: 'Jardiance / Farxiga',
    generic: 'Empagliflozin / Dapagliflozin',
    category: 'GDMT',
    drugClass: 'SGLT2 Inhibitor',
    renalHepaticFlag: 'Hold if acute illness/NPO; reduced glycemic effect eGFR < 30 (CV benefit persists)',
    holdTriggers: 'Hold if acute NPO / pre-op (3–4d), sepsis, ketosis/DKA, severe dehydration, or SBP < 90.',
    bedsidePearl: 'Classic trap: euglycemic DKA (BG 130–200 with high anion gap & ketones). Continue outpatient for both HFrEF and HFpEF.',
    keywords: 'jardiance farxiga empagliflozin dapagliflozin sglt2i gdmt edka dka',
    ankiCloze: '<b>[IM Med — SGLT2i (Jardiance / Farxiga)]</b><br>Inpatient hold triggers: {{c1::acute illness, NPO/surgery (3–4d), or DKA risk}} — watch for {{c2::euglycemic DKA}}.',
  },
  {
    id: 'immed-metoprolol-succ',
    brand: 'Toprol-XL / Coreg',
    generic: 'Metoprolol Succinate / Carvedilol',
    category: 'GDMT',
    drugClass: 'GDMT Beta-Blocker',
    renalHepaticFlag: 'Hepatic metabolism (carvedilol); succinate is XL daily',
    holdTriggers: 'Hold if HR < 50–55 bpm, SBP < 90 mmHg, 2nd/3rd-degree AV block, or cold/cardiogenic shock.',
    bedsidePearl: 'In warm & wet ADHF, DO NOT stop home GDMT beta-blocker unless shock/hypoperfusion. Only succinate, carvedilol, and bisoprolol reduce HFrEF mortality.',
    keywords: 'toprol metoprolol succinate coreg carvedilol beta blocker gdmt hfref',
    ankiCloze: '<b>[IM Med — GDMT Beta-Blockers]</b><br>The 3 mortality-reducing HFrEF beta-blockers are {{c1::Metoprolol Succinate, Carvedilol, and Bisoprolol}} (NOT tartrate).',
  },
  {
    id: 'immed-spironolactone',
    brand: 'Aldactone / Inspra',
    generic: 'Spironolactone / Eplerenone',
    category: 'GDMT',
    drugClass: 'MRA (Aldosterone Antagonist)',
    renalHepaticFlag: 'Avoid initiating if eGFR < 30 or K+ >= 5.0',
    holdTriggers: 'Hold if K+ >= 5.5 mEq/L, acute worsening AKI / Cr jump > 30%, or hypotension.',
    bedsidePearl: 'Spironolactone causes gynecomastia (anti-androgenic); switch to Eplerenone if symptomatic.',
    keywords: 'aldactone spironolactone inspra eplerenone mra gdmt gynecomastia hyperkalemia',
    ankiCloze: '<b>[IM Med — Spironolactone / MRA]</b><br>Hold immediately if K+ >= {{c1::5.5 mEq/L}} or {{c2::acute worsening AKI}}. Switch to Eplerenone if gynecomastia.',
  },
  // DOACs
  {
    id: 'immed-eliquis',
    brand: 'Eliquis',
    generic: 'Apixaban',
    category: 'DOACs / Anticoag',
    drugClass: 'Direct Factor Xa Inhibitor',
    renalHepaticFlag: 'Least renally cleared (~27%); safe in mild-mod CKD (even dialysis w/ caution)',
    holdTriggers: 'Hold for active bleeding, LP/neuraxial, or pre-op PAUSE (1d low / 2d high bleed risk).',
    bedsidePearl: 'AFib dose reduction to 2.5 mg BID requires >= 2 of: Age >= 80, Weight <= 60 kg, Cr >= 1.5 mg/dL.',
    keywords: 'eliquis apixaban doac afib dose reduction 2.5',
    ankiCloze: '<b>[IM Med — Eliquis / Apixaban]</b><br>AFib dose reduction (2.5 mg BID) requires >= 2 of: {{c1::Age >= 80, Weight <= 60 kg, Cr >= 1.5 mg/dL}}.',
  },
  {
    id: 'immed-xarelto',
    brand: 'Xarelto',
    generic: 'Rivaroxaban',
    category: 'DOACs / Anticoag',
    drugClass: 'Direct Factor Xa Inhibitor',
    renalHepaticFlag: 'Reduce to 15 mg daily for AFib if CrCl 15–50; avoid Child-Pugh B/C',
    holdTriggers: 'Hold for active bleeding, severe AKI (CrCl < 15), or pre-op PAUSE (1d low / 2d high bleed risk).',
    bedsidePearl: 'The 15–20 mg AFib dose MUST be taken with the evening meal to achieve full absorption.',
    keywords: 'xarelto rivaroxaban doac dinner meal absorption',
    ankiCloze: '<b>[IM Med — Xarelto / Rivaroxaban]</b><br>High-dose AFib Xarelto (15/20 mg) must be taken {{c1::with food (evening meal)}} for absorption.',
  },
  // Statins
  {
    id: 'immed-statins',
    brand: 'Lipitor / Crestor',
    generic: 'Atorvastatin / Rosuvastatin',
    category: 'Statins',
    drugClass: 'High-Intensity Statin',
    renalHepaticFlag: 'Hepatic clearance; reduce Rosuvastatin dose if severe CKD (CrCl < 30)',
    holdTriggers: 'Hold if acute rhabdomyolysis (CK > 10x ULN + symptoms), AST/ALT > 3x ULN, or acute liver failure.',
    bedsidePearl: 'High-intensity = Atorvastatin 40–80 mg or Rosuvastatin 20–40 mg. Always continue in ACS/stroke/PAD.',
    keywords: 'lipitor atorvastatin crestor rosuvastatin statin rhabdo ck lft',
    ankiCloze: '<b>[IM Med — High-Intensity Statins]</b><br>The two high-intensity regimens: {{c1::Atorvastatin 40–80 mg}} or {{c2::Rosuvastatin 20–40 mg}}.',
  },
  // Insulins
  {
    id: 'immed-lantus',
    brand: 'Lantus / Basaglar / Tresiba',
    generic: 'Insulin Glargine / Degludec',
    category: 'Insulins',
    drugClass: 'Basal Long-Acting Insulin',
    renalHepaticFlag: 'Renally cleared (~50%): watch for hypoglycemia when AKI develops',
    holdTriggers: 'Reduce 20–50% if NPO or acute AKI/hypoglycemia. NEVER hold 100% in Type 1 DM (causes DKA).',
    bedsidePearl: 'In DKA transition, give basal insulin SC 2 hours BEFORE shutting off the IV regular insulin drip.',
    keywords: 'lantus basaglar tresiba glargine degludec basal insulin dka type 1',
    ankiCloze: '<b>[IM Med — Basal Insulin]</b><br>{{c1::NEVER hold basal insulin 100%}} in a patient with Type 1 DM (precipitates DKA).',
  },
  {
    id: 'immed-humalog',
    brand: 'Humalog / Novolog',
    generic: 'Insulin Lispro / Aspart',
    category: 'Insulins',
    drugClass: 'Rapid-Acting Prandial Insulin',
    renalHepaticFlag: 'Peak 1–2h; renally cleared (reduce in AKI/CKD)',
    holdTriggers: 'HOLD mealtime dose if NPO or eating < 50% of tray; keep light correctional sliding scale only.',
    bedsidePearl: 'Most inpatient hypoglycemia comes from mealtime rapid insulin given before a delayed/skipped tray.',
    keywords: 'humalog novolog lispro aspart rapid acting sliding scale prandial insulin',
    ankiCloze: '<b>[IM Med — Prandial Insulin]</b><br>Hold scheduled mealtime {{c1::Lispro/Aspart}} whenever the patient is {{c2::NPO or poor PO intake}}.',
  },
  // Antihypertensives
  {
    id: 'immed-lisinopril',
    brand: 'Prinivil / Zestril / Cozaar',
    generic: 'Lisinopril / Losartan',
    category: 'Antihypertensives',
    drugClass: 'ACEi / ARB',
    renalHepaticFlag: 'Efferent arteriole dilation; expect small Cr bump (< 30%)',
    holdTriggers: 'Hold if Cr rises > 30% acutely, K+ >= 5.5 mEq/L, SBP < 90–100, bilateral RAS, or morning of surgery.',
    bedsidePearl: 'Dry cough or angioedema on ACEi (bradykinin) -> switch to ARB (caution if prior ACEi angioedema).',
    keywords: 'lisinopril losartan cozaar acei arb bradykinin cough hyperkalemia',
    ankiCloze: '<b>[IM Med — ACEi / ARB]</b><br>Tolerate an expected Cr rise up to {{c1::30%}}; hold if Cr rises > 30% or K+ >= {{c2::5.5 mEq/L}}.',
  },
  {
    id: 'immed-amlodipine',
    brand: 'Norvasc',
    generic: 'Amlodipine',
    category: 'Antihypertensives',
    drugClass: 'DHP Calcium Channel Blocker',
    renalHepaticFlag: 'Hepatic clearance; reduce starting dose in cirrhosis/elderly',
    holdTriggers: 'Hold if SBP < 90–100 mmHg or acute vasodilatory shock (sepsis).',
    bedsidePearl: 'Dose-dependent pedal edema is venous dilation, NOT heart failure — do NOT reflexively add Lasix.',
    keywords: 'norvasc amlodipine ccb edema antihypertensive',
    ankiCloze: '<b>[IM Med — Norvasc / Amlodipine]</b><br>Common side effect is {{c1::dependent ankle edema}} (arteriolar vasodilation) — treat by lowering dose or adding ACEi/ARB, NOT Lasix.',
  },
  {
    id: 'immed-hydralazine',
    brand: 'Apresoline',
    generic: 'Hydralazine',
    category: 'Antihypertensives',
    drugClass: 'Direct Arterial Vasodilator',
    renalHepaticFlag: 'Used w/ nitrates (BiDil) in Black HFrEF patients',
    holdTriggers: 'Avoid PRN IV spikes for asymptomatic inpatient BP! Hold if SBP < 110, HR > 110, or hypotension.',
    bedsidePearl: 'PRN IV hydralazine drops BP unpredictably & triggers reflex tachycardia/ischemia. Prefer adjusting scheduled oral meds.',
    keywords: 'apresoline hydralazine bidil vasodilator reflex tachycardia prn bp',
    ankiCloze: '<b>[IM Med — Hydralazine]</b><br>Avoid routine {{c1::PRN IV hydralazine}} for asymptomatic inpatient HTN (causes unpredictable drops & {{c2::reflex tachycardia}}).',
  },
];
