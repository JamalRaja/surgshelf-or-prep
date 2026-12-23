import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Droplets, RotateCcw } from 'lucide-react';
import {
  ELECTROLYTE_RULES,
  FREE_WATER_CONSTANTS,
  type TbwSexGroup,
} from '../data/imFluidsLytes';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { ImMobileSwitcher } from '../components/layout/ImMobileSwitcher';

function parsePositive(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const inputClass =
  'h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 font-mono text-xs tabular-nums text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]';

export default function ImFluidsLytesPage() {
  const [searchParams] = useSearchParams();
  const highlightedItemId = searchParams.get('item');

  // 4-2-1 Maintenance Fluids Calculator
  const [maintWeight, setMaintWeight] = useState('70');

  // Free Water Deficit Calculator
  const [fwdWeight, setFwdWeight] = useState('70');
  const [fwdSerumNa, setFwdSerumNa] = useState('152');
  const [fwdTargetNa, setFwdTargetNa] = useState('140');
  const [fwdSexGroup, setFwdSexGroup] = useState<TbwSexGroup>('male');

  // K+ Repletion Quick Estimator
  const [kCurrent, setKCurrent] = useState('3.1');
  const [kTarget, setKTarget] = useState('4.0');

  useEffect(() => {
    if (!highlightedItemId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId]);

  const maintResult = useMemo(() => {
    const wt = parsePositive(maintWeight);
    if (wt === null) return null;
    const first10 = Math.min(wt, 10) * 4;
    const next10 = Math.min(Math.max(wt - 10, 0), 10) * 2;
    const rem = Math.max(wt - 20, 0) * 1;
    const mlPerHr = Math.round((first10 + next10 + rem) * 10) / 10;
    const mlPerDay = Math.round(mlPerHr * 24);
    return { mlPerHr, mlPerDay };
  }, [maintWeight]);

  const fwdResult = useMemo(() => {
    const wt = parsePositive(fwdWeight);
    const na = parsePositive(fwdSerumNa);
    const target = parsePositive(fwdTargetNa);
    if (wt === null || na === null || target === null || na <= target) return null;
    const factor = FREE_WATER_CONSTANTS.find((c) => c.id === fwdSexGroup)?.factor ?? 0.6;
    const tbw = factor * wt;
    const deficitL = tbw * (na / target - 1);
    const rounded = Math.round(deficitL * 100) / 100;
    const over48hMlHr = Math.round((deficitL * 1000) / 48);
    return { tbw: Math.round(tbw * 10) / 10, deficitL: rounded, over48hMlHr };
  }, [fwdWeight, fwdSerumNa, fwdTargetNa, fwdSexGroup]);

  const kResult = useMemo(() => {
    const cur = parsePositive(kCurrent);
    const tgt = parsePositive(kTarget);
    if (cur === null || tgt === null || tgt <= cur) return null;
    const delta = tgt - cur;
    const estMeq = Math.round((delta / 0.1) * 10);
    return { delta: Math.round(delta * 10) / 10, estMeq };
  }, [kCurrent, kTarget]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <ImMobileSwitcher />

      <PageHeader
        eyebrow="INTERNAL MEDICINE · FLUIDS & ELECTROLYTES"
        title="Fluids & Electrolyte Repletion"
        subtitle="Tabular-nums calculators for 4–2–1 maintenance, Free Water Deficit, and K+ repletion alongside oral vs. IV cautions and telemetry thresholds."
        printable
      />

      {/* Calculators Grid */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* 1. 4-2-1 Maintenance Fluids */}
        <article
          id="calc-421"
          style={{ breakInside: 'avoid' }}
          className={cn(
            'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
            highlightedItemId === 'calc-421'
              ? 'border-[#0F766E] dark:border-[#14B8A6]'
              : 'border-[#E4E4E7] dark:border-[#27272A]'
          )}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                <Droplets strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>4–2–1 Rule</span>
              </span>
              <button
                type="button"
                onClick={() => setMaintWeight('')}
                aria-label="Reset 4-2-1 calculator"
                className="text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5] print:hidden"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
              </button>
            </div>
            <h2 className="mt-1 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Maintenance IV Fluids
            </h2>

            <div className="mt-3">
              <label
                htmlFor="maint-weight"
                className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
              >
                Weight (kg)
              </label>
              <input
                id="maint-weight"
                data-testid="maint-weight-input"
                type="number"
                inputMode="decimal"
                min="0"
                value={maintWeight}
                onChange={(e) => setMaintWeight(e.target.value)}
                placeholder="e.g. 70"
                className={inputClass}
              />
            </div>

            <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Hourly Rate
                </span>
                <span
                  data-testid="maint-rate-output"
                  className="font-mono text-xl font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]"
                >
                  {maintResult ? `${maintResult.mlPerHr} mL/h` : '—'}
                </span>
              </div>
              <div className="mt-1 flex items-baseline justify-between text-xs text-[#52525B] dark:text-[#A1A1AA]">
                <span>24-Hour Total</span>
                <span className="font-mono tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                  {maintResult ? `${maintResult.mlPerDay} mL/day` : '—'}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            4 mL/kg (first 10 kg) + 2 mL/kg (next 10 kg) + 1 mL/kg (each kg &gt; 20). Shortcut for adults &gt; 20 kg: <span className="font-mono text-[#18181B] dark:text-[#F4F4F5]">wt (kg) + 40</span>.
          </p>
        </article>

        {/* 2. Free Water Deficit */}
        <article
          id="calc-fwd"
          style={{ breakInside: 'avoid' }}
          className={cn(
            'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
            highlightedItemId === 'calc-fwd'
              ? 'border-[#0F766E] dark:border-[#14B8A6]'
              : 'border-[#E4E4E7] dark:border-[#27272A]'
          )}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Hypernatremia
              </span>
              <button
                type="button"
                onClick={() => {
                  setFwdWeight('');
                  setFwdSerumNa('');
                }}
                aria-label="Reset free water deficit calculator"
                className="text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5] print:hidden"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
              </button>
            </div>
            <h2 className="mt-1 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Free Water Deficit
            </h2>

            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="fwd-wt" className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                    Wt (kg)
                  </label>
                  <input
                    id="fwd-wt"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={fwdWeight}
                    onChange={(e) => setFwdWeight(e.target.value)}
                    placeholder="70"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="fwd-na" className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                    Serum Na
                  </label>
                  <input
                    id="fwd-na"
                    data-testid="fwd-na-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={fwdSerumNa}
                    onChange={(e) => setFwdSerumNa(e.target.value)}
                    placeholder="152"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="fwd-target" className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                    Goal Na
                  </label>
                  <input
                    id="fwd-target"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={fwdTargetNa}
                    onChange={(e) => setFwdTargetNa(e.target.value)}
                    placeholder="140"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1 print:hidden">
                {FREE_WATER_CONSTANTS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFwdSexGroup(c.id)}
                    className={cn(
                      'rounded border px-2 py-1 font-mono text-[10px] transition-colors duration-150',
                      fwdSexGroup === c.id
                        ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                        : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                    )}
                  >
                    {c.label} ({c.factor})
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Water Deficit
                </span>
                <span
                  data-testid="fwd-deficit-output"
                  className="font-mono text-xl font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]"
                >
                  {fwdResult ? `${fwdResult.deficitL} L` : '—'}
                </span>
              </div>
              <div className="mt-1 flex items-baseline justify-between text-xs text-[#52525B] dark:text-[#A1A1AA]">
                <span>Over 48h (excl. ongoing loss)</span>
                <span className="font-mono tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                  {fwdResult ? `~${fwdResult.over48hMlHr} mL/h` : '—'}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Max correction in chronic hypernatremia: <span className="font-mono text-[#18181B] dark:text-[#F4F4F5]">&lt;= 8–10 mEq/L per 24h</span> to prevent cerebral edema.
          </p>
        </article>

        {/* 3. K+ Repletion Quick Estimator */}
        <article
          id="calc-k-replete"
          style={{ breakInside: 'avoid' }}
          className={cn(
            'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
            highlightedItemId === 'calc-k-replete'
              ? 'border-[#0F766E] dark:border-[#14B8A6]'
              : 'border-[#E4E4E7] dark:border-[#27272A]'
          )}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Rule of Thumb
              </span>
              <button
                type="button"
                onClick={() => setKCurrent('')}
                aria-label="Reset K+ estimator"
                className="text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5] print:hidden"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
              </button>
            </div>
            <h2 className="mt-1 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              K+ Repletion Estimator
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="k-cur" className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                  Current K+
                </label>
                <input
                  id="k-cur"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  value={kCurrent}
                  onChange={(e) => setKCurrent(e.target.value)}
                  placeholder="3.1"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="k-tgt" className="mb-1 block font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                  Goal K+
                </label>
                <input
                  id="k-tgt"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  value={kTarget}
                  onChange={(e) => setKTarget(e.target.value)}
                  placeholder="4.0"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Est. KCl Dose
                </span>
                <span
                  data-testid="k-est-output"
                  className="font-mono text-xl font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]"
                >
                  {kResult ? `~${kResult.estMeq} mEq` : '—'}
                </span>
              </div>
              <div className="mt-1 flex items-baseline justify-between text-xs text-[#52525B] dark:text-[#A1A1AA]">
                <span>Delta</span>
                <span className="font-mono tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                  {kResult ? `+${kResult.delta} mEq/L` : '—'}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Split large doses &amp; recheck BMP q4–6h. Reduce dose 50% in AKI/CKD. Always check Mg2+ concurrently.
          </p>
        </article>
      </section>

      {/* Electrolyte Repletion Rules Table */}
      <section className="space-y-3">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            Oral vs. IV Cautions &amp; Telemetry Thresholds
          </div>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            Inpatient K+, Mg2+, and Phos Repletion Matrix
          </h2>
        </div>

        <div className="space-y-3">
          {ELECTROLYTE_RULES.map((rule) => (
            <article
              key={rule.id}
              id={rule.id}
              style={{ breakInside: 'avoid' }}
              className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {rule.ion}
                  </h3>
                  <span className="font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                    Normal: {rule.normalRange}
                  </span>
                </div>
                <span className="rounded border border-[#DC2626]/30 bg-[#DC2626]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#DC2626] dark:border-[#EF4444]/30 dark:bg-[#EF4444]/15 dark:text-[#F87171]">
                  Tele: {rule.telemetryThreshold}
                </span>
              </div>

              <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                    Oral (Preferred When Safe)
                  </div>
                  <p className="mt-1 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {rule.oralOption}
                  </p>
                </div>
                <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    IV Option &amp; Max Rate
                  </div>
                  <p className="mt-1 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {rule.ivOption}
                  </p>
                  <p className="mt-1 font-mono text-[10.5px] text-[#DC2626] dark:text-[#F87171]">
                    {rule.maxRateWarning}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 text-xs sm:flex-row sm:items-start sm:justify-between">
                <p className="text-[#52525B] dark:text-[#A1A1AA]">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                    Rule of Thumb:{' '}
                  </span>
                  {rule.ruleOfThumb}
                </p>
              </div>

              <div className="mt-2.5 flex items-start gap-2 rounded border border-[#D97706]/35 bg-[#D97706]/5 px-3 py-2 text-xs dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10">
                <AlertTriangle
                  strokeWidth={1.5}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706] dark:text-[#F59E0B]"
                />
                <span className="leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                  {rule.clinicalTrap}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ClinicalFooter />
    </div>
  );
}
