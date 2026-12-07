import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '../../lib/cn';

interface SicuCalculatorsProps {
  highlightedId?: string | null;
}

function parsePositive(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function parseNonNegative(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

const RULE_OF_9S = [
  { label: 'Head 9%', pct: 9 },
  { label: 'Arm 9%', pct: 9 },
  { label: 'Ant Trunk 18%', pct: 18 },
  { label: 'Post Trunk 18%', pct: 18 },
  { label: 'Leg 18%', pct: 18 },
  { label: 'Perineum 1%', pct: 1 },
] as const;

const EYE_OPTS = [
  { score: 4, label: '4 · Spontaneous' },
  { score: 3, label: '3 · To Voice' },
  { score: 2, label: '2 · To Pain' },
  { score: 1, label: '1 · None' },
];

const VERBAL_OPTS = [
  { score: 5, label: '5 · Oriented' },
  { score: 4, label: '4 · Confused' },
  { score: 3, label: '3 · Words' },
  { score: 2, label: '2 · Sounds' },
  { score: 1, label: '1 · None' },
];

const MOTOR_OPTS = [
  { score: 6, label: '6 · Obeys' },
  { score: 5, label: '5 · Localizes' },
  { score: 4, label: '4 · Withdraws' },
  { score: 3, label: '3 · Flexion' },
  { score: 2, label: '2 · Extension' },
  { score: 1, label: '1 · None' },
];

const inputClass =
  'h-8 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 font-mono text-xs tabular-nums text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]';

function CalcCard({
  id,
  title,
  subtitle,
  highlighted,
  onReset,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  highlighted: boolean;
  onReset: () => void;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 transition-colors duration-150 dark:bg-[#111113]',
        highlighted
          ? 'border-[#0F766E] dark:border-[#14B8A6]'
          : 'border-[#E4E4E7] dark:border-[#27272A]'
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              {title}
            </h3>
            <p className="mt-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            aria-label={`Reset ${title}`}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
          >
            <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-3.5 space-y-3">{children}</div>
      </div>
    </section>
  );
}

export function SicuCalculators({ highlightedId }: SicuCalculatorsProps) {
  // 1. Parkland Burn Resuscitation
  const [burnKg, setBurnKg] = useState('70');
  const [burnTbsa, setBurnTbsa] = useState('36');

  // 2. Glasgow Coma Scale
  const [gcsEye, setGcsEye] = useState(4);
  const [gcsVerbal, setGcsVerbal] = useState(5);
  const [gcsIntubated, setGcsIntubated] = useState(false);
  const [gcsMotor, setGcsMotor] = useState(6);

  // 3. IBW & ARDSNet Tidal Volume
  const [ibwSex, setIbwSex] = useState<'M' | 'F'>('M');
  const [ibwUnit, setIbwUnit] = useState<'cm' | 'ftin'>('cm');
  const [ibwCm, setIbwCm] = useState('175');
  const [ibwFt, setIbwFt] = useState('5');
  const [ibwIn, setIbwIn] = useState('9');

  // 4. P/F Ratio
  const [pao2, setPao2] = useState('75');
  const [fio2, setFio2] = useState('60');

  // 5. Anion Gap, Corrected AG & Winter's Formula
  const [agNa, setAgNa] = useState('138');
  const [agCl, setAgCl] = useState('100');
  const [agHco3, setAgHco3] = useState('16');
  const [agAlb, setAgAlb] = useState('4.0');

  // 6. Corrected Calcium & Corrected Sodium
  const [corrCa, setCorrCa] = useState('7.8');
  const [corrAlb, setCorrAlb] = useState('2.5');
  const [corrNa, setCorrNa] = useState('130');
  const [corrGlu, setCorrGlu] = useState('450');

  // 7. Shock Index & MAP
  const [siHr, setSiHr] = useState('112');
  const [siSbp, setSiSbp] = useState('96');
  const [siDbp, setSiDbp] = useState('58');

  useEffect(() => {
    if (!highlightedId) return;
    const el = document.getElementById(highlightedId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedId]);

  // --- Computed: 1. Parkland ---
  const pKg = parsePositive(burnKg);
  const pTbsaRaw = parsePositive(burnTbsa);
  const pTbsa = pTbsaRaw !== null ? Math.min(100, pTbsaRaw) : null;
  const parklandTotal = pKg !== null && pTbsa !== null ? Math.round(4 * pKg * pTbsa) : null;
  const parklandFirst8 = parklandTotal !== null ? Math.round(parklandTotal / 2 / 8) : null;
  const parklandNext16 = parklandTotal !== null ? Math.round(parklandTotal / 2 / 16) : null;

  // --- Computed: 2. GCS ---
  const gcsEffectiveVerbal = gcsIntubated ? 1 : gcsVerbal;
  const gcsTotal = gcsEye + gcsEffectiveVerbal + gcsMotor;
  const gcsDisplay = `${gcsTotal}${gcsIntubated ? 'T' : ''}`;

  // --- Computed: 3. IBW & ARDSNet TV ---
  const totalInches =
    ibwUnit === 'cm'
      ? (() => {
          const cm = parsePositive(ibwCm);
          return cm !== null ? cm / 2.54 : null;
        })()
      : (() => {
          const ft = parseNonNegative(ibwFt);
          const inches = parseNonNegative(ibwIn);
          if (ft === null && inches === null) return null;
          const total = (ft ?? 0) * 12 + (inches ?? 0);
          return total > 0 ? total : null;
        })();

  const ibwKg =
    totalInches !== null
      ? Math.max(20, (ibwSex === 'M' ? 50 : 45.5) + 2.3 * (totalInches - 60))
      : null;
  const tv6 = ibwKg !== null ? Math.round(ibwKg * 6) : null;
  const tv8 = ibwKg !== null ? Math.round(ibwKg * 8) : null;

  // --- Computed: 4. P/F Ratio ---
  const pfPao2 = parsePositive(pao2);
  const pfFio2Raw = parsePositive(fio2);
  const pfFio2Frac =
    pfFio2Raw !== null ? (pfFio2Raw > 1 ? Math.min(1, pfFio2Raw / 100) : Math.min(1, pfFio2Raw)) : null;
  const pfRatio =
    pfPao2 !== null && pfFio2Frac !== null && pfFio2Frac > 0
      ? Math.round(pfPao2 / pfFio2Frac)
      : null;

  // --- Computed: 5. AG & Winter's ---
  const nNa = parsePositive(agNa);
  const nCl = parsePositive(agCl);
  const nHco3 = parsePositive(agHco3);
  const nAlb = agAlb.trim() === '' ? 4.0 : parseNonNegative(agAlb);
  const anionGap =
    nNa !== null && nCl !== null && nHco3 !== null ? nNa - (nCl + nHco3) : null;
  const correctedAg =
    anionGap !== null && nAlb !== null ? anionGap + 2.5 * (4.0 - nAlb) : null;
  const wintersMid = nHco3 !== null ? 1.5 * nHco3 + 8 : null;

  // --- Computed: 6. Corrected Ca & Na ---
  const vCa = parsePositive(corrCa);
  const vAlb = parseNonNegative(corrAlb);
  const correctedCa = vCa !== null && vAlb !== null ? vCa + 0.8 * (4.0 - vAlb) : null;

  const vNa = parsePositive(corrNa);
  const vGlu = parsePositive(corrGlu);
  const naFactor = vGlu !== null && vGlu > 400 ? 0.024 : 0.016;
  const correctedNa =
    vNa !== null && vGlu !== null ? vNa + naFactor * (vGlu - 100) : null;

  // --- Computed: 7. Shock Index & MAP ---
  const vHr = parsePositive(siHr);
  const vSbp = parsePositive(siSbp);
  const vDbp = parsePositive(siDbp);
  const mapVal = vSbp !== null && vDbp !== null ? Math.round((vSbp + 2 * vDbp) / 3) : null;
  const shockIndex = vHr !== null && vSbp !== null && vSbp > 0 ? vHr / vSbp : null;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* 1. Parkland Burn Resuscitation */}
      <CalcCard
        id="calc-parkland"
        title="Parkland Burn Resuscitation"
        subtitle="4 mL × kg × %TBSA Lactated Ringer's"
        highlighted={highlightedId === 'calc-parkland'}
        onReset={() => {
          setBurnKg('');
          setBurnTbsa('');
        }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Weight (kg)
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={burnKg}
              onChange={(e) => setBurnKg(e.target.value)}
              placeholder="70"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Burn %TBSA
            </label>
            <input
              type="number"
              min="0"
              max="100"
              inputMode="decimal"
              value={burnTbsa}
              onChange={(e) => setBurnTbsa(e.target.value)}
              placeholder="36"
              className={inputClass}
            />
          </div>
        </div>

        {/* Rule of 9s Quick-Add Tap Chips */}
        <div>
          <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Rule of 9s Quick-Add
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RULE_OF_9S.map((part) => (
              <button
                key={part.label}
                type="button"
                onClick={() => {
                  const current = parseNonNegative(burnTbsa) ?? 0;
                  setBurnTbsa(String(Math.min(100, current + part.pct)));
                }}
                className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
              >
                +{part.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FAFAFA] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#09090B]">
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              24h Total
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
              {parklandTotal !== null ? `${parklandTotal.toLocaleString()} mL` : '—'}
            </div>
          </div>
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#0F766E] dark:text-[#14B8A6]">
              First 8h
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
              {parklandFirst8 !== null ? `${parklandFirst8} mL/hr` : '—'}
            </div>
          </div>
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Next 16h
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
              {parklandNext16 !== null ? `${parklandNext16} mL/hr` : '—'}
            </div>
          </div>
        </div>
        <p className="text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
          First 8h clock starts from <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">time of burn</span>, not ED arrival. Titrate LR to UOP 0.5 mL/kg/hr (1.0 in electrical burns).
        </p>
      </CalcCard>

      {/* 2. Glasgow Coma Scale (GCS) */}
      <CalcCard
        id="calc-gcs"
        title="Glasgow Coma Scale (GCS)"
        subtitle="Eye (1–4) + Verbal (1–5 / T) + Motor (1–6)"
        highlighted={highlightedId === 'calc-gcs'}
        onReset={() => {
          setGcsEye(4);
          setGcsVerbal(5);
          setGcsIntubated(false);
          setGcsMotor(6);
        }}
      >
        <div className="space-y-2.5">
          <div>
            <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Eye Opening
            </div>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
              {EYE_OPTS.map((o) => (
                <button
                  key={o.score}
                  type="button"
                  onClick={() => setGcsEye(o.score)}
                  className={cn(
                    'rounded border px-2 py-1 text-left font-mono text-[10px] transition-colors duration-150',
                    gcsEye === o.score
                      ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Verbal Response
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                <input
                  type="checkbox"
                  checked={gcsIntubated}
                  onChange={(e) => setGcsIntubated(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#0F766E] dark:accent-[#14B8A6]"
                />
                <span>Intubated (T)</span>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-5">
              {VERBAL_OPTS.map((o) => (
                <button
                  key={o.score}
                  type="button"
                  disabled={gcsIntubated}
                  onClick={() => setGcsVerbal(o.score)}
                  className={cn(
                    'rounded border px-2 py-1 text-left font-mono text-[10px] transition-colors duration-150 disabled:opacity-40',
                    !gcsIntubated && gcsVerbal === o.score
                      ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Motor Response
            </div>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {MOTOR_OPTS.map((o) => (
                <button
                  key={o.score}
                  type="button"
                  onClick={() => setGcsMotor(o.score)}
                  className={cn(
                    'rounded border px-2 py-1 text-left font-mono text-[10px] transition-colors duration-150',
                    gcsMotor === o.score
                      ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className={cn(
            'flex items-center justify-between rounded-md border px-3 py-2.5',
            gcsTotal <= 8
              ? 'border-l-[3px] border-[#E4E4E7] border-l-[#DC2626] bg-[#DC2626]/[0.05] dark:border-[#27272A] dark:border-l-[#EF4444]'
              : gcsTotal <= 12
                ? 'border-l-[3px] border-[#E4E4E7] border-l-[#D97706] bg-[#D97706]/[0.05] dark:border-[#27272A] dark:border-l-[#F59E0B]'
                : 'border-l-[3px] border-[#E4E4E7] border-l-[#059669] bg-[#FAFAFA] dark:border-[#27272A] dark:border-l-[#10B981] dark:bg-[#09090B]'
          )}
        >
          <div>
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Total GCS (E{gcsEye}V{gcsIntubated ? 'T' : gcsVerbal}M{gcsMotor})
            </div>
            <div className="font-mono text-base font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
              {gcsDisplay}
            </div>
          </div>
          <span
            className={cn(
              'font-mono text-[11px] font-semibold',
              gcsTotal <= 8
                ? 'text-[#DC2626] dark:text-[#EF4444]'
                : gcsTotal <= 12
                  ? 'text-[#D97706] dark:text-[#F59E0B]'
                  : 'text-[#059669] dark:text-[#10B981]'
            )}
          >
            {gcsTotal <= 8
              ? 'GCS <= 8: Protect Airway / Intubate'
              : gcsTotal <= 12
                ? 'Moderate TBI (9–12)'
                : 'Mild / Intact (13–15)'}
          </span>
        </div>
      </CalcCard>

      {/* 3. IBW & ARDSNet Tidal Volume */}
      <CalcCard
        id="calc-ibw"
        title="IBW & ARDSNet Tidal Volume"
        subtitle="Devine Formula · 6 mL/kg ARDS Goal"
        highlighted={highlightedId === 'calc-ibw'}
        onReset={() => {
          setIbwCm('');
          setIbwFt('');
          setIbwIn('');
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-md border border-[#E4E4E7] p-0.5 dark:border-[#27272A]">
            {(['M', 'F'] as const).map((sex) => (
              <button
                key={sex}
                type="button"
                onClick={() => setIbwSex(sex)}
                className={cn(
                  'rounded px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150',
                  ibwSex === sex
                    ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#09090B]'
                    : 'text-[#52525B] dark:text-[#A1A1AA]'
                )}
              >
                {sex === 'M' ? 'Male' : 'Female'}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-md border border-[#E4E4E7] p-0.5 dark:border-[#27272A]">
            {(['cm', 'ftin'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setIbwUnit(u)}
                className={cn(
                  'rounded px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150',
                  ibwUnit === u
                    ? 'bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#09090B]'
                    : 'text-[#52525B] dark:text-[#A1A1AA]'
                )}
              >
                {u === 'cm' ? 'cm' : 'ft / in'}
              </button>
            ))}
          </div>
        </div>

        {ibwUnit === 'cm' ? (
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Height (cm)
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={ibwCm}
              onChange={(e) => setIbwCm(e.target.value)}
              placeholder="175"
              className={inputClass}
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Feet
              </label>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={ibwFt}
                onChange={(e) => setIbwFt(e.target.value)}
                placeholder="5"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Inches
              </label>
              <input
                type="number"
                min="0"
                max="11"
                inputMode="decimal"
                value={ibwIn}
                onChange={(e) => setIbwIn(e.target.value)}
                placeholder="9"
                className={inputClass}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 divide-x divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FAFAFA] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#09090B]">
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              IBW
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
              {ibwKg !== null ? `${ibwKg.toFixed(1)} kg` : '—'}
            </div>
          </div>
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#0F766E] dark:text-[#14B8A6]">
              6 mL/kg Goal
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
              {tv6 !== null ? `${tv6} mL` : '—'}
            </div>
          </div>
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              8 mL/kg Max
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
              {tv8 !== null ? `${tv8} mL` : '—'}
            </div>
          </div>
        </div>
      </CalcCard>

      {/* 4. P/F Ratio (PaO2 / FiO2) */}
      <CalcCard
        id="calc-pf"
        title="P/F Ratio (PaO2 / FiO2)"
        subtitle="Berlin ARDS Severity · Accepts % (60) or decimal (0.60)"
        highlighted={highlightedId === 'calc-pf'}
        onReset={() => {
          setPao2('');
          setFio2('');
        }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              PaO2 (mmHg)
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={pao2}
              onChange={(e) => setPao2(e.target.value)}
              placeholder="75"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              FiO2 (% or 0.21–1.0)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={fio2}
              onChange={(e) => setFio2(e.target.value)}
              placeholder="60"
              className={inputClass}
            />
          </div>
        </div>

        <div
          className={cn(
            'flex items-center justify-between rounded-md border px-3 py-2.5',
            pfRatio === null
              ? 'border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]'
              : pfRatio < 100
                ? 'border-l-[3px] border-[#E4E4E7] border-l-[#DC2626] bg-[#DC2626]/[0.05] dark:border-[#27272A] dark:border-l-[#EF4444]'
                : pfRatio <= 300
                  ? 'border-l-[3px] border-[#E4E4E7] border-l-[#D97706] bg-[#D97706]/[0.05] dark:border-[#27272A] dark:border-l-[#F59E0B]'
                  : 'border-l-[3px] border-[#E4E4E7] border-l-[#059669] bg-[#FAFAFA] dark:border-[#27272A] dark:border-l-[#10B981] dark:bg-[#09090B]'
          )}
        >
          <div>
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              P/F Ratio
            </div>
            <div className="font-mono text-base font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
              {pfRatio !== null ? pfRatio : '—'}
            </div>
          </div>
          <span
            className={cn(
              'font-mono text-[11px] font-semibold',
              pfRatio === null
                ? 'text-[#52525B] dark:text-[#A1A1AA]'
                : pfRatio < 100
                  ? 'text-[#DC2626] dark:text-[#EF4444]'
                  : pfRatio <= 300
                    ? 'text-[#D97706] dark:text-[#F59E0B]'
                    : 'text-[#059669] dark:text-[#10B981]'
            )}
          >
            {pfRatio === null
              ? 'Enter PaO2 & FiO2'
              : pfRatio < 100
                ? 'Severe ARDS (< 100)'
                : pfRatio < 200
                  ? 'Moderate ARDS (100–200)'
                  : pfRatio <= 300
                    ? 'Mild ARDS (200–300)'
                    : 'Normal Oxygenation (> 300)'}
          </span>
        </div>
      </CalcCard>

      {/* 5. Anion Gap, Corrected AG & Winter's Formula */}
      <CalcCard
        id="calc-ag"
        title="Anion Gap, Corrected AG & Winter's"
        subtitle="AG + 2.5(4 − Alb) · Expected PaCO2 = 1.5(HCO3) + 8 ± 2"
        highlighted={highlightedId === 'calc-ag'}
        onReset={() => {
          setAgNa('');
          setAgCl('');
          setAgHco3('');
          setAgAlb('4.0');
        }}
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Na
            </label>
            <input
              type="number"
              inputMode="decimal"
              value={agNa}
              onChange={(e) => setAgNa(e.target.value)}
              placeholder="138"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Cl
            </label>
            <input
              type="number"
              inputMode="decimal"
              value={agCl}
              onChange={(e) => setAgCl(e.target.value)}
              placeholder="100"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              HCO3
            </label>
            <input
              type="number"
              inputMode="decimal"
              value={agHco3}
              onChange={(e) => setAgHco3(e.target.value)}
              placeholder="16"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Albumin
            </label>
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              value={agAlb}
              onChange={(e) => setAgAlb(e.target.value)}
              placeholder="4.0"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FAFAFA] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#09090B]">
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Anion Gap
            </div>
            <div
              className={cn(
                'mt-0.5 font-mono text-sm font-semibold tabular-nums',
                anionGap !== null && anionGap > 12
                  ? 'text-[#DC2626] dark:text-[#EF4444]'
                  : 'text-[#18181B] dark:text-[#F4F4F5]'
              )}
            >
              {anionGap !== null ? anionGap.toFixed(1) : '—'}
            </div>
          </div>
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Corr. AG
            </div>
            <div
              className={cn(
                'mt-0.5 font-mono text-sm font-semibold tabular-nums',
                correctedAg !== null && correctedAg > 12
                  ? 'text-[#DC2626] dark:text-[#EF4444]'
                  : 'text-[#059669] dark:text-[#10B981]'
              )}
            >
              {correctedAg !== null ? correctedAg.toFixed(1) : '—'}
            </div>
          </div>
          <div className="p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Winter&apos;s PaCO2
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
              {wintersMid !== null
                ? `${Math.round(wintersMid - 2)}–${Math.round(wintersMid + 2)}`
                : '—'}
            </div>
          </div>
        </div>
      </CalcCard>

      {/* 6. Corrected Calcium & Corrected Sodium */}
      <CalcCard
        id="calc-corr"
        title="Corrected Calcium & Corrected Sodium"
        subtitle="Ca + 0.8(4 − Alb) · Na + 0.016/0.024(Glu − 100)"
        highlighted={highlightedId === 'calc-corr'}
        onReset={() => {
          setCorrCa('');
          setCorrAlb('');
          setCorrNa('');
          setCorrGlu('');
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Calcium */}
          <div className="space-y-2 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                  Ca (mg/dL)
                </label>
                <input
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  value={corrCa}
                  onChange={(e) => setCorrCa(e.target.value)}
                  placeholder="7.8"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                  Alb (g/dL)
                </label>
                <input
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  value={corrAlb}
                  onChange={(e) => setCorrAlb(e.target.value)}
                  placeholder="2.5"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#E4E4E7] pt-2 dark:border-[#27272A]">
              <span className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                Corr. Ca
              </span>
              <span
                className={cn(
                  'font-mono text-sm font-semibold tabular-nums',
                  correctedCa !== null && (correctedCa < 8.5 || correctedCa > 10.5)
                    ? 'text-[#D97706] dark:text-[#F59E0B]'
                    : 'text-[#18181B] dark:text-[#F4F4F5]'
                )}
              >
                {correctedCa !== null ? `${correctedCa.toFixed(2)} mg/dL` : '—'}
              </span>
            </div>
          </div>

          {/* Sodium */}
          <div className="space-y-2 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                  Na (mEq/L)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={corrNa}
                  onChange={(e) => setCorrNa(e.target.value)}
                  placeholder="130"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                  Glucose
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={corrGlu}
                  onChange={(e) => setCorrGlu(e.target.value)}
                  placeholder="450"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#E4E4E7] pt-2 dark:border-[#27272A]">
              <span className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                Corr. Na ({naFactor})
              </span>
              <span
                className={cn(
                  'font-mono text-sm font-semibold tabular-nums',
                  correctedNa !== null && (correctedNa < 135 || correctedNa > 145)
                    ? 'text-[#D97706] dark:text-[#F59E0B]'
                    : 'text-[#18181B] dark:text-[#F4F4F5]'
                )}
              >
                {correctedNa !== null ? `${correctedNa.toFixed(1)} mEq/L` : '—'}
              </span>
            </div>
          </div>
        </div>
      </CalcCard>

      {/* 7. Shock Index & MAP */}
      <CalcCard
        id="calc-shock"
        title="Shock Index & MAP"
        subtitle="MAP = (SBP + 2×DBP)/3 · SI = HR / SBP"
        highlighted={highlightedId === 'calc-shock'}
        onReset={() => {
          setSiHr('');
          setSiSbp('');
          setSiDbp('');
        }}
      >
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              HR (bpm)
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={siHr}
              onChange={(e) => setSiHr(e.target.value)}
              placeholder="112"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              SBP (mmHg)
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={siSbp}
              onChange={(e) => setSiSbp(e.target.value)}
              placeholder="96"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              DBP (mmHg)
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={siDbp}
              onChange={(e) => setSiDbp(e.target.value)}
              placeholder="58"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div
            className={cn(
              'rounded-md border p-2.5',
              mapVal !== null && mapVal < 65
                ? 'border-l-[3px] border-[#E4E4E7] border-l-[#DC2626] bg-[#DC2626]/[0.05] dark:border-[#27272A] dark:border-l-[#EF4444]'
                : 'border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]'
            )}
          >
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              MAP
            </div>
            <div className="mt-0.5 flex items-baseline justify-between gap-1">
              <span className="font-mono text-sm font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                {mapVal !== null ? `${mapVal} mmHg` : '—'}
              </span>
              {mapVal !== null && mapVal < 65 && (
                <span className="font-mono text-[10px] font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  &lt; 65 LOW
                </span>
              )}
            </div>
          </div>

          <div
            className={cn(
              'rounded-md border p-2.5',
              shockIndex !== null && shockIndex >= 0.9
                ? 'border-l-[3px] border-[#E4E4E7] border-l-[#DC2626] bg-[#DC2626]/[0.05] dark:border-[#27272A] dark:border-l-[#EF4444]'
                : shockIndex !== null && shockIndex >= 0.7
                  ? 'border-l-[3px] border-[#E4E4E7] border-l-[#D97706] bg-[#D97706]/[0.05] dark:border-[#27272A] dark:border-l-[#F59E0B]'
                  : 'border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]'
            )}
          >
            <div className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
              Shock Index
            </div>
            <div className="mt-0.5 flex items-baseline justify-between gap-1">
              <span className="font-mono text-sm font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                {shockIndex !== null ? shockIndex.toFixed(2) : '—'}
              </span>
              {shockIndex !== null && (
                <span
                  className={cn(
                    'font-mono text-[10px] font-semibold',
                    shockIndex >= 0.9
                      ? 'text-[#DC2626] dark:text-[#EF4444]'
                      : shockIndex >= 0.7
                        ? 'text-[#D97706] dark:text-[#F59E0B]'
                        : 'text-[#059669] dark:text-[#10B981]'
                  )}
                >
                  {shockIndex >= 0.9
                    ? '>= 0.9 OCCULT SHOCK'
                    : shockIndex >= 0.7
                      ? 'BORDERLINE'
                      : 'NORMAL'}
                </span>
              )}
            </div>
          </div>
        </div>
      </CalcCard>
    </div>
  );
}
