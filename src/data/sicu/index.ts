export * from './abbreviations';
export * from './medications';
export * from './protocols';

export interface SicuCalculatorMeta {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
}

export const SICU_CALCULATORS_META: SicuCalculatorMeta[] = [
  {
    id: 'calc-parkland',
    title: 'Parkland Burn Resuscitation',
    subtitle: '4 mL × kg × %TBSA LR (Rule of 9s quick-add)',
    keywords: 'parkland burn tbsa rule of 9s lr fluid resuscitation',
  },
  {
    id: 'calc-gcs',
    title: 'Glasgow Coma Scale (GCS)',
    subtitle: 'Eye (1–4) + Verbal (1–5 / T) + Motor (1–6)',
    keywords: 'gcs glasgow coma scale intubated airway tbi',
  },
  {
    id: 'calc-ibw',
    title: 'IBW & ARDSNet Tidal Volume',
    subtitle: 'Devine IBW · 6 mL/kg ARDS goal & 8 mL/kg upper limit',
    keywords: 'ibw ideal body weight ardsnet tidal volume tv devine',
  },
  {
    id: 'calc-pf',
    title: 'P/F Ratio (PaO2 / FiO2)',
    subtitle: 'Berlin ARDS severity classification',
    keywords: 'pf ratio pao2 fio2 ards berlin oxygenation',
  },
  {
    id: 'calc-ag',
    title: "Anion Gap, Corrected AG & Winter's Formula",
    subtitle: 'AG, albumin-corrected AG & expected PaCO2 range',
    keywords: 'anion gap winters formula acidosis paco2 albumin corrected',
  },
  {
    id: 'calc-corr',
    title: 'Corrected Calcium & Corrected Sodium',
    subtitle: 'Ca + 0.8(4−Alb) · Na + 0.016/0.024(Glu−100)',
    keywords: 'corrected calcium sodium glucose albumin hypernatremia hyponatremia',
  },
  {
    id: 'calc-shock',
    title: 'Shock Index & MAP',
    subtitle: 'MAP = (SBP + 2×DBP)/3 · SI = HR/SBP',
    keywords: 'shock index map mean arterial pressure mtp hypotension',
  },
];
