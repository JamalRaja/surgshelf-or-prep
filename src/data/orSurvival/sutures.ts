export interface CuttingLengthRule {
  id: string;
  sutureGroup: string;
  cutLength: string;
  rationale: string;
  tone: 'teal' | 'amber' | 'zinc';
}

export const CUTTING_LENGTH_RULES: CuttingLengthRule[] = [
  {
    id: 'cut-braided',
    sutureGroup: 'Braided / Silk / Vicryl Ties',
    cutLength: '1 – 2 mm',
    rationale: 'Cut right above the knot ("on the knot"); high surface friction locks securely.',
    tone: 'teal',
  },
  {
    id: 'cut-mono',
    sutureGroup: 'Monofilament (Prolene, PDS, Nylon, Monocryl)',
    cutLength: '3 – 5 mm',
    rationale: 'Low friction + high memory — longer tails prevent the knot from unraveling.',
    tone: 'amber',
  },
  {
    id: 'cut-buried',
    sutureGroup: 'Buried Subcuticular Knot (Monocryl)',
    cutLength: 'Flush on knot',
    rationale: 'Cut directly on the knot so stiff tails do not erode ("spit") through skin.',
    tone: 'teal',
  },
  {
    id: 'cut-vascular',
    sutureGroup: 'Running Vascular / Fascial Prolene',
    cutLength: '3 – 5 mm (ask)',
    rationale: 'Confirm with attending — leave 3–5 mm tail or tag with rubber-shod hemostat.',
    tone: 'amber',
  },
  {
    id: 'cut-mechanics',
    sutureGroup: 'Cutting Mechanics Pearl',
    cutLength: '45° tilt · Tips only',
    rationale: 'Rest index finger on joint, slide down suture to knot, tilt 45° so you SEE the knot, cut with tips only.',
    tone: 'zinc',
  },
];

export type SutureFilter = 'All' | 'Absorbable' | 'Non-Absorbable' | 'Monofilament' | 'Braided';

export interface OrSuture {
  id: string;
  brand: string;
  generic: string;
  absorbable: boolean;
  filament: 'Monofilament' | 'Braided';
  absorptionTensile: string;
  commonSizes: string;
  bestTissue: string;
  cutLength: string;
  aliases?: string[];
}

