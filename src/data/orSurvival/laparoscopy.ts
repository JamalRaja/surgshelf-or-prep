export type LightCordClock = '12' | '3' | '6' | '9';

export interface ScopePositionInfo {
  clock: LightCordClock;
  cordLabel: string;
  viewDirection: string;
  angleDeg: number;
  clinicalUse: string;
}

export const SCOPE_30_POSITIONS: readonly ScopePositionInfo[] = [
  {
    clock: '12',
    cordLabel: "12 o'clock (Top)",
    viewDirection: 'Looks DOWN (30° inferior)',
    angleDeg: 180,
    clinicalUse: 'Default panoramic view: looking down over liver dome, into pelvis, or straight down onto Calot triangle.',
  },
  {
    clock: '3',
    cordLabel: "3 o'clock (Right)",
    viewDirection: 'Looks LEFT (30° lateral)',
    angleDeg: 270,
    clinicalUse: 'Peeking around the left side of a structure (e.g., splenic flexure, left inguinal hernia mesh border).',
  },
  {
    clock: '6',
    cordLabel: "6 o'clock (Bottom)",
    viewDirection: 'Looks UP (30° anterior)',
    angleDeg: 0,
    clinicalUse: 'Looking straight UP at the anterior abdominal wall during secondary trocar placement, lysis of adhesions, or ventral hernia repair.',
  },
  {
    clock: '9',
    cordLabel: "9 o'clock (Left)",
    viewDirection: 'Looks RIGHT (30° lateral)',
    angleDeg: 90,
    clinicalUse: 'Looking around the right side of the cystic duct/gallbladder infundibulum to inspect the posterior Critical View of Safety.',
  },
] as const;

export const CAMERA_GOLDEN_RULES = [
  {
    number: '01',
    title: 'Keep the Horizon Flat at All Times',
    detail: 'Hold the camera head with buttons pointing straight UP (12 o\'clock). Rotate ONLY the light cord/shaft to look around corners — never twist the camera head.',
  },
  {
    number: '02',
    title: 'Track the Surgeon\'s Active Hand',
    detail: 'Center the active working instrument (typically the right hand dissecting or cauterizing), not the static retracting grasper.',
  },
  {
    number: '03',
    title: 'Follow Instruments In From the Trocar',
    detail: 'Pull back cleanly when withdrawing to defog, and always visualize new instruments entering from the trocar tip so nothing pierces bowel blindly.',
  },
  {
    number: '04',
    title: 'Zoom Out for Suturing, Clips & Staplers',
    detail: 'Back out slightly whenever the surgeon passes a needle, loads a clip applier, or articulates a stapler so the entire arc stays in frame.',
  },
  {
    number: '05',
    title: 'Anchor Your Hand to Eliminate Tremor',
    detail: 'Rest your scope hand lightly against the trocar sleeve or sterile drape and stabilize the shaft with your second hand at the port.',
  },
] as const;

export const PNEUMOPERITONEUM_PEARLS = [
  {
    label: 'Target CO2 Pressure',
    value: '12 – 15 mmHg',
    detail: 'Standard adult working pressure; lower to 8 – 10 mmHg in elderly, COPD, poor cardiac reserve, or pregnant patients.',
  },
  {
    label: 'Hemodynamic & Pulm Effects',
    value: '↓ Preload · ↑ SVR · ↑ PaCO2',
    detail: 'IVC compression reduces venous return/cardiac output (may trigger vagal bradycardia on rapid insufflation); CO2 absorption raises ETCO2 -> increase minute ventilation.',
  },
  {
    label: 'Post-Op Shoulder Pain',
    value: 'C3–C5 Phrenic Referral',
    detail: 'Residual CO2 forms carbonic acid irritating the right hemidiaphragm -> referred right shoulder pain; evacuate gas thoroughly before closing.',
  },
  {
    label: 'Veress vs. Hasson Entry',
    value: 'Closed vs. Open Cutdown',
    detail: 'Veress needle (spring-loaded closed entry, saline drop test, confirm low opening pressure < 8 mmHg) vs. Hasson (open fascial cutdown under direct vision — safest in prior abdominal surgery).',
  },
] as const;
