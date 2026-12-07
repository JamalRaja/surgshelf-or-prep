import { useEffect, useState } from 'react';
import {
  CAMERA_GOLDEN_RULES,
  PNEUMOPERITONEUM_PEARLS,
  SCOPE_30_POSITIONS,
  type LightCordClock,
} from '../../data/orSurvival';
import { cn } from '../../lib/cn';

interface LaparoscopyTabProps {
  highlightedId?: string | null;
}

export function LaparoscopyTab({ highlightedId }: LaparoscopyTabProps) {
  const [cordClock, setCordClock] = useState<LightCordClock>('12');

  useEffect(() => {
    if (!highlightedId) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(highlightedId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [highlightedId]);

  const active =
    SCOPE_30_POSITIONS.find((p) => p.clock === cordClock) ?? SCOPE_30_POSITIONS[0];

  // Coordinates on front-view camera dial (cx=120, cy=105, r=42)
  const cordVector: Record<LightCordClock, { x: number; y: number; lx: number; ly: number }> = {
    '12': { x: 120, y: 40, lx: 120, ly: 24 },
    '3': { x: 185, y: 105, lx: 204, ly: 109 },
    '6': { x: 120, y: 170, lx: 120, ly: 188 },
    '9': { x: 55, y: 105, lx: 36, ly: 109 },
  };

  // Viewing cone direction (opposite the light cord) on right-hand target canvas (cx=380, cy=105)
  const viewVector: Record<
    LightCordClock,
    { conePath: string; arrowX: number; arrowY: number; label: string; lx: number; ly: number }
  > = {
    '12': {
      conePath: 'M380 105 L344 166 L416 166 Z',
      arrowX: 380,
      arrowY: 162,
      label: 'VIEWING DOWN',
      lx: 380,
      ly: 185,
    },
    '3': {
      conePath: 'M380 105 L314 72 L314 138 Z',
      arrowX: 318,
      arrowY: 105,
      label: 'VIEWING LEFT',
      lx: 380,
      ly: 185,
    },
    '6': {
      conePath: 'M380 105 L344 44 L416 44 Z',
      arrowX: 380,
      arrowY: 48,
      label: 'VIEWING UP',
      lx: 380,
      ly: 185,
    },
    '9': {
      conePath: 'M380 105 L446 72 L446 138 Z',
      arrowX: 442,
      arrowY: 105,
      label: 'VIEWING RIGHT',
      lx: 380,
      ly: 185,
    },
  };

  const cv = cordVector[cordClock];
  const vv = viewVector[cordClock];

  return (
    <div className="space-y-6">
      {/* 1. Interactive 30-Degree Scope Light-Cord Rule */}
      <section
        id="lap-30-scope"
        className={cn(
          'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'lap-30-scope'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E4E7] pb-3.5 dark:border-[#27272A]">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              INTERACTIVE OPTICS SCHEMATIC
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              The 30° Laparoscope Light-Cord Rule
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Keep camera buttons pointing straight UP (12 o&apos;clock) for a flat horizon. The beveled 30° lens always looks{' '}
              <strong className="text-[#18181B] dark:text-[#F4F4F5]">directly opposite</strong> the light cord.
            </p>
          </div>
        </div>

        {/* Toggle Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SCOPE_30_POSITIONS.map((pos) => {
            const isSelected = pos.clock === cordClock;
            return (
              <button
                key={pos.clock}
                type="button"
                data-testid={`scope-cord-${pos.clock}`}
                onClick={() => setCordClock(pos.clock)}
                className={cn(
                  'rounded-md border px-3 py-2 text-left transition-colors duration-150',
                  isSelected
                    ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                    : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                )}
              >
                <div className="font-mono text-xs font-semibold">{pos.cordLabel}</div>
                <div className="mt-0.5 text-[11px] opacity-85">{pos.viewDirection}</div>
              </button>
            );
          })}
        </div>

        {/* Dual-Panel Clean Monochrome + Teal SVG Diagram */}
        <div className="mt-4 overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
          <svg
            viewBox="0 0 520 205"
            className="mx-auto block h-auto w-full max-w-[560px]"
            role="img"
            aria-label={`30 degree scope schematic: light cord at ${active.cordLabel}, viewing ${active.viewDirection}`}
          >
            {/* Divider */}
            <line
              x1="255"
              y1="14"
              x2="255"
              y2="192"
              className="stroke-[#E4E4E7] dark:stroke-[#27272A]"
              strokeWidth={1}
              strokeDasharray="4 4"
            />

            {/* LEFT PANEL: Camera Head + Light Cord Dial */}
            <text
              x="120"
              y="14"
              textAnchor="middle"
              className="fill-[#52525B] font-mono text-[9px] uppercase dark:fill-[#A1A1AA]"
            >
              1. LIGHT CORD POSITION (SHAFT)
            </text>

            {/* Flat Horizon Reference Line */}
            <line
              x1="34"
              y1="105"
              x2="206"
              y2="105"
              className="stroke-[#E4E4E7] dark:stroke-[#27272A]"
              strokeWidth={1}
              strokeDasharray="3 3"
            />

            {/* Camera Head Outer Ring */}
            <circle
              cx="120"
              cy="105"
              r="42"
              className="fill-[#FFFFFF] stroke-[#52525B] dark:fill-[#111113] dark:stroke-[#A1A1AA]"
              strokeWidth={1.5}
            />

            {/* Camera Head Buttons FIXED at 12 o'clock (Horizon Lock) */}
            <rect
              x="108"
              y="69"
              width="24"
              height="9"
              rx="2"
              className="fill-[#18181B] dark:fill-[#F4F4F5]"
            />
            <text
              x="120"
              y="88"
              textAnchor="middle"
              className="fill-[#52525B] font-mono text-[8px] dark:fill-[#A1A1AA]"
            >
              BUTTONS UP
            </text>

            {/* Center Scope Shaft */}
            <circle
              cx="120"
              cy="105"
              r="11"
              className="fill-[#FAFAFA] stroke-[#18181B] dark:fill-[#09090B] dark:stroke-[#F4F4F5]"
              strokeWidth={1.5}
            />

            {/* Rotating Light Cord */}
            <line
              x1="120"
              y1="105"
              x2={cv.x}
              y2={cv.y}
              className="stroke-[#0F766E] dark:stroke-[#14B8A6]"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <circle
              cx={cv.x}
              cy={cv.y}
              r="5.5"
              className="fill-[#0F766E] dark:fill-[#14B8A6]"
            />
            <text
              x={cv.lx}
              y={cv.ly}
              textAnchor="middle"
              className="fill-[#0F766E] font-mono text-[9px] font-semibold dark:fill-[#14B8A6]"
            >
              CORD
            </text>

            {/* RIGHT PANEL: Resulting 30-Degree Viewing Cone */}
            <text
              x="380"
              y="14"
              textAnchor="middle"
              className="fill-[#52525B] font-mono text-[9px] uppercase dark:fill-[#A1A1AA]"
            >
              2. RESULTING 30° VIEWING CONE
            </text>

            {/* Crosshair field */}
            <circle
              cx="380"
              cy="105"
              r="62"
              className="fill-[#FFFFFF] stroke-[#E4E4E7] dark:fill-[#111113] dark:stroke-[#27272A]"
              strokeWidth={1.25}
            />
            <line
              x1="318"
              y1="105"
              x2="442"
              y2="105"
              className="stroke-[#E4E4E7] dark:stroke-[#27272A]"
              strokeWidth={1}
            />
            <line
              x1="380"
              y1="43"
              x2="380"
              y2="167"
              className="stroke-[#E4E4E7] dark:stroke-[#27272A]"
              strokeWidth={1}
            />

            {/* Active 30° Viewing Cone (Directly Opposite Light Cord) */}
            <path
              d={vv.conePath}
              className="fill-[#0F766E]/18 stroke-[#0F766E] dark:fill-[#14B8A6]/20 dark:stroke-[#14B8A6]"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            <line
              x1="380"
              y1="105"
              x2={vv.arrowX}
              y2={vv.arrowY}
              className="stroke-[#0F766E] dark:stroke-[#14B8A6]"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <circle
              cx="380"
              cy="105"
              r="6"
              className="fill-[#18181B] dark:fill-[#F4F4F5]"
            />

            <text
              x={vv.lx}
              y={vv.ly}
              textAnchor="middle"
              className="fill-[#0F766E] font-mono text-[10px] font-semibold dark:fill-[#14B8A6]"
            >
              {vv.label}
            </text>
          </svg>

          <div
            data-testid="scope-active-summary"
            className="mt-2.5 border-t border-[#E4E4E7] pt-2.5 text-xs text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]"
          >
            <strong className="font-mono text-[#0F766E] dark:text-[#14B8A6]">
              {active.cordLabel} → {active.viewDirection}:{' '}
            </strong>
            {active.clinicalUse}
          </div>
        </div>
      </section>

      {/* 2. 5 Golden Rules of Camera Driving */}
      <section
        id="lap-golden-rules"
        className={cn(
          'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'lap-golden-rules'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
          OPERATING ROOM CAMERA MECHANICS
        </div>
        <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
          5 Golden Rules of Laparoscopic Camera Driving
        </h2>

        <div className="mt-3.5 divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
          {CAMERA_GOLDEN_RULES.map((rule) => (
            <div key={rule.number} className="flex items-start gap-3 p-3.5">
              <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                {rule.number}
              </span>
              <div>
                <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {rule.title}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {rule.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Insufflation & Pneumoperitoneum Pearls */}
      <section
        id="lap-pneumo"
        className={cn(
          'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'lap-pneumo'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
          PIMP-PROOF LAPAROSCOPIC PHYSIOLOGY
        </div>
        <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
          Insufflation, Pneumoperitoneum &amp; Entry Basics
        </h2>

        <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
          {PNEUMOPERITONEUM_PEARLS.map((item) => (
            <div
              key={item.label}
              className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {item.label}
                </span>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                  {item.value}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
