import { useEffect, useMemo, useRef, useState } from 'react';
import {
  describeSyncedTimepoint,
  evalNodalApMv,
  evalNodalEcgMv,
  evalVentricularApMv,
  evalVentricularEcgMv,
  NODAL_BASELINE,
  VENTRICULAR_BASELINE,
  type AntiarrhythmicEntry,
  type NodalSimParams,
  type VentricularSimParams,
} from '../../data/antiarrhythmics';
import { cn } from '../../lib/cn';

interface SyncedApEcgVisualizerProps {
  entry: AntiarrhythmicEntry;
}

const VIEW_W = 800;
const AP_H = 224;
const ECG_H = 136;
const LEFT_PAD = 64;
const RIGHT_PAD = 24;
const PLOT_W = VIEW_W - LEFT_PAD - RIGHT_PAD;

const AP_TOP = 24;
const AP_BOTTOM = 198;
const AP_MV_MAX = 40;
const AP_MV_MIN = -100;

const ECG_TOP = 16;
const ECG_BOTTOM = 112;
const ECG_MV_MAX = 1.45;
const ECG_MV_MIN = -0.55;

function apMvToY(mv: number): number {
  const frac = (AP_MV_MAX - mv) / (AP_MV_MAX - AP_MV_MIN);
  return AP_TOP + frac * (AP_BOTTOM - AP_TOP);
}

