import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  AAA_REPAIR_TRIGGERS,
  AAA_SURVEILLANCE_ROWS,
  CAROTID_NASCET_ROWS,
  EVAR_ENDOLEAKS,
  RUTHERFORD_ALI_ROWS,
} from '../../data/vascular';
import { cn } from '../../lib/cn';

function parsePositive(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const inputClass =
  'h-8 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 font-mono text-xs tabular-nums text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]';

// SVS WIfI Consensus 1-Year Amputation Risk Clinical Stage (1=VL, 2=L, 3=M, 4=H)
// Indexed as [wound][ischemia][infection] per Mills et al., J Vasc Surg 2014
const WIFI_AMPUTATION_STAGE: number[][][] = [
  // W=0 (No ulcer / rest pain only)
  [
    [1, 1, 2, 3], // I=0
    [1, 1, 2, 3], // I=1
    [2, 2, 3, 4], // I=2
    [3, 3, 4, 4], // I=3
  ],
  // W=1 (Small shallow ulcer)
  [
    [1, 1, 2, 3], // I=0
    [1, 2, 3, 4], // I=1
    [2, 3, 4, 4], // I=2
    [3, 4, 4, 4], // I=3
  ],
  // W=2 (Deeper ulcer w/ exposed bone/tendon or focal toe gangrene)
  [
    [2, 2, 3, 4], // I=0
    [2, 3, 3, 4], // I=1
    [3, 3, 4, 4], // I=2
    [4, 4, 4, 4], // I=3
  ],
  // W=3 (Extensive deep ulcer or extensive forefoot/midfoot gangrene)
  [
    [3, 3, 4, 4], // I=0
    [3, 4, 4, 4], // I=1
    [4, 4, 4, 4], // I=2
    [4, 4, 4, 4], // I=3
  ],
];

// SVS WIfI Revascularization Benefit (0=VL, 1=L, 2=M, 3=H) for Ischemia 1..3
const WIFI_REVASC_BENEFIT: number[][][] = [
  // W=0
  [
    [0, 0, 0, 0], // I=0
    [0, 0, 1, 1], // I=1
    [1, 1, 2, 2], // I=2
    [2, 2, 3, 3], // I=3
  ],
  // W=1
  [
    [0, 0, 0, 0], // I=0
    [1, 1, 2, 2], // I=1
    [2, 2, 3, 3], // I=2
    [3, 3, 3, 3], // I=3
  ],
  // W=2
  [
    [0, 0, 0, 0], // I=0
    [2, 2, 2, 3], // I=1
    [3, 3, 3, 3], // I=2
    [3, 3, 3, 3], // I=3
  ],
  // W=3
  [
    [0, 0, 0, 0], // I=0
    [2, 2, 3, 3], // I=1
    [3, 3, 3, 3], // I=2
    [3, 3, 3, 3], // I=3
  ],
];

const WIFI_STAGE_LABELS: Record<
  number,
  { name: string; risk: string; tone: string }
> = {
  1: {
    name: 'Stage 1 — Very Low Risk',
    risk: '~1–3% 1-year amputation risk',
    tone: 'border-[#059669]/40 bg-[#059669]/5 text-[#059669] dark:border-[#10B981]/40 dark:bg-[#10B981]/10 dark:text-[#10B981]',
  },
  2: {
    name: 'Stage 2 — Low Risk',
    risk: '~5–8% 1-year amputation risk',
    tone: 'border-[#0F766E]/40 bg-[#0F766E]/5 text-[#0F766E] dark:border-[#14B8A6]/40 dark:bg-[#14B8A6]/10 dark:text-[#14B8A6]',
  },
  3: {
    name: 'Stage 3 — Moderate Risk',
    risk: '~15–25% 1-year amputation risk',
    tone: 'border-[#D97706]/40 bg-[#D97706]/5 text-[#D97706] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/10 dark:text-[#F59E0B]',
  },
  4: {
    name: 'Stage 4 — High Risk',
    risk: '~35–60% 1-year amputation risk',
    tone: 'border-[#DC2626]/40 bg-[#DC2626]/5 text-[#DC2626] dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10 dark:text-[#EF4444]',
  },
};

const REVASC_BENEFIT_LABELS = [
  'Very Low — Focus on wound care, offloading & infection control',
  'Low — Trial optimal wound care; consider revasc if non-healing',
  'Moderate — Revascularization likely accelerates healing / salvage',
  'High — Prompt revascularization strongly indicated for limb salvage',
] as const;

function classifyAbi(abi: number): { label: string; tone: string } {
  if (abi > 1.3) {
    return {
      label: 'Non-compressible / Calcified — Order TBI',
      tone: 'border-[#D97706]/40 bg-[#D97706]/5 text-[#D97706] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/10 dark:text-[#F59E0B]',
    };
  }
  if (abi >= 0.91) {
    return {
      label: 'Normal (0.91 – 1.30)',
      tone: 'border-[#059669]/40 bg-[#059669]/5 text-[#059669] dark:border-[#10B981]/40 dark:bg-[#10B981]/10 dark:text-[#10B981]',
    };
  }
  if (abi >= 0.41) {
    return {
      label: 'Mild-to-Moderate PAD (0.41 – 0.90)',
      tone: 'border-[#D97706]/40 bg-[#D97706]/5 text-[#D97706] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/10 dark:text-[#F59E0B]',
    };
  }
  return {
    label: 'Severe PAD / Critical Limb Ischemia (<= 0.40)',
    tone: 'border-[#DC2626]/40 bg-[#DC2626]/5 text-[#DC2626] dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10 dark:text-[#EF4444]',
  };
}

interface VascularCriteriaAndCalcsProps {
  highlightedId?: string | null;
}

export function VascularCriteriaAndCalcs({
  highlightedId,
}: VascularCriteriaAndCalcsProps) {
  // 1. Bilateral ABI state
  const [rBrachial, setRBrachial] = useState('132');
  const [lBrachial, setLBrachial] = useState('128');
  const [rDp, setRDp] = useState('52');
  const [rPt, setRPt] = useState('48');
  const [lDp, setLDp] = useState('184');
  const [lPt, setLPt] = useState('176');

  // 2. SVS WIfI state
  const [wifiW, setWifiW] = useState(2);
  const [wifiI, setWifiI] = useState(2);
  const [wifiFi, setWifiFi] = useState(1);

  // 3. Heparin & Protamine state
  const [hepKg, setHepKg] = useState('80');
  const [activeHepUnits, setActiveHepUnits] = useState('5000');

  useEffect(() => {
    if (!highlightedId) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(highlightedId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [highlightedId]);

  // ABI computations (higher brachial denominator, higher ipsilateral ankle numerator)
  const vRBrach = parsePositive(rBrachial);
  const vLBrach = parsePositive(lBrachial);
  const denomBrachial =
    vRBrach !== null && vLBrach !== null
      ? Math.max(vRBrach, vLBrach)
      : (vRBrach ?? vLBrach);

  const vRDp = parsePositive(rDp);
  const vRPt = parsePositive(rPt);
  const rAnkleMax =
    vRDp !== null && vRPt !== null ? Math.max(vRDp, vRPt) : (vRDp ?? vRPt);

  const vLDp = parsePositive(lDp);
  const vLPt = parsePositive(lPt);
  const lAnkleMax =
    vLDp !== null && vLPt !== null ? Math.max(vLDp, vLPt) : (vLDp ?? vLPt);

  const rAbi =
    denomBrachial !== null && denomBrachial > 0 && rAnkleMax !== null
      ? rAnkleMax / denomBrachial
      : null;
  const lAbi =
    denomBrachial !== null && denomBrachial > 0 && lAnkleMax !== null
      ? lAnkleMax / denomBrachial
      : null;

  // WIfI computations
  const wifiStage = WIFI_AMPUTATION_STAGE[wifiW][wifiI][wifiFi];
  const wifiStageInfo = WIFI_STAGE_LABELS[wifiStage];
  const wifiRevascIdx = WIFI_REVASC_BENEFIT[wifiW][wifiI][wifiFi];

  // Heparin & Protamine computations
  const vHepKg = parsePositive(hepKg);
  const hepBolus = vHepKg !== null ? Math.round(vHepKg * 80) : null;
  const hepInfusion = vHepKg !== null ? Math.round(vHepKg * 18) : null;

  const vActiveUnits = parsePositive(activeHepUnits);
  const protamineMg = vActiveUnits !== null ? vActiveUnits / 100 : null;

  return (
    <div className="space-y-6">
      {/* ==================== PART A: INTERACTIVE BEDSIDE CALCULATORS ==================== */}
      <div className="space-y-3">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            OFFLINE BEDSIDE CALCULATORS
          </div>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            ABI, SVS WIfI &amp; IV Heparin / Protamine
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* 1. Bilateral ABI Calculator */}
          <section
            id="vcalc-abi"
            className={cn(
              'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] lg:col-span-2',
              highlightedId === 'vcalc-abi'
                ? 'border-[#0F766E] dark:border-[#14B8A6]'
                : 'border-[#E4E4E7] dark:border-[#27272A]'
            )}
          >
            <div className="flex items-start justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                  Bilateral ABI Calculator
                </h3>
                <p className="mt-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                  Uses higher bilateral brachial SBP as denominator &amp; higher ipsilateral ankle (DP/PT) SBP as numerator
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRBrachial('');
                  setLBrachial('');
                  setRDp('');
                  setRPt('');
                  setLDp('');
                  setLPt('');
                }}
                aria-label="Reset Bilateral ABI Calculator"
                className="inline-flex shrink-0 items-center gap-1 rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-3.5 grid gap-4 md:grid-cols-3">
              {/* Brachial Inputs */}
              <div className="space-y-2.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Brachial SBP (mmHg)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      R Brachial
                    </label>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={rBrachial}
                      onChange={(e) => setRBrachial(e.target.value)}
                      placeholder="130"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      L Brachial
                    </label>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={lBrachial}
                      onChange={(e) => setLBrachial(e.target.value)}
                      placeholder="128"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                  Denominator (max brachial):{' '}
                  <strong className="text-[#18181B] dark:text-[#F4F4F5]">
                    {denomBrachial !== null ? `${denomBrachial} mmHg` : '—'}
                  </strong>
                </div>
              </div>

              {/* Right Ankle */}
              <div className="space-y-2.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Right Ankle SBP (mmHg)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      R DP
                    </label>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={rDp}
                      onChange={(e) => setRDp(e.target.value)}
                      placeholder="52"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      R PT
                    </label>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={rPt}
                      onChange={(e) => setRPt(e.target.value)}
                      placeholder="48"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div
                  data-testid="abi-right-output"
                  className={cn(
                    'rounded-md border px-3 py-2',
                    rAbi !== null
                      ? classifyAbi(rAbi).tone
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider">
                      Right ABI
                    </span>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {rAbi !== null ? rAbi.toFixed(2) : '—'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium">
                    {rAbi !== null ? classifyAbi(rAbi).label : 'Enter brachial & R ankle SBP'}
                  </div>
                </div>
              </div>

              {/* Left Ankle */}
              <div className="space-y-2.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Left Ankle SBP (mmHg)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      L DP
                    </label>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={lDp}
                      onChange={(e) => setLDp(e.target.value)}
                      placeholder="184"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      L PT
                    </label>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={lPt}
                      onChange={(e) => setLPt(e.target.value)}
                      placeholder="176"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div
                  data-testid="abi-left-output"
                  className={cn(
                    'rounded-md border px-3 py-2',
                    lAbi !== null
                      ? classifyAbi(lAbi).tone
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider">
                      Left ABI
                    </span>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {lAbi !== null ? lAbi.toFixed(2) : '—'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium">
                    {lAbi !== null ? classifyAbi(lAbi).label : 'Enter brachial & L ankle SBP'}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. SVS WIfI Amputation Risk Quick-Estimator */}
          <section
            id="vcalc-wifi"
            className={cn(
              'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
              highlightedId === 'vcalc-wifi'
                ? 'border-[#0F766E] dark:border-[#14B8A6]'
                : 'border-[#E4E4E7] dark:border-[#27272A]'
            )}
          >
            <div className="flex items-start justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                  SVS WIfI Amputation Risk Estimator
                </h3>
                <p className="mt-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                  Wound (0–3) · Ischemia (0–3) · foot Infection (0–3)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWifiW(0);
                  setWifiI(0);
                  setWifiFi(0);
                }}
                aria-label="Reset WIfI Estimator"
                className="inline-flex shrink-0 items-center gap-1 rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              {/* Wound */}
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  <span>Wound (W)</span>
                  <span className="text-[#18181B] dark:text-[#F4F4F5]">W{wifiW}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { g: 0, tip: 'None' },
                    { g: 1, tip: 'Shallow' },
                    { g: 2, tip: 'Deep / Toe' },
                    { g: 3, tip: 'Extensive' },
                  ].map((opt) => (
                    <button
                      key={opt.g}
                      type="button"
                      onClick={() => setWifiW(opt.g)}
                      className={cn(
                        'rounded border px-2 py-1.5 text-center transition-colors duration-150',
                        wifiW === opt.g
                          ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      <div className="font-mono text-xs font-semibold tabular-nums">{opt.g}</div>
                      <div className="truncate text-[10px]">{opt.tip}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ischemia */}
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  <span>Ischemia (I — ABI / Toe Pressure)</span>
                  <span className="text-[#18181B] dark:text-[#F4F4F5]">I{wifiI}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { g: 0, tip: '>=0.80 / >=60' },
                    { g: 1, tip: '.60-.79 / 40-59' },
                    { g: 2, tip: '.40-.59 / 30-39' },
                    { g: 3, tip: '<=.39 / <30' },
                  ].map((opt) => (
                    <button
                      key={opt.g}
                      type="button"
                      onClick={() => setWifiI(opt.g)}
                      className={cn(
                        'rounded border px-1.5 py-1.5 text-center transition-colors duration-150',
                        wifiI === opt.g
                          ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      <div className="font-mono text-xs font-semibold tabular-nums">{opt.g}</div>
                      <div className="truncate font-mono text-[9px] tabular-nums">{opt.tip}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* foot Infection */}
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  <span>foot Infection (fI)</span>
                  <span className="text-[#18181B] dark:text-[#F4F4F5]">fI{wifiFi}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { g: 0, tip: 'None' },
                    { g: 1, tip: 'Mild <=2cm' },
                    { g: 2, tip: 'Mod >2cm' },
                    { g: 3, tip: 'Severe SIRS' },
                  ].map((opt) => (
                    <button
                      key={opt.g}
                      type="button"
                      onClick={() => setWifiFi(opt.g)}
                      className={cn(
                        'rounded border px-2 py-1.5 text-center transition-colors duration-150',
                        wifiFi === opt.g
                          ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      <div className="font-mono text-xs font-semibold tabular-nums">{opt.g}</div>
                      <div className="truncate text-[10px]">{opt.tip}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Output */}
              <div className={cn('rounded-md border p-3', wifiStageInfo.tone)}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold">{wifiStageInfo.name}</span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums">
                    W{wifiW} I{wifiI} fI{wifiFi}
                  </span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] tabular-nums opacity-90">
                  {wifiStageInfo.risk}
                </div>
                <div className="mt-2 border-t border-current/20 pt-2 text-[11px] text-[#18181B] dark:text-[#F4F4F5]">
                  <strong className="font-mono text-[10px] uppercase tracking-wider">
                    Revasc Benefit:{' '}
                  </strong>
                  {REVASC_BENEFIT_LABELS[wifiRevascIdx]}
                </div>
              </div>
            </div>
          </section>

          {/* 3. IV Heparin Weight-Based Dosing & Protamine Estimator */}
          <section
            id="vcalc-heparin"
            className={cn(
              'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
              highlightedId === 'vcalc-heparin'
                ? 'border-[#0F766E] dark:border-[#14B8A6]'
                : 'border-[#E4E4E7] dark:border-[#27272A]'
            )}
          >
            <div className="flex items-start justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                  IV Heparin &amp; Protamine Estimator
                </h3>
                <p className="mt-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                  80 U/kg bolus · 18 U/kg/hr infusion · Protamine 1 mg / 100 U UFH
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHepKg('');
                  setActiveHepUnits('');
                }}
                aria-label="Reset Heparin and Protamine Calculator"
                className="inline-flex shrink-0 items-center gap-1 rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-3.5 space-y-4">
              {/* Weight-Based Heparin */}
              <div className="space-y-2.5">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Patient Weight (kg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    inputMode="decimal"
                    value={hepKg}
                    onChange={(e) => setHepKg(e.target.value)}
                    placeholder="80"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      IV Bolus (80 U/kg)
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                      {hepBolus !== null ? `${hepBolus.toLocaleString()} U` : '—'}
                    </div>
                  </div>
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Infusion (18 U/kg/hr)
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                      {hepInfusion !== null ? `${hepInfusion.toLocaleString()} U/hr` : '—'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Protamine Reversal */}
              <div className="space-y-2.5 border-t border-[#E4E4E7] pt-3.5 dark:border-[#27272A]">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Active Heparin to Reverse (units)
                  </label>
                  <input
                    type="number"
                    min="0"
                    inputMode="decimal"
                    value={activeHepUnits}
                    onChange={(e) => setActiveHepUnits(e.target.value)}
                    placeholder="5000"
                    className={inputClass}
                  />
                </div>
                <div
                  className={cn(
                    'rounded-md border p-2.5',
                    protamineMg !== null && protamineMg > 50
                      ? 'border-[#D97706]/50 bg-[#D97706]/5 dark:border-[#F59E0B]/50 dark:bg-[#F59E0B]/10'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]'
                  )}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Protamine Dose (1 mg / 100 U)
                    </span>
                    <span className="font-mono text-base font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                      {protamineMg !== null ? `${protamineMg.toFixed(1)} mg IV` : '—'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#52525B] dark:text-[#A1A1AA]">
                    {protamineMg !== null && protamineMg > 50
                      ? 'Exceeds 50 mg single-dose cap: cap at 50 mg over >= 10 min and recheck ACT/aPTT.'
                      : 'Infuse slowly over >= 10 min (max 50 mg/dose) — monitor for hypotension / pulmonary HTN.'}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ==================== PART B: CRISP COMPARISON TABLES ==================== */}

      {/* 1. Rutherford Acute Limb Ischemia (ALI) Matrix */}
      <section
        id="rutherford-ali"
        className={cn(
          'space-y-3 rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'rutherford-ali'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            ACUTE LIMB ISCHEMIA TRIAGE
          </div>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            Rutherford Acute Limb Ischemia (ALI) Classification
          </h2>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#E4E4E7] dark:border-[#27272A]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                <th className="px-3.5 py-2.5">Class</th>
                <th className="px-3.5 py-2.5">Sensory Loss</th>
                <th className="px-3.5 py-2.5">Muscle Weakness</th>
                <th className="px-3.5 py-2.5">Arterial Doppler</th>
                <th className="px-3.5 py-2.5">Venous Doppler</th>
                <th className="px-3.5 py-2.5">Management Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
              {RUTHERFORD_ALI_ROWS.map((row) => (
                <tr key={row.classLabel}>
                  <td className="px-3.5 py-3 align-top">
                    <div
                      className={cn(
                        'font-mono text-xs font-semibold',
                        row.tone === 'emerald' && 'text-[#059669] dark:text-[#10B981]',
                        row.tone === 'amber' && 'text-[#D97706] dark:text-[#F59E0B]',
                        row.tone === 'crimson' && 'text-[#DC2626] dark:text-[#EF4444]',
                        row.tone === 'zinc' && 'text-[#52525B] dark:text-[#A1A1AA]'
                      )}
                    >
                      {row.classLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      {row.category}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 align-top text-[#52525B] dark:text-[#A1A1AA]">
                    {row.sensoryLoss}
                  </td>
                  <td className="px-3.5 py-3 align-top text-[#52525B] dark:text-[#A1A1AA]">
                    {row.muscleWeakness}
                  </td>
                  <td className="px-3.5 py-3 align-top font-mono text-[11px] text-[#18181B] dark:text-[#F4F4F5]">
                    {row.arterialDoppler}
                  </td>
                  <td className="px-3.5 py-3 align-top font-mono text-[11px] text-[#18181B] dark:text-[#F4F4F5]">
                    {row.venousDoppler}
                  </td>
                  <td className="px-3.5 py-3 align-top leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {row.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. EVAR Endoleak Types (I-V) Table */}
      <section
        id="evar-endoleaks"
        className={cn(
          'space-y-3 rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'evar-endoleaks'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            AORTIC STENT-GRAFT SURVEILLANCE
          </div>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            EVAR Endoleak Classification (Types I – V)
          </h2>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#E4E4E7] dark:border-[#27272A]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                <th className="w-[14%] px-3.5 py-2.5">Type</th>
                <th className="w-[32%] px-3.5 py-2.5">Source / Mechanism</th>
                <th className="w-[22%] px-3.5 py-2.5">Urgency</th>
                <th className="w-[32%] px-3.5 py-2.5">Management</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
              {EVAR_ENDOLEAKS.map((leak) => (
                <tr key={leak.type}>
                  <td className="px-3.5 py-2.5 align-top font-mono font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {leak.type}
                  </td>
                  <td className="px-3.5 py-2.5 align-top text-[#52525B] dark:text-[#A1A1AA]">
                    {leak.mechanism}
                  </td>
                  <td className="px-3.5 py-2.5 align-top">
                    <span
                      className={cn(
                        'inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium',
                        leak.critical
                          ? 'border-[#DC2626]/40 bg-[#DC2626]/5 text-[#DC2626] dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10 dark:text-[#EF4444]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                      )}
                    >
                      {leak.urgency}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 align-top leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {leak.management}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. AAA & Carotid (NASCET) Thresholds Quick-Card */}
      <section
        id="aaa-carotid"
        className={cn(
          'grid gap-4 lg:grid-cols-2',
          highlightedId === 'aaa-carotid' && 'rounded-md ring-1 ring-[#0F766E] dark:ring-[#14B8A6]'
        )}
      >
        {/* AAA Card */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113] sm:p-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            SVS GUIDELINES
          </div>
          <h3 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            AAA Surveillance &amp; Repair Thresholds
          </h3>

          <div className="mt-3 divide-y divide-[#E4E4E7] rounded border border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
            {AAA_SURVEILLANCE_ROWS.map((row) => (
              <div
                key={row.size}
                className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
              >
                <span className="font-mono font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                  {row.size}
                </span>
                <span className="text-right text-[#52525B] dark:text-[#A1A1AA]">
                  {row.interval}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3.5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
              Indications for Repair
            </div>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {AAA_REPAIR_TRIGGERS.map((trigger) => (
                <li key={trigger} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#DC2626] dark:bg-[#EF4444]" />
                  <span>{trigger}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Carotid NASCET Card */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113] sm:p-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            NASCET / ACAS THRESHOLDS
          </div>
          <h3 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Carotid Artery Stenosis Management
          </h3>

          <div className="mt-3 divide-y divide-[#E4E4E7] rounded border border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
            {CAROTID_NASCET_ROWS.map((row) => (
              <div key={row.group} className="p-3 text-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {row.group}
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                    {row.threshold}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {row.action}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
