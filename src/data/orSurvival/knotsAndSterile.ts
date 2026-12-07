export interface KnotRule {
  id: string;
  technique: string;
  throwsOrRule: string;
  clinicalPearl: string;
  trap?: string;
}

export const KNOT_RULES: KnotRule[] = [
  {
    id: 'knot-braided',
    technique: 'Braided Suture (Silk, Vicryl)',
    throwsOrRule: '3 – 4 alternating square throws',
    clinicalPearl: 'High surface friction locks quickly; lay every throw flat by crossing hands on alternating passes.',
  },
  {
    id: 'knot-mono',
    technique: 'Monofilament (Prolene, PDS, Nylon)',
    throwsOrRule: '6 – 8 alternating square throws',
    clinicalPearl: 'Smooth surface and coil memory require extra flat square throws (especially 6–8 on vascular Prolene) plus 3–5 mm tails.',
  },
  {
    id: 'knot-two-hand',
    technique: 'Two-Handed Tie',
    throwsOrRule: 'Deep holes, tension & delicate vessels',
    clinicalPearl: 'Gold standard for control: seat each throw DOWN onto the tissue with the index finger — zero upward pull on a clamped vessel.',
    trap: 'Pulling upward ("sawing" or lifting) avulses friable vessels',
  },
  {
    id: 'knot-one-hand',
    technique: 'One-Handed Tie',
    throwsOrRule: 'Rapid ligation while holding clamp/needle',
    clinicalPearl: 'Fast single-hand throws when your non-dominant hand is occupied; maintain constant gentle tension on the post strand.',
  },
  {
    id: 'knot-surgeons',
    technique: "Surgeon's Knot",
    throwsOrRule: 'Double first throw (2 loops) + square throws',
    clinicalPearl: 'Extra friction on the first throw holds wound edges together under tension (e.g., fascia) while you bring the second throw down.',
  },
  {
    id: 'knot-granny',
    technique: 'Slip / Granny Knot Trap',
    throwsOrRule: 'Failure to cross hands / uneven tension',
    clinicalPearl: 'Pulling only one strand or forgetting to cross hands converts a square knot into a sliding half-hitch that loosens under tension.',
    trap: 'Always alternate top/bottom crossing so the knot lies flat',
  },
];

export interface SterileChecklistItem {
  id: string;
  phase: string;
  title: string;
  detail: string;
}

export const STERILE_FIELD_CHECKLIST: SterileChecklistItem[] = [
  {
    id: 'sterile-gloves',
    phase: 'Pre-Case',
    title: 'Pull Your Own Gown & Double-Gloves Early',
    detail: 'Grab your sterile gown and double-gloves (half-size larger underglove + regular size overglove; e.g., 7.5 under / 7.0 over) and hand them to the scrub tech BEFORE the patient rolls into the room.',
  },
  {
    id: 'sterile-intro',
    phase: 'Pre-Case',
    title: 'Whiteboard & Team Introductions',
    detail: 'Write your name, role ("MS3"), and glove size clearly on the room whiteboard. Introduce yourself to the scrub tech, circulating nurse, and anesthesia team, and offer to help position/prep the patient.',
  },
  {
    id: 'sterile-zone',
    phase: 'Sterile Field',
    title: 'Strict Sterile Zone Boundaries',
    detail: 'Sterile ONLY from nipple line to umbilicus anteriorly, and sleeves from cuff to 2 inches above the elbow. Never drop hands below the waist, fold arms into axillae, or touch your mask/cap.',
  },
  {
    id: 'sterile-passing',
    phase: 'Movement',
    title: 'Front-to-Front or Back-to-Back Passing',
    detail: 'Never turn your back to the sterile field or instrument table. When switching positions around the table, pivot so scrubbed team members pass front-to-front or back-to-back.',
  },
  {
    id: 'sterile-mayo',
    phase: 'Instruments',
    title: 'Mayo Stand & Sharps Etiquette',
    detail: 'NEVER grab instruments directly off the Mayo stand without asking the scrub tech first. Pass sharps decisively into the neutral zone or palm with ring handles first — call out "sharp" clearly.',
  },
  {
    id: 'sterile-contam',
    phase: 'Safety',
    title: 'Speak Up Immediately on Contamination',
    detail: 'If you even suspect a glove tear or non-sterile brush, say so immediately and step back to re-glove. Honesty protects the patient and earns instant attending/tech respect.',
  },
];
