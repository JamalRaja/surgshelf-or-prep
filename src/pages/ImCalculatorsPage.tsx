import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, RotateCcw } from 'lucide-react';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { ImMobileSwitcher } from '../components/layout/ImMobileSwitcher';
import { AnkiClozeButton } from '../components/anki/AnkiClozeButton';
import { AnimatedNumber } from '../components/motion/MotionPrimitives';

function parseNum(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function parsePos(raw: string): number | null {
  const n = parseNum(raw);
  return n !== null && n > 0 ? n : null;
}

const inputClass =
  'h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 font-mono text-xs tabular-nums text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]';

const CHA2DS2_ITEMS = [
  { id: 'c', label: 'CHF / LV dysfunction', pts: 1 },
  { id: 'h', label: 'Hypertension', pts: 1 },
  { id: 'a75', label: 'Age >= 75 years', pts: 2 },
  { id: 'd', label: 'Diabetes Mellitus', pts: 1 },
  { id: 's2', label: 'Stroke / TIA / Thromboembolism', pts: 2 },
  { id: 'v', label: 'Vascular dz (MI, PAD, aortic plaque)', pts: 1 },
  { id: 'a65', label: 'Age 65–74 years', pts: 1 },
  { id: 'sc', label: 'Female sex category', pts: 1 },
] as const;

const WELLS_PE_ITEMS = [
  { id: 'dvt', label: 'Clinical signs/symptoms of DVT', pts: 3 },
  { id: 'pe_likely', label: 'PE is #1 diagnosis or equally likely', pts: 3 },
  { id: 'hr', label: 'Heart rate > 100 bpm', pts: 1.5 },
  { id: 'immob', label: 'Immobilization >= 3d or surgery w/in 4 wks', pts: 1.5 },
  { id: 'prev', label: 'Previous DVT/PE', pts: 1.5 },
  { id: 'hemo', label: 'Hemoptysis', pts: 1 },
  { id: 'malig', label: 'Malignancy (active or tx w/in 6 mo)', pts: 1 },
] as const;

const PERC_ITEMS = [
  { id: 'age50', label: 'Age >= 50' },
  { id: 'hr100', label: 'HR >= 100 bpm' },
  { id: 'spo2', label: 'SpO2 < 95% on room air' },
  { id: 'swelling', label: 'Unilateral leg swelling' },
  { id: 'hemo', label: 'Hemoptysis' },
  { id: 'surg', label: 'Recent trauma / surgery (<= 4 wks)' },
  { id: 'vte', label: 'Prior DVT / PE' },
  { id: 'est', label: 'Exogenous estrogen use' },
] as const;

export default function ImCalculatorsPage() {
  const [searchParams] = useSearchParams();
  const highlightedItemId = searchParams.get('item');

  // 1. Anion Gap + Delta-Delta
  const [agNa, setAgNa] = useState('140');
  const [agCl, setAgCl] = useState('100');
  const [agHco3, setAgHco3] = useState('12');
  const [agAlb, setAgAlb] = useState('4.0');

  // 2. Winter's Formula
  const [winHco3, setWinHco3] = useState('12');
  const [winPaco2, setWinPaco2] = useState('26');

  // 3. Corrected Na+ (glucose)
  const [cnaNa, setCnaNa] = useState('128');
  const [cnaGluc, setCnaGluc] = useState('500');

  // 4. Corrected Ca2+ (albumin)
  const [ccaCa, setCcaCa] = useState('7.6');
  const [ccaAlb, setCcaAlb] = useState('2.2');

  // 5. FENa & FEUrea
  const [feUna, setFeUna] = useState('12');
  const [fePna, setFePna] = useState('140');
  const [feUcr, setFeUcr] = useState('110');
  const [fePcr, setFePcr] = useState('2.2');
  const [feUurea, setFeUurea] = useState('200');
  const [fePbun, setFePbun] = useState('48');

  // 6. Light's Criteria
  const [lProtP, setLProtP] = useState('3.8');
  const [lProtS, setLProtS] = useState('6.2');
  const [lLdhP, setLLdhP] = useState('210');
  const [lLdhS, setLLdhS] = useState('240');
  const [lLdhUln, setLLdhUln] = useState('220');

  // 7. Wells PE & PERC
  const [wellsChecked, setWellsChecked] = useState<Record<string, boolean>>({});
  const [percChecked, setPercChecked] = useState<Record<string, boolean>>({});

  // 8. CHA2DS2-VASc
  const [chadsChecked, setChadsChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!highlightedItemId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId]);

  // --- Computations ---
  const agResult = useMemo(() => {
    const na = parsePos(agNa);
    const cl = parsePos(agCl);
    const hco3 = parsePos(agHco3);
    const alb = parsePos(agAlb) ?? 4.0;
    if (na === null || cl === null || hco3 === null) return null;
    const rawAg = na - (cl + hco3);
    const corrAg = rawAg + 2.5 * (4.0 - alb);
    const deltaAg = corrAg - 12;
    const deltaHco3 = 24 - hco3;
    const ratio = deltaHco3 > 0 ? deltaAg / deltaHco3 : null;
    let deltaInterp = 'Check HCO3 vs normal (24).';
    if (corrAg <= 12) deltaInterp = 'Normal anion gap (non-AG metabolic acidosis or normal).';
    else if (ratio !== null) {
      if (ratio < 1) deltaInterp = 'Delta ratio < 1.0 → concurrent NON-AG metabolic acidosis (e.g., diarrhea/RTA).';
      else if (ratio > 2) deltaInterp = 'Delta ratio > 2.0 → concurrent metabolic ALKALOSIS (e.g., vomiting/diuretics) or chronic resp acidosis.';
      else deltaInterp = 'Delta ratio 1.0–2.0 → pure high-AG metabolic acidosis (MUDPILES).';
    }
    return {
      rawAg: Math.round(rawAg * 10) / 10,
      corrAg: Math.round(corrAg * 10) / 10,
      ratio: ratio !== null ? Math.round(ratio * 100) / 100 : null,
      deltaInterp,
    };
  }, [agNa, agCl, agHco3, agAlb]);

  const wintersResult = useMemo(() => {
    const hco3 = parsePos(winHco3);
    const paco2 = parsePos(winPaco2);
    if (hco3 === null) return null;
    const expected = 1.5 * hco3 + 8;
    const low = Math.round((expected - 2) * 10) / 10;
    const high = Math.round((expected + 2) * 10) / 10;
    let interp = `Expected PaCO2: ${low}–${high} mmHg.`;
    if (paco2 !== null) {
      if (paco2 < low) interp = 'Measured PaCO2 < expected → concurrent primary RESPIRATORY ALKALOSIS (e.g., sepsis, salicylates, PE).';
      else if (paco2 > high) interp = 'Measured PaCO2 > expected → concurrent primary RESPIRATORY ACIDOSIS (fatigue / hypoventilation — consider airway).';
      else interp = 'Appropriate respiratory compensation for metabolic acidosis.';
    }
    return { low, high, interp };
  }, [winHco3, winPaco2]);

  const cnaResult = useMemo(() => {
    const na = parsePos(cnaNa);
    const g = parsePos(cnaGluc);
    if (na === null || g === null) return null;
    const mult = g > 400 ? 2.4 : 1.6;
    const corr = Math.round((na + mult * ((g - 100) / 100)) * 10) / 10;
    return { corr, mult };
  }, [cnaNa, cnaGluc]);

  const ccaResult = useMemo(() => {
    const ca = parsePos(ccaCa);
    const alb = parsePos(ccaAlb);
    if (ca === null || alb === null) return null;
    const corr = Math.round((ca + 0.8 * (4.0 - alb)) * 100) / 100;
    let interp = 'Normal corrected Ca2+ (8.5–10.5 mg/dL).';
    if (corr < 8.5) interp = 'True hypocalcemia — check ionized Ca2+, Mg2+, PTH, Vitamin D, and QTc.';
    else if (corr > 10.5) interp = 'True hypercalcemia — check PTH, malignancy workup, start IV NS if symptomatic.';
    return { corr, interp };
  }, [ccaCa, ccaAlb]);

  const feResult = useMemo(() => {
    const uNa = parsePos(feUna);
    const pNa = parsePos(fePna);
    const uCr = parsePos(feUcr);
    const pCr = parsePos(fePcr);
    const fena =
      uNa !== null && pNa !== null && uCr !== null && pCr !== null && pNa * uCr > 0
        ? Math.round(((uNa * pCr) / (pNa * uCr)) * 10000) / 100
        : null;
    const uUrea = parsePos(feUurea);
    const pBun = parsePos(fePbun);
    const feurea =
      uUrea !== null && pBun !== null && uCr !== null && pCr !== null && pBun * uCr > 0
        ? Math.round(((uUrea * pCr) / (pBun * uCr)) * 10000) / 100
        : null;
    return { fena, feurea };
  }, [feUna, fePna, feUcr, fePcr, feUurea, fePbun]);

  const lightsResult = useMemo(() => {
    const pP = parsePos(lProtP);
    const pS = parsePos(lProtS);
    const lP = parsePos(lLdhP);
    const lS = parsePos(lLdhS);
    const uln = parsePos(lLdhUln);
    if (pP === null || pS === null || lP === null || lS === null || uln === null) return null;
    const c1 = pP / pS > 0.5;
    const c2 = lP / lS > 0.6;
    const c3 = lP > (2 / 3) * uln;
    const isExudate = c1 || c2 || c3;
    return {
      protRatio: Math.round((pP / pS) * 100) / 100,
      ldhRatio: Math.round((lP / lS) * 100) / 100,
      c1,
      c2,
      c3,
      isExudate,
    };
  }, [lProtP, lProtS, lLdhP, lLdhS, lLdhUln]);

  const wellsScore = useMemo(
    () => WELLS_PE_ITEMS.reduce((acc, item) => acc + (wellsChecked[item.id] ? item.pts : 0), 0),
    [wellsChecked]
  );

  const percAnyPositive = useMemo(
    () => PERC_ITEMS.some((item) => Boolean(percChecked[item.id])),
    [percChecked]
  );

  const chadsScore = useMemo(
    () => CHA2DS2_ITEMS.reduce((acc, item) => acc + (chadsChecked[item.id] ? item.pts : 0), 0),
    [chadsChecked]
  );

  const chadsIsFemale = Boolean(chadsChecked['sc']);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      <ImMobileSwitcher />

      <PageHeader
        eyebrow="INTERNAL MEDICINE · BEDSIDE CALCULATORS"
        title="Acid-Base & Clinical Calculators"
        subtitle="Zero-clutter tabular-nums tools with live clinical interpretation and next-step guidance. Guarded against empty, zero, and negative inputs."
        printable
      />

      <div className="grid gap-4 md:grid-cols-2">
        {/* 1. Anion Gap + Delta-Delta */}
        <article
          id="calc-ag"
          style={{ breakInside: 'avoid' }}
          className={cn(
            'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
            highlightedItemId === 'calc-ag' ? 'border-[#0F766E] dark:border-[#14B8A6]' : 'border-[#E4E4E7] dark:border-[#27272A]'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Acid-Base
              </div>
              <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Anion Gap &amp; Delta-Delta
              </h2>
            </div>
            <AnkiClozeButton
              id="calc-ag-pearl"
              title="Delta-Delta Ratio"
              clozeText="<b>[Acid-Base — Delta-Delta]</b><br>Ratio &lt; 1.0 indicates {{c1::concurrent non-AG metabolic acidosis}}. Ratio &gt; 2.0 indicates {{c2::concurrent metabolic alkalosis or chronic resp acidosis}}."
              tags={['BladeAndBoards::IM', 'BladeAndBoards::IM::AcidBase']}
              label="Cloze"
            />
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Na+</label>
              <input data-testid="ag-na" type="number" inputMode="decimal" value={agNa} onChange={(e) => setAgNa(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Cl-</label>
              <input type="number" inputMode="decimal" value={agCl} onChange={(e) => setAgCl(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">HCO3-</label>
              <input type="number" inputMode="decimal" value={agHco3} onChange={(e) => setAgHco3(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Alb</label>
              <input type="number" step="0.1" inputMode="decimal" value={agAlb} onChange={(e) => setAgAlb(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-[#52525B] dark:text-[#A1A1AA]">
                Corrected AG: <strong data-testid="ag-output" className="text-base text-[#0F766E] dark:text-[#14B8A6]">{agResult ? agResult.corrAg : '—'}</strong>
                {agResult && agResult.rawAg !== agResult.corrAg ? ` (raw ${agResult.rawAg})` : ''}
              </span>
              <span className="text-[#52525B] dark:text-[#A1A1AA]">
                Δ/Δ: <strong className="text-[#18181B] dark:text-[#F4F4F5]">{agResult?.ratio ?? '—'}</strong>
              </span>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
              {agResult ? agResult.deltaInterp : 'Enter valid Na+, Cl-, and HCO3- values.'}
            </p>
          </div>
        </article>

        {/* 2. Winter's Formula */}
        <article
          id="calc-winters"
          style={{ breakInside: 'avoid' }}
          className={cn(
            'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
            highlightedItemId === 'calc-winters' ? 'border-[#0F766E] dark:border-[#14B8A6]' : 'border-[#E4E4E7] dark:border-[#27272A]'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Acid-Base
              </div>
              <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Winter&apos;s Formula
              </h2>
            </div>
            <AnkiClozeButton
              id="calc-winters-pearl"
              title="Winter's Formula"
              clozeText="<b>[Acid-Base — Winter's Formula]</b><br>Expected PaCO2 in metabolic acidosis = {{c1::1.5 × [HCO3-] + 8 ± 2}}."
              tags={['BladeAndBoards::IM', 'BladeAndBoards::IM::AcidBase']}
              label="Cloze"
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">HCO3- (mEq/L)</label>
              <input type="number" inputMode="decimal" value={winHco3} onChange={(e) => setWinHco3(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Measured PaCO2</label>
              <input type="number" inputMode="decimal" value={winPaco2} onChange={(e) => setWinPaco2(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
              Expected PaCO2:{' '}
              <strong data-testid="winters-output" className="text-base text-[#0F766E] dark:text-[#14B8A6]">
                {wintersResult ? `${wintersResult.low}–${wintersResult.high} mmHg` : '—'}
              </strong>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
              {wintersResult ? wintersResult.interp : 'Enter HCO3- to compute expected compensation.'}
            </p>
          </div>
        </article>

        {/* 3. Corrected Na+ (Glucose) */}
        <article
          id="calc-cna"
          style={{ breakInside: 'avoid' }}
          className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            Hyperglycemia / DKA
          </div>
          <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Corrected Sodium (Glucose)
          </h2>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Measured Na+</label>
              <input type="number" inputMode="decimal" value={cnaNa} onChange={(e) => setCnaNa(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Glucose (mg/dL)</label>
              <input type="number" inputMode="decimal" value={cnaGluc} onChange={(e) => setCnaGluc(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="font-mono tabular-nums">
              Corrected Na+:{' '}
              <strong data-testid="cna-output" className="text-base text-[#0F766E] dark:text-[#14B8A6]">
                {cnaResult ? `${cnaResult.corr} mEq/L` : '—'}
              </strong>
            </div>
            <p className="mt-1 text-[#52525B] dark:text-[#A1A1AA]">
              {cnaResult
                ? `Using Katz/Hillier factor ${cnaResult.mult} mEq/L per 100 mg/dL glucose > 100. Use corrected Na+ to select 0.9% NS vs 0.45% NS in DKA/HHS.`
                : 'Enter valid Na+ and glucose values.'}
            </p>
          </div>
        </article>

        {/* 4. Corrected Ca2+ (Albumin) */}
        <article
          id="calc-cca"
          style={{ breakInside: 'avoid' }}
          className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            Electrolytes
          </div>
          <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Corrected Calcium (Albumin)
          </h2>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Total Ca2+ (mg/dL)</label>
              <input type="number" step="0.1" inputMode="decimal" value={ccaCa} onChange={(e) => setCcaCa(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Albumin (g/dL)</label>
              <input type="number" step="0.1" inputMode="decimal" value={ccaAlb} onChange={(e) => setCcaAlb(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="font-mono tabular-nums">
              Corrected Ca2+:{' '}
              <strong data-testid="cca-output" className="text-base text-[#0F766E] dark:text-[#14B8A6]">
                {ccaResult ? `${ccaResult.corr} mg/dL` : '—'}
              </strong>
            </div>
            <p className="mt-1 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
              {ccaResult ? ccaResult.interp : 'Formula: Ca + 0.8 × (4.0 − Albumin). Order ionized Ca2+ in critical illness/pH shifts.'}
            </p>
          </div>
        </article>

        {/* 5. FENa & FEUrea */}
        <article
          id="calc-fena"
          style={{ breakInside: 'avoid' }}
          className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Nephrology / AKI
              </div>
              <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                FENa &amp; FEUrea
              </h2>
            </div>
            <AnkiClozeButton
              id="calc-fena-pearl"
              title="FENa vs FEUrea"
              clozeText="<b>[AKI — FENa vs FEUrea]</b><br>If a patient is on loop diuretics, use {{c1::FEUrea}} (&lt; {{c2::35%}} supports prerenal azotemia)."
              tags={['BladeAndBoards::IM', 'BladeAndBoards::IM::Renal']}
              label="Cloze"
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Urine Na</label>
              <input type="number" inputMode="decimal" value={feUna} onChange={(e) => setFeUna(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Plasma Na</label>
              <input type="number" inputMode="decimal" value={fePna} onChange={(e) => setFePna(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Urine Cr</label>
              <input type="number" inputMode="decimal" value={feUcr} onChange={(e) => setFeUcr(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Plasma Cr</label>
              <input type="number" step="0.1" inputMode="decimal" value={fePcr} onChange={(e) => setFePcr(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Urine Urea</label>
              <input type="number" inputMode="decimal" value={feUurea} onChange={(e) => setFeUurea(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Plasma BUN</label>
              <input type="number" inputMode="decimal" value={fePbun} onChange={(e) => setFePbun(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="flex flex-wrap gap-4 font-mono tabular-nums">
              <span>
                FENa:{' '}
                <strong data-testid="fena-output" className="text-[#0F766E] dark:text-[#14B8A6]">
                  {feResult.fena !== null ? `${feResult.fena}%` : '—'}
                </strong>
              </span>
              <span>
                FEUrea:{' '}
                <strong className="text-[#0F766E] dark:text-[#14B8A6]">
                  {feResult.feurea !== null ? `${feResult.feurea}%` : '—'}
                </strong>
              </span>
            </div>
            <p className="mt-1 text-[#52525B] dark:text-[#A1A1AA]">
              Prerenal: FENa &lt; 1% (or FEUrea &lt; 35% if on diuretics). Intrinsic ATN: FENa &gt; 2% / FEUrea &gt; 50%. Always confirm w/ urine microscopy.
            </p>
          </div>
        </article>

        {/* 6. Light's Criteria */}
        <article
          id="calc-lights"
          style={{ breakInside: 'avoid' }}
          className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Pulmonology / Pleural
              </div>
              <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Light&apos;s Criteria
              </h2>
            </div>
            <AnkiClozeButton
              id="calc-lights-pearl"
              title="Light's Criteria"
              clozeText="<b>[Pleural Effusion — Light's Criteria]</b><br>Exudate if ANY 1 of 3: Pleural/Serum Protein &gt; {{c1::0.5}}, Pleural/Serum LDH &gt; {{c1::0.6}}, or Pleural LDH &gt; {{c2::2/3 serum ULN}}."
              tags={['BladeAndBoards::IM', 'BladeAndBoards::IM::Pulm']}
              label="Cloze"
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Pleural Prot</label>
              <input type="number" step="0.1" inputMode="decimal" value={lProtP} onChange={(e) => setLProtP(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Serum Prot</label>
              <input type="number" step="0.1" inputMode="decimal" value={lProtS} onChange={(e) => setLProtS(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">LDH ULN</label>
              <input type="number" inputMode="decimal" value={lLdhUln} onChange={(e) => setLLdhUln(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Pleural LDH</label>
              <input type="number" inputMode="decimal" value={lLdhP} onChange={(e) => setLLdhP(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Serum LDH</label>
              <input type="number" inputMode="decimal" value={lLdhS} onChange={(e) => setLLdhS(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="flex items-baseline justify-between">
              <strong
                data-testid="lights-output"
                className={cn(
                  'font-mono text-sm uppercase',
                  lightsResult?.isExudate
                    ? 'text-[#DC2626] dark:text-[#F87171]'
                    : 'text-[#0F766E] dark:text-[#14B8A6]'
                )}
              >
                {lightsResult ? (lightsResult.isExudate ? 'EXUDATE' : 'TRANSUDATE') : '—'}
              </strong>
              {lightsResult && (
                <span className="font-mono text-[10.5px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                  Prot {lightsResult.protRatio} · LDH {lightsResult.ldhRatio}
                </span>
              )}
            </div>
            <p className="mt-1 text-[#52525B] dark:text-[#A1A1AA]">
              {lightsResult?.isExudate
                ? 'Met >= 1 criterion. Consider infection/empyema, malignancy, PE, autoimmune. Check pleural pH & glucose.'
                : '0 criteria met. Classic transudate: HF, cirrhosis, nephrotic syndrome. If on diuretics & suspect HF, check serum-effusion albumin gradient (> 1.2).'}
            </p>
          </div>
        </article>

        {/* 7. Wells PE / PERC */}
        <article
          id="calc-wells-perc"
          style={{ breakInside: 'avoid' }}
          className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Thromboembolism
              </div>
              <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Wells PE &amp; PERC Rule
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setWellsChecked({});
                setPercChecked({});
              }}
              aria-label="Reset Wells and PERC"
              className="text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5] print:hidden"
            >
              <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-1.5">
            {WELLS_PE_ITEMS.map((item) => {
              const checked = Boolean(wellsChecked[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWellsChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  className={cn(
                    'flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-left text-xs transition-colors duration-150',
                    checked
                      ? 'border-[#0F766E] bg-[#0F766E]/8 text-[#18181B] dark:border-[#14B8A6] dark:bg-[#14B8A6]/12 dark:text-[#F4F4F5]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10.5px] font-semibold tabular-nums">+{item.pts}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span>Wells Score</span>
              <strong data-testid="wells-output" className="text-base text-[#0F766E] dark:text-[#14B8A6]">
                <AnimatedNumber value={wellsScore} decimals={wellsScore % 1 === 0 ? 0 : 1} /> pts
              </strong>
            </div>
            <p className="mt-1 text-[#18181B] dark:text-[#F4F4F5]">
              {wellsScore > 4
                ? 'PE Likely (> 4): Proceed directly to CT Pulmonary Angiography (CTPA).'
                : 'PE Unlikely (<= 4): Check PERC below; if positive, order D-dimer.'}
            </p>
          </div>

          {/* PERC Checklist */}
          <div className="mt-3 border-t border-[#E4E4E7] pt-2.5 dark:border-[#27272A]">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              <span>PERC Rule (Low Pre-Test Only)</span>
              <span className={percAnyPositive ? 'text-[#D97706] dark:text-[#F59E0B]' : 'text-[#0F766E] dark:text-[#14B8A6]'}>
                {percAnyPositive ? 'PERC POSITIVE → D-dimer' : 'ALL 0 → Rule Out'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PERC_ITEMS.map((item) => {
                const checked = Boolean(percChecked[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPercChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    className={cn(
                      'rounded border px-2 py-0.5 text-[10.5px] transition-colors duration-150',
                      checked
                        ? 'border-[#D97706] bg-[#D97706]/10 font-medium text-[#D97706] dark:border-[#F59E0B] dark:text-[#F59E0B]'
                        : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </article>

        {/* 8. CHA2DS2-VASc */}
        <article
          id="calc-chads"
          style={{ breakInside: 'avoid' }}
          className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Cardiology / AFib
              </div>
              <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                CHA2DS2-VASc Score
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setChadsChecked({})}
              aria-label="Reset CHA2DS2-VASc"
              className="text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5] print:hidden"
            >
              <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-1.5">
            {CHA2DS2_ITEMS.map((item) => {
              const checked = Boolean(chadsChecked[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChadsChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  className={cn(
                    'flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-left text-xs transition-colors duration-150',
                    checked
                      ? 'border-[#0F766E] bg-[#0F766E]/8 text-[#18181B] dark:border-[#14B8A6] dark:bg-[#14B8A6]/12 dark:text-[#F4F4F5]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex h-3.5 w-3.5 items-center justify-center rounded border',
                        checked
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'border-[#D4D4D8] dark:border-[#3F3F46]'
                      )}
                    >
                      {checked && <Check strokeWidth={2} className="h-2.5 w-2.5" />}
                    </span>
                    {item.label}
                  </span>
                  <span className="font-mono text-[10.5px] font-semibold tabular-nums">+{item.pts}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span>Total Score</span>
              <strong data-testid="chads-output" className="text-base text-[#0F766E] dark:text-[#14B8A6]">
                <AnimatedNumber value={chadsScore} />
              </strong>
            </div>
            <p className="mt-1 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
              {(!chadsIsFemale && chadsScore >= 2) || (chadsIsFemale && chadsScore >= 3)
                ? 'Recommend oral anticoagulation (DOAC preferred over warfarin unless mechanical valve / mod-severe mitral stenosis).'
                : (!chadsIsFemale && chadsScore === 1) || (chadsIsFemale && chadsScore === 2)
                  ? 'Intermediate risk: consider oral anticoagulation via shared decision-making.'
                  : 'Low stroke risk: generally no oral anticoagulation required.'}
            </p>
          </div>
        </article>
      </div>

      <ClinicalFooter />
    </div>
  );
}