export const OR_SUTURES: OrSuture[] = [
  {
    id: 'sut-monocryl',
    brand: 'Monocryl',
    generic: 'Poliglecaprone 25',
    absorbable: true,
    filament: 'Monofilament',
    absorptionTensile: 'Tensile 1–2 wks · Absorbed 90–120 d',
    commonSizes: '4-0, 5-0',
    bestTissue: 'Running subcuticular skin closure (minimal scarring; low reactivity)',
    cutLength: 'Flush if buried; 3–5 mm if external',
    aliases: ['poliglecaprone', 'subcuticular'],
  },
  {
    id: 'sut-pds',
    brand: 'PDS II',
    generic: 'Polydioxanone',
    absorbable: true,
    filament: 'Monofilament',
    absorptionTensile: 'Tensile 4–6 wks · Absorbed ~180 d',
    commonSizes: '0, 1 (loop) · 3-0, 4-0',
    bestTissue: 'Abdominal fascia closure (0/1 loop), bowel/biliary anastomoses',
    cutLength: '3 – 5 mm',
    aliases: ['polydioxanone', 'fascia', 'pds'],
  },
  {
    id: 'sut-maxon',
    brand: 'Maxon',
    generic: 'Polyglyconate',
    absorbable: true,
    filament: 'Monofilament',
    absorptionTensile: 'Tensile 4–6 wks · Absorbed ~180 d',
    commonSizes: '0, 1',
    bestTissue: 'Midline abdominal fascia closure (similar long-term support to PDS)',
    cutLength: '3 – 5 mm',
    aliases: ['polyglyconate'],
  },
  {
    id: 'sut-chromic',
    brand: 'Chromic Gut',
    generic: 'Purified Collagen (Chromic Salt)',
    absorbable: true,
    filament: 'Monofilament',
    absorptionTensile: 'Tensile 10–14 d · Enzymatic ~90 d',
    commonSizes: '2-0, 3-0, 4-0',
    bestTissue: 'Oral mucosa, vaginal/OB repairs, rapid-healing mucosal tissue',
    cutLength: '3 – 5 mm',
    aliases: ['gut', 'plain gut', 'collagen'],
  },
  {
    id: 'sut-vicryl',
    brand: 'Vicryl',
    generic: 'Polyglactin 910',
    absorbable: true,
    filament: 'Braided',
    absorptionTensile: 'Tensile 2–3 wks · Absorbed 60–70 d',
    commonSizes: '0, 2-0, 3-0, 4-0',
    bestTissue: 'Deep dermal / Scarpa / SQ layers, vessel ligatures, seromuscular bowel',
    cutLength: '1 – 2 mm',
    aliases: ['polyglactin', 'pop-off'],
  },
  {
    id: 'sut-vicryl-rapide',
    brand: 'Vicryl Rapide',
    generic: 'Irradiated Polyglactin 910',
    absorbable: true,
    filament: 'Braided',
    absorptionTensile: 'Tensile 5–7 d · Absorbed ~42 d',
    commonSizes: '4-0, 5-0',
    bestTissue: 'Scalp, facial lacerations, pediatric skin (falls off without removal)',
    cutLength: '2 – 3 mm',
    aliases: ['fast absorbing', 'rapide'],
  },
  {
    id: 'sut-prolene',
    brand: 'Prolene',
    generic: 'Polypropylene',
    absorbable: false,
    filament: 'Monofilament',
    absorptionTensile: 'Permanent · Minimal tissue reactivity',
    commonSizes: '5-0 to 7-0 (vasc) · 0, 2-0',
    bestTissue: 'Vascular anastomoses (5-0 to 7-0), hernia mesh fixation, permanent fascia',
    cutLength: '3 – 5 mm (6–8 throws)',
    aliases: ['polypropylene', 'vascular suture'],
  },
  {
    id: 'sut-nylon',
    brand: 'Ethilon / Nylon',
    generic: 'Polyamide (Monofilament)',
    absorbable: false,
    filament: 'Monofilament',
    absorptionTensile: 'Permanent (gradual hydrolysis over yrs)',
    commonSizes: '2-0, 3-0, 4-0, 5-0',
    bestTissue: 'Interrupted skin closure (3-0/4-0), drain stitches, retention sutures',
    cutLength: '5 mm (skin removal) / 3–5 mm',
    aliases: ['ethilon', 'nylon'],
  },
  {
    id: 'sut-silk',
    brand: 'Silk',
    generic: 'Braided Natural Silk Protein',
    absorbable: false,
    filament: 'Braided',
    absorptionTensile: 'Permanent (encapsulated) · High reactivity',
    commonSizes: '0, 2-0, 3-0',
    bestTissue: 'Free vessel ties / pop-offs (best knot handling), drain securement (2-0/0)',
    cutLength: '1 – 2 mm',
    aliases: ['ties', 'free tie', 'pop off'],
  },
  {
    id: 'sut-ethibond',
    brand: 'Ethibond',
    generic: 'Braided Polyester (Coated)',
    absorbable: false,
    filament: 'Braided',
    absorptionTensile: 'Permanent · High tensile strength',
    commonSizes: '0, 2-0, 2',
    bestTissue: 'Tendon repair, cardiac valve anchoring, hiatal/orthopedic heavy fixation',
    cutLength: '2 – 3 mm',
    aliases: ['polyester', 'ti-cron'],
  },
];

export const NEEDLE_TYPES = [
  {
    name: 'Taper Needle',
    profile: 'Round cross-section, smooth tapered point (pierces without slicing)',
    use: 'Bowel, blood vessels, fascia, subcutaneous tissue — prevents tearing fragile walls.',
  },
  {
    name: 'Reverse Cutting Needle',
    profile: 'Triangular body with cutting edge on OUTER curve (flat edge faces wound)',
    use: 'Tough skin and dermis — prevents suture pull-through ("cheese-wiring") at wound edge.',
  },
] as const;

export const SUTURE_SIZE_SCALE = [
  { size: '2 / 1 / 0', diameter: 'Thickest', use: 'Fascia, ortho, drain anchor' },
  { size: '2-0 / 3-0', diameter: 'Medium', use: 'Deep dermal, SQ, vessel ties, bowel' },
  { size: '4-0 / 5-0', diameter: 'Fine', use: 'Subcuticular skin, face, medium vessels' },
  { size: '6-0 / 7-0', diameter: 'Micro', use: 'Carotid/tibial anastomoses, microsurgery' },
] as const;
