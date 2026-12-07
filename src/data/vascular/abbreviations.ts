export type VascularAbbrevCategory =
  | 'Procedures'
  | 'Conduits & Grafts'
  | 'Imaging & Exam'
  | 'Pathology';

export const VASCULAR_ABBREV_CATEGORIES: readonly VascularAbbrevCategory[] = [
  'Procedures',
  'Conduits & Grafts',
  'Imaging & Exam',
  'Pathology',
] as const;

export interface VascularAbbreviation {
  id: string;
  term: string;
  expansion: string;
  category: VascularAbbrevCategory;
  pearl: string;
  aliases?: string[];
}

export const VASCULAR_ABBREVIATIONS: VascularAbbreviation[] = [
  // ==================== PROCEDURES ====================
  {
    id: 'vasc-cea',
    term: 'CEA',
    expansion: 'Carotid Endarterectomy',
    category: 'Procedures',
    pearl: 'Open plaque removal at ICA bifurcation with patch angioplasty; protect CN X (vagus), XII (hypoglossal), and VII (marginal mandibular).',
    aliases: ['carotid endarterectomy'],
  },
  {
    id: 'vasc-tcar',
    term: 'TCAR',
    expansion: 'Transcarotid Artery Revascularization',
    category: 'Procedures',
    pearl: 'Direct low-neck CCA access with dynamic neuroprotective flow reversal into the femoral vein prior to ICA stenting; requires DAPT (ASA + Plavix).',
    aliases: ['transcarotid', 'flow reversal', 'carotid stent'],
  },
  {
    id: 'vasc-evar-tevar-fevar',
    term: 'EVAR / TEVAR / FEVAR',
    expansion: 'Endovascular / Thoracic / Fenestrated Aortic Repair',
    category: 'Procedures',
    pearl: 'Stent-graft exclusion of AAA (EVAR), thoracic aorta (TEVAR), or juxtarenal/pararenal aneurysms (FEVAR); watch endoleaks, limb thrombosis, and SCI (TEVAR).',
    aliases: ['evar', 'tevar', 'fevar', 'stent graft', 'endograft'],
  },
  {
    id: 'vasc-fem-pop',
    term: 'Fem-Pop',
    expansion: 'Femoral-Popliteal Bypass (Above-Knee vs. Below-Knee)',
    category: 'Procedures',
    pearl: 'Inflow from CFA/SFA to AK or BK popliteal artery; GSV is gold standard (mandatory below knee), whereas PTFE is acceptable for AK bypass.',
    aliases: ['femoropopliteal', 'ak fem pop', 'bk fem pop'],
  },
  {
    id: 'vasc-fem-tib',
    term: 'Fem-Tib / Fem-Pedal',
    expansion: 'Femoral-Tibial / Femoral-Pedal Distal Bypass',
    category: 'Procedures',
    pearl: 'Limb-salvage bypass for CLTI targeting AT, PT, peroneal, or dorsalis pedis; autogenous vein (GSV/arm vein) strongly preferred over prosthetic.',
    aliases: ['fem-distal', 'tibial bypass', 'pedal bypass'],
  },
  {
    id: 'vasc-aortobifem',
    term: 'Aortobifem',
    expansion: 'Aortobifemoral Bypass',
    category: 'Procedures',
    pearl: 'Gold-standard durable open reconstruction for extensive aortoiliac occlusive disease (Leriche syndrome); Dacron or PTFE bifurcated graft.',
    aliases: ['abf', 'aortobifemoral', 'leriche'],
  },
  {
    id: 'vasc-ax-fem',
    term: 'Ax-Fem',
    expansion: 'Axillofemoral Bypass',
    category: 'Procedures',
    pearl: 'Extra-anatomic subcutaneous bypass reserved for high-risk surgical patients or hostile/infected abdomen (e.g., after aortic graft explantation).',
    aliases: ['axillofemoral', 'axbifem', 'extra-anatomic'],
  },
  {
    id: 'vasc-pta-dcb',
    term: 'PTA / DCB',
    expansion: 'Percutaneous Transluminal Angioplasty / Drug-Coated Balloon',
    category: 'Procedures',
    pearl: 'Endovascular balloon dilation; DCBs deliver paclitaxel to inhibit neointimal hyperplasia and reduce femoropopliteal restenosis.',
    aliases: ['angioplasty', 'balloon', 'paclitaxel'],
  },
  {
    id: 'vasc-avf',
    term: 'AVF (RCF / BCF / BBT)',
    expansion: 'Arteriovenous Fistula: Radiocephalic, Brachiocephalic, Brachiobasilic Transposition',
    category: 'Procedures',
    pearl: 'Preferred long-term HD access (distal-to-proximal hierarchy: RCF -> BCF -> BBT); rule of 6s for maturation (6 wk, 6 mm, < 6 mm deep, > 600 mL/min).',
    aliases: ['rcf', 'bcf', 'bbt', 'fistula', 'hemodialysis access'],
  },
  {
    id: 'vasc-avg',
    term: 'AVG',
    expansion: 'Arteriovenous Graft',
    category: 'Procedures',
    pearl: 'Prosthetic (PTFE) HD conduit used when native veins are unsuitable; cannulatable earlier than AVF (~2 wk) but higher thrombosis/infection rates.',
    aliases: ['av graft', 'dialysis graft'],
  },
  {
    id: 'vasc-tma',
    term: 'TMA',
    expansion: 'Transmetatarsal Amputation',
    category: 'Procedures',
    pearl: 'Forefoot salvage amputation preserving plantigrade gait without a major prosthesis; requires adequate forefoot perfusion (check toe pressures/TBI).',
    aliases: ['transmetatarsal'],
  },
  {
    id: 'vasc-bka-aka',
    term: 'BKA / AKA',
    expansion: 'Below-Knee / Above-Knee Amputation',
    category: 'Procedures',
    pearl: 'BKA preserves knee joint (~40% less energy to ambulate than AKA) using long posterior myofasciocutaneous flap; AKA when knee flexion contracture or severe ischemia.',
    aliases: ['bka', 'aka', 'amputation'],
  },
  {
    id: 'vasc-ivus',
    term: 'IVUS',
    expansion: 'Intravascular Ultrasound',
    category: 'Procedures',
    pearl: 'Catheter-based 360-degree cross-sectional vessel imaging used for accurate stent sizing, May-Thurner iliac compression, and aortic dissection true-lumen confirmation.',
    aliases: ['intravascular ultrasound'],
  },

  // ==================== CONDUITS & GRAFTS ====================
  {
    id: 'vasc-gsv',
    term: 'GSV',
    expansion: 'Great Saphenous Vein',
    category: 'Conduits & Grafts',
    pearl: 'Superior autologous conduit (reversed or in-situ with valvulotomy); best long-term patency for below-knee fem-pop and tibial bypasses (ideal diameter >= 3 mm).',
    aliases: ['saphenous', 'greater saphenous'],
  },
  {
    id: 'vasc-ssv',
    term: 'SSV',
    expansion: 'Small Saphenous Vein',
    category: 'Conduits & Grafts',
    pearl: 'Alternative autologous vein conduit from posterior calf (courses with sural nerve) when GSV is absent, varicose, or previously harvested.',
    aliases: ['lesser saphenous', 'short saphenous'],
  },
  {
    id: 'vasc-ptfe',
    term: 'PTFE',
    expansion: 'Polytetrafluoroethylene (Gore-Tex)',
    category: 'Conduits & Grafts',
    pearl: 'Expanded fluoropolymer prosthetic graft; acceptable patency for above-knee fem-pop and AVG, inferior below the knee; avoid in grossly infected fields.',
    aliases: ['gore-tex', 'goretex', 'prosthetic'],
  },
  {
    id: 'vasc-dacron',
    term: 'Dacron',
    expansion: 'Polyester Textile Vascular Graft',
    category: 'Conduits & Grafts',
    pearl: 'Woven or knitted polyester graft used primarily for open AAA repair and aortobifemoral bypass due to durability in high-flow large-caliber vessels.',
    aliases: ['polyester'],
  },
  {
    id: 'vasc-cryovein',
    term: 'Cryovein',
    expansion: 'Cryopreserved Cadaveric Vein Allograft',
    category: 'Conduits & Grafts',
    pearl: 'Biologic conduit resistant to bacterial colonization; utilized for in-situ reconstruction in mycotic aneurysms or infected prosthetic graft explantation.',
    aliases: ['cryopreserved', 'allograft', 'homograft'],
  },
  {
    id: 'vasc-bovine',
    term: 'Bovine Pericardium',
    expansion: 'Biologic Patch Angioplasty Material',
    category: 'Conduits & Grafts',
    pearl: 'Off-the-shelf durable patch for CEA and common femoral endarterectomy; minimizes restenosis vs. primary closure and resists infection better than PTFE.',
    aliases: ['patch', 'pericardial patch'],
  },

  // ==================== IMAGING & EXAM ====================
  {
    id: 'vasc-abi-tbi',
    term: 'ABI / TBI',
    expansion: 'Ankle-Brachial Index / Toe-Brachial Index',
    category: 'Imaging & Exam',
    pearl: 'ABI = higher ipsilateral ankle SBP / higher bilateral brachial SBP. When ABI > 1.30 (medial calcinosis in DM/ESRD), order TBI (normal >= 0.70; ischemia < 0.40).',
    aliases: ['abi', 'tbi', 'ankle brachial', 'toe brachial'],
  },
  {
    id: 'vasc-pvr',
    term: 'PVR',
    expansion: 'Pulse Volume Recording',
    category: 'Imaging & Exam',
    pearl: 'Air plethysmography measuring segmental limb volume change per heartbeat; unaffected by calcified non-compressible vessels (ideal complement to ABI in diabetics).',
    aliases: ['plethysmography', 'segmental pressures'],
  },
  {
    id: 'vasc-cta-runoff',
    term: 'CTA Runoff',
    expansion: 'CT Angiography of Aorta & Bilateral Lower Extremities',
    category: 'Imaging & Exam',
    pearl: 'Rapid anatomic road-map from infrarenal aorta to pedal arch for operative/endovascular planning; verify eGFR/Cr and hydrate for contrast protection.',
    aliases: ['cta', 'ct angiogram', 'runoff'],
  },
  {
    id: 'vasc-duplex',
    term: 'Duplex',
    expansion: 'B-Mode Ultrasound + Spectral Color Doppler',
    category: 'Imaging & Exam',
    pearl: 'Non-invasive surveillance for carotid stenosis (PSV/EDV ratios), vein mapping, bypass graft stenosis (PSV > 300 cm/s or Vr > 3.5), and DVT.',
    aliases: ['ultrasound', 'doppler', 'vein map'],
  },
  {
    id: 'vasc-wifi',
    term: 'WIfI',
    expansion: 'SVS Wound, Ischemia, and foot Infection Classification',
    category: 'Imaging & Exam',
    pearl: 'Validated 0–3 grading across W, I, and fI to predict 1-year major amputation risk (Stages 1–4) and likelihood of benefit from revascularization.',
    aliases: ['svs wifi', 'foot classification'],
  },
  {
    id: 'vasc-ceap',
    term: 'CEAP',
    expansion: 'Clinical, Etiologic, Anatomic, Pathophysiologic Venous Staging',
    category: 'Imaging & Exam',
    pearl: 'Standard chronic venous insufficiency score: C1 telangiectasia, C2 varicose veins, C3 edema, C4 skin changes, C5 healed ulcer, C6 active venous ulcer.',
    aliases: ['venous staging', 'c6 ulcer'],
  },

  // ==================== PATHOLOGY ====================
  {
    id: 'vasc-ali',
    term: 'ALI',
    expansion: 'Acute Limb Ischemia (< 14 Days)',
    category: 'Pathology',
    pearl: 'Sudden drop in limb perfusion threatening viability (embolism vs. in-situ thrombosis); start IV UFH immediately and triage by Rutherford Class I–III.',
    aliases: ['acute limb', '6 ps', 'cold leg'],
  },
  {
    id: 'vasc-clti',
    term: 'CLTI',
    expansion: 'Chronic Limb-Threatening Ischemia',
    category: 'Pathology',
    pearl: 'Advanced PAD with ischemic rest pain (> 2 weeks), non-healing ulcer, or gangrene (replaces "CLI"); requires revascularization evaluation + WIfI staging.',
    aliases: ['cli', 'critical limb ischemia', 'rest pain'],
  },
  {
    id: 'vasc-aaa-taa',
    term: 'AAA / TAA',
    expansion: 'Abdominal / Thoracic Aortic Aneurysm',
    category: 'Pathology',
    pearl: 'Focal dilation >= 1.5x normal diameter (AAA >= 3.0 cm); repair infrarenal AAA at >= 5.5 cm (men) or >= 5.0 cm (women), or rapid growth > 0.5 cm/6 mo.',
    aliases: ['aaa', 'taa', 'aneurysm'],
  },
  {
    id: 'vasc-taaa',
    term: 'TAAA',
    expansion: 'Thoracoabdominal Aortic Aneurysm',
    category: 'Pathology',
    pearl: 'Crawford Types I–V spanning thoracic and visceral abdominal aorta; highest risk of spinal cord ischemia (artery of Adamkiewicz) and renal/visceral ischemia.',
    aliases: ['crawford', 'thoracoabdominal'],
  },
  {
    id: 'vasc-dvt-pe',
    term: 'DVT / PE',
    expansion: 'Deep Vein Thrombosis / Pulmonary Embolism',
    category: 'Pathology',
    pearl: 'Treat with systemic anticoagulation (DOAC or UFH/LMWH); reserve catheter thrombectomy/lysis for phlegmasia cerulea dolens or massive/high-risk submassive PE.',
    aliases: ['dvt', 'pe', 'phlegmasia', 'vte'],
  },
  {
    id: 'vasc-tos',
    term: 'TOS',
    expansion: 'Thoracic Outlet Syndrome',
    category: 'Pathology',
    pearl: 'Compression at scalene triangle/costoclavicular space: neurogenic (>90%, PT first), venous (Paget-Schroetter effort thrombosis -> lysis + 1st rib resection), or arterial (cervical rib).',
    aliases: ['paget-schroetter', 'cervical rib'],
  },
  {
    id: 'vasc-mals',
    term: 'MALS',
    expansion: 'Median Arcuate Ligament Syndrome',
    category: 'Pathology',
    pearl: 'Extrinsic celiac artery compression by median arcuate ligament exacerbated on expiration; postprandial pain/weight loss; diagnosis of exclusion.',
    aliases: ['celiac compression', 'dunbar'],
  },
  {
    id: 'vasc-may-thurner',
    term: 'May-Thurner',
    expansion: 'Iliac Vein Compression Syndrome',
    category: 'Pathology',
    pearl: 'Left common iliac vein (LCIV) compressed between right common iliac artery (RCIA) and lumbar spine; classic cause of recurrent/unprovoked left iliofemoral DVT -> IVUS + stent.',
    aliases: ['lciv', 'cockett', 'left dvt'],
  },
];