function ecgMvToY(mv: number): number {
  const frac = (ECG_MV_MAX - mv) / (ECG_MV_MAX - ECG_MV_MIN);
  return ECG_TOP + frac * (ECG_BOTTOM - ECG_TOP);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function buildPath(
  durationMs: number,
  sampleFn: (tMs: number) => number,
  yMapFn: (mv: number) => number,
  samples = 320
): string {
  const parts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const tMs = (i / samples) * durationMs;
    const x = LEFT_PAD + (i / samples) * PLOT_W;
    const y = yMapFn(sampleFn(tMs));
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(' ');
}

export function SyncedApEcgVisualizer({ entry }: SyncedApEcgVisualizerProps) {
  const [compareBaseline, setCompareBaseline] = useState(true);
  const [showPhaseGuides, setShowPhaseGuides] = useState(true);

  const isVentricular = entry.apType === 'ventricular';
  const durationMs = isVentricular ? 1000 : 1600;

  // Default scrubber time sits right on Phase 2 Plateau (280 ms) or Nodal Beat 1/4 (220 ms)
  const [scrubMs, setScrubMs] = useState<number>(280);
  const draggingRef = useRef(false);

  // Smoothly interpolated simulation parameters (250ms ease-out)
  const [animVent, setAnimVent] = useState<VentricularSimParams>(
    () => entry.ventricularParams ?? VENTRICULAR_BASELINE
  );
  const [animNodal, setAnimNodal] = useState<NodalSimParams>(
    () => entry.nodalParams ?? NODAL_BASELINE
  );
  const prevVentRef = useRef<VentricularSimParams>(animVent);
  const prevNodalRef = useRef<NodalSimParams>(animNodal);

  // Clamp scrubber when switching between 1000ms ventricular and 1600ms nodal windows
  useEffect(() => {
    setScrubMs((prev) => Math.min(durationMs, Math.max(0, prev)));
  }, [durationMs]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (entry.apType === 'ventricular' && entry.ventricularParams) {
      const target = entry.ventricularParams;
      if (prefersReduced) {
        prevVentRef.current = target;
        setAnimVent(target);
        return;
      }
      const from = prevVentRef.current;
      const start = performance.now();
      let raf = 0;
      const step = (now: number) => {
        const u = Math.min(1, (now - start) / 250);
        const e = easeOutCubic(u);
        const cur: VentricularSimParams = {
          phase0DurationMs: lerp(from.phase0DurationMs, target.phase0DurationMs, e),
          apd90Ms: lerp(from.apd90Ms, target.apd90Ms, e),
          restingMv: lerp(from.restingMv, target.restingMv, e),
          peakMv: lerp(from.peakMv, target.peakMv, e),
          qrsMs: lerp(from.qrsMs, target.qrsMs, e),
          qtMs: lerp(from.qtMs, target.qtMs, e),
        };
        prevVentRef.current = cur;
        setAnimVent(cur);
        if (u < 1) raf = window.requestAnimationFrame(step);
      };
      raf = window.requestAnimationFrame(step);
      return () => window.cancelAnimationFrame(raf);
    }

    if (entry.apType === 'nodal' && entry.nodalParams) {
      const target = entry.nodalParams;
      if (prefersReduced) {
        prevNodalRef.current = target;
        setAnimNodal(target);
        return;
      }
      const from = prevNodalRef.current;
      const start = performance.now();
      let raf = 0;
      const step = (now: number) => {
        const u = Math.min(1, (now - start) / 250);
        const e = easeOutCubic(u);
        const cur: NodalSimParams = {
          mdpMv: lerp(from.mdpMv, target.mdpMv, e),
          phase4SlopeMvPerSec: lerp(from.phase4SlopeMvPerSec, target.phase4SlopeMvPerSec, e),
          phase0Slope: lerp(from.phase0Slope, target.phase0Slope, e),
          prMs: lerp(from.prMs, target.prMs, e),
          rrMs: lerp(from.rrMs, target.rrMs, e),
          transientAvBlock: target.transientAvBlock,
        };
        prevNodalRef.current = cur;
        setAnimNodal(cur);
        if (u < 1) raf = window.requestAnimationFrame(step);
      };
      raf = window.requestAnimationFrame(step);
      return () => window.cancelAnimationFrame(raf);
    }
  }, [entry]);

  const timeToX = (tMs: number) => LEFT_PAD + (tMs / durationMs) * PLOT_W;

  // Build paths
  const baselineApPath = useMemo(() => {
    if (isVentricular) {
      return buildPath(1000, (t) => evalVentricularApMv(t, VENTRICULAR_BASELINE), apMvToY);
    }
    return buildPath(1600, (t) => evalNodalApMv(t, NODAL_BASELINE), apMvToY);
  }, [isVentricular]);

  const baselineEcgPath = useMemo(() => {
    if (isVentricular) {
      return buildPath(1000, (t) => evalVentricularEcgMv(t, VENTRICULAR_BASELINE), ecgMvToY);
    }
    return buildPath(1600, (t) => evalNodalEcgMv(t, NODAL_BASELINE), ecgMvToY);
  }, [isVentricular]);

  const activeApPath = useMemo(() => {
    if (isVentricular) {
      return buildPath(1000, (t) => evalVentricularApMv(t, animVent), apMvToY);
    }
    return buildPath(1600, (t) => evalNodalApMv(t, animNodal), apMvToY);
  }, [isVentricular, animVent, animNodal]);

  const activeEcgPath = useMemo(() => {
    if (isVentricular) {
      return buildPath(1000, (t) => evalVentricularEcgMv(t, animVent), ecgMvToY);
    }
    return buildPath(1600, (t) => evalNodalEcgMv(t, animNodal), ecgMvToY);
  }, [isVentricular, animVent, animNodal]);

  // Vertical phase alignment guide markers (exact time-locked x coordinates)
  const phaseGuides = useMemo<Array<{ tMs: number; label: string }>>(() => {
    if (isVentricular) {
      const t0 = 200;
      const qrsEnd = t0 + animVent.qrsMs;
      const qtEnd = t0 + animVent.qtMs;
      return [
        { tMs: t0, label: 'Ph 0 / QRS' },
        { tMs: qrsEnd, label: 'J / ST' },
        { tMs: qtEnd, label: 'End Ph 3 / QT' },
      ];
    }
    if (animNodal.transientAvBlock) {
      return [
        { tMs: 115, label: 'P1' },
        { tMs: 115 + animNodal.prMs, label: 'QRS 1' },
        { tMs: 860, label: 'P2 (Blocked)' },
      ];
    }
    const qrs1 = 115 + animNodal.prMs;
    const qrs2 = 115 + animNodal.rrMs + animNodal.prMs;
    const guides = [
      { tMs: 115, label: 'P1' },
      { tMs: qrs1, label: 'QRS 1' },
    ];
    if (qrs2 < 1550) {
      guides.push({ tMs: qrs2, label: 'QRS 2 (R–R)' });
    }
    return guides;
  }, [isVentricular, animVent, animNodal]);

  const handleSvgPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const clampedX = Math.max(LEFT_PAD, Math.min(VIEW_W - RIGHT_PAD, viewX));
    const tMs = Math.round(((clampedX - LEFT_PAD) / PLOT_W) * durationMs);
    setScrubMs(tMs);
  };

  const scrubX = timeToX(scrubMs);
  const scrubInfo = useMemo(() => describeSyncedTimepoint(scrubMs, entry), [scrubMs, entry]);

  const yTicks = [30, 0, -40, -60, -90];
  const thresholdMv = isVentricular ? -70 : -40;
  const xTicks = isVentricular ? [0, 200, 400, 600, 800, 1000] : [0, 400, 800, 1200, 1600];

  return (
    <div className="space-y-2.5">
      {/* Top Visualizer Controls + Synced Scrubber Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={compareBaseline}
            onClick={() => setCompareBaseline((v) => !v)}
            className={cn(
              'rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors duration-150',
              compareBaseline
                ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
            )}
          >
            Compare Baseline
          </button>
          <button
            type="button"
            aria-pressed={showPhaseGuides}
            onClick={() => setShowPhaseGuides((v) => !v)}
            className={cn(
              'rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors duration-150',
              showPhaseGuides
                ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
            )}
          >
            Phase Guides
          </button>
        </div>

        <span className="inline-flex items-center rounded border border-[#0F766E]/30 bg-[#0F766E]/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#0F766E] dark:border-[#14B8A6]/30 dark:bg-[#14B8A6]/12 dark:text-[#5EEAD4]">
          {entry.blockedPhaseTag}
        </span>
      </div>

      {/* Synced Dual-Panel Frame */}
      <div
        data-testid="synced-ap-ecg-frame"
        className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]"
      >
        {/* TOP PANEL: Cardiac Action Potential */}
        <div className="border-b border-[#E4E4E7] dark:border-[#27272A]">
          <div className="flex items-center justify-between px-3 pt-2 font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            <span>
              {isVentricular
                ? 'Ventricular Myocyte Action Potential (Fast-Response)'
                : 'SA / AV Nodal Action Potential (Slow-Response)'}
            </span>
            <span>mV vs. ms</span>
          </div>

          <svg
            viewBox={`0 0 ${VIEW_W} ${AP_H}`}
            className="block h-auto w-full cursor-crosshair touch-none select-none"
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              handleSvgPointer(e);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current || e.pointerType === 'mouse') {
                handleSvgPointer(e);
              }
            }}
            onPointerUp={(e) => {
              draggingRef.current = false;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
          >
            {/* Horizontal Y-axis gridlines & mV ticks */}
            {yTicks.map((mv) => {
              const y = apMvToY(mv);
              return (
                <g key={mv}>
                  <line
                    x1={LEFT_PAD}
                    x2={VIEW_W - RIGHT_PAD}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    className="text-[#E4E4E7] dark:text-[#27272A]"
                    strokeWidth="1"
                    strokeOpacity="0.65"
                  />
                  <text
                    x={LEFT_PAD - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="currentColor"
                    className="text-[#52525B] dark:text-[#A1A1AA]"
                    fontSize="10"
                    fontFamily='"JetBrains Mono", ui-monospace, monospace'
                  >
                    {mv > 0 ? `+${mv}` : mv} mV
                  </text>
                </g>
              );
            })}

            {/* Threshold Potential Line (-70 mV ventricular / -40 mV nodal) */}
            <line
              x1={LEFT_PAD}
              x2={VIEW_W - RIGHT_PAD}
              y1={apMvToY(thresholdMv)}
              y2={apMvToY(thresholdMv)}
              stroke="#D97706"
              strokeWidth="1"
              strokeDasharray="4 4"
              strokeOpacity="0.55"
            />
            <text
              x={VIEW_W - RIGHT_PAD - 4}
              y={apMvToY(thresholdMv) - 4}
              textAnchor="end"
              fill="#D97706"
              fontSize="9.5"
              fontFamily='"JetBrains Mono", ui-monospace, monospace'
              opacity="0.85"
            >
              Threshold ({thresholdMv} mV)
            </text>

            {/* Vertical Phase Alignment Guides */}
            {showPhaseGuides &&
              phaseGuides.map((g) => {
                const gx = timeToX(g.tMs);
                return (
                  <g key={g.label}>
                    <line
                      x1={gx}
                      x2={gx}
                      y1={AP_TOP - 8}
                      y2={AP_H}
                      stroke="currentColor"
                      className="text-[#71717A] dark:text-[#52525B]"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                      strokeOpacity="0.7"
                    />
                    <text
                      x={gx + 4}
                      y={AP_TOP - 4}
                      fill="currentColor"
                      className="text-[#52525B] dark:text-[#A1A1AA]"
                      fontSize="9.5"
                      fontFamily='"JetBrains Mono", ui-monospace, monospace'
                    >
                      {g.label}
                    </text>
                  </g>
                );
              })}

            {/* Untreated Baseline AP (faint dashed zinc) */}
            {compareBaseline && (
              <path
                d={baselineApPath}
                fill="none"
                stroke="currentColor"
                className="text-[#71717A] dark:text-[#A1A1AA]"
                strokeWidth="1.75"
                strokeDasharray="5 4"
                strokeOpacity="0.38"
              />
            )}

            {/* Active Drug AP Curve */}
            <path
              d={activeApPath}
              fill="none"
              stroke="#14B8A6"
              className="stroke-[#0F766E] dark:stroke-[#14B8A6]"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Phase Number Annotations */}
            {isVentricular ? (
              <g fontFamily='"JetBrains Mono", ui-monospace, monospace' fontSize="10.5" fontWeight="700">
                <text x={timeToX(200 + animVent.phase0DurationMs * 0.4) - 12} y={apMvToY(-30)} fill="#14B8A6">
                  0
                </text>
                <text x={timeToX(200 + animVent.phase0DurationMs + 8)} y={apMvToY(animVent.peakMv + 6)} fill="#14B8A6">
                  1
                </text>
                <text
                  x={timeToX(200 + animVent.phase0DurationMs + animVent.qtMs * 0.34)}
                  y={apMvToY(18)}
                  fill="#14B8A6"
                >
                  2
                </text>
                <text
                  x={timeToX(200 + animVent.qtMs * 0.82) + 8}
                  y={apMvToY(-38)}
                  fill="#14B8A6"
                >
                  3
                </text>
                <text x={timeToX(100)} y={apMvToY(-81)} fill="#14B8A6">
                  4
                </text>
              </g>
            ) : (
              <g fontFamily='"JetBrains Mono", ui-monospace, monospace' fontSize="10.5" fontWeight="700">
                <text x={timeToX(190)} y={apMvToY(-12)} fill="#14B8A6">
                  0
                </text>
                <text x={timeToX(305)} y={apMvToY(-18)} fill="#14B8A6">
                  3
                </text>
                <text x={timeToX(600)} y={apMvToY(animNodal.mdpMv + 12)} fill="#14B8A6">
                  4
                </text>
              </g>
            )}

            {/* Synced Interactive Time Scrubber Hairline */}
            <line
              x1={scrubX}
              x2={scrubX}
              y1={0}
              y2={AP_H}
              stroke="#14B8A6"
              strokeWidth="1"
              strokeOpacity="0.9"
            />
            <circle
              cx={scrubX}
              cy={apMvToY(scrubInfo.vmMv)}
              r="3.5"
              fill="#14B8A6"
              stroke="#09090B"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* BOTTOM PANEL: Synced Surface Lead II ECG */}
        <div>
          <div className="flex items-center justify-between px-3 pt-2 font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            <span>Synced Surface ECG · Lead II</span>
            <span>
              {isVentricular
                ? `QRS ${Math.round(animVent.qrsMs)} ms · QT ${Math.round(animVent.qtMs)} ms`
                : animNodal.transientAvBlock
                  ? 'Transient Complete AV Block'
                  : `PR ${Math.round(animNodal.prMs)} ms · R–R ${Math.round(animNodal.rrMs)} ms`}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${VIEW_W} ${ECG_H}`}
            className="block h-auto w-full cursor-crosshair touch-none select-none"
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              handleSvgPointer(e);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current || e.pointerType === 'mouse') {
                handleSvgPointer(e);
              }
            }}
            onPointerUp={(e) => {
              draggingRef.current = false;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
          >
            {/* Isoelectric Baseline (0 mV) */}
            <line
              x1={LEFT_PAD}
              x2={VIEW_W - RIGHT_PAD}
              y1={ecgMvToY(0)}
              y2={ecgMvToY(0)}
              stroke="currentColor"
              className="text-[#E4E4E7] dark:text-[#27272A]"
              strokeWidth="1"
            />
            <text
              x={LEFT_PAD - 8}
              y={ecgMvToY(0) + 3.5}
              textAnchor="end"
              fill="currentColor"
              className="text-[#52525B] dark:text-[#A1A1AA]"
              fontSize="10"
              fontFamily='"JetBrains Mono", ui-monospace, monospace'
            >
              Lead II
            </text>

            {/* Vertical Phase Alignment Guides (exact same X as AP panel above) */}
            {showPhaseGuides &&
              phaseGuides.map((g) => {
                const gx = timeToX(g.tMs);
                return (
                  <line
                    key={g.label}
                    x1={gx}
                    x2={gx}
                    y1={0}
                    y2={ECG_BOTTOM}
                    stroke="currentColor"
                    className="text-[#71717A] dark:text-[#52525B]"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    strokeOpacity="0.7"
                  />
                );
              })}

            {/* Untreated Baseline ECG Ghost Trace */}
            {compareBaseline && (
              <path
                d={baselineEcgPath}
                fill="none"
                stroke="currentColor"
                className="text-[#71717A] dark:text-[#A1A1AA]"
                strokeWidth="1.6"
                strokeDasharray="4 4"
                strokeOpacity="0.38"
              />
            )}

            {/* Active Drug Surface ECG */}
            <path
              d={activeEcgPath}
              fill="none"
              stroke="#14B8A6"
              className="stroke-[#0F766E] dark:stroke-[#14B8A6]"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Shared X-Axis Time Ticks (ms) */}
            {xTicks.map((t) => {
              const tx = timeToX(t);
              return (
                <text
                  key={t}
                  x={tx}
                  y={ECG_H - 6}
                  textAnchor="middle"
                  fill="currentColor"
                  className="text-[#52525B] dark:text-[#A1A1AA]"
                  fontSize="9.5"
                  fontFamily='"JetBrains Mono", ui-monospace, monospace'
                >
                  {t} ms
                </text>
              );
            })}

            {/* Synced Interactive Time Scrubber Hairline */}
            <line
              x1={scrubX}
              x2={scrubX}
              y1={0}
              y2={ECG_BOTTOM}
              stroke="#14B8A6"
              strokeWidth="1"
              strokeOpacity="0.9"
            />
          </svg>
        </div>

        {/* Interactive Synced Time Scrubber Readout Bar */}
        <div
          data-testid="ap-scrubber-readout"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 font-mono text-[11px] tabular-nums dark:border-[#27272A] dark:bg-[#111113]"
        >
          <span className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">
            t: {scrubMs} ms
          </span>
          <span className="text-[#18181B] dark:text-[#F4F4F5]">
            Vm: {scrubInfo.vmMv > 0 ? `+${scrubInfo.vmMv}` : scrubInfo.vmMv} mV
          </span>
          <span className="text-[#52525B] dark:text-[#A1A1AA]">{scrubInfo.apPhase}</span>
          <span className="text-[#52525B] dark:text-[#A1A1AA]">
            ECG: <span className="text-[#18181B] dark:text-[#F4F4F5]">{scrubInfo.ecgSegment}</span>
          </span>
          <span className="text-[#52525B] dark:text-[#A1A1AA]">
            Active: <span className="text-[#0F766E] dark:text-[#14B8A6]">{scrubInfo.activeChannels}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
