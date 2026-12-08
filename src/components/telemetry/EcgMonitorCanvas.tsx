import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Ruler } from 'lucide-react';
import { sampleEcgMv, type TelemetryRhythm } from '../../data/telemetryRhythms';
import { cn } from '../../lib/cn';

interface EcgMonitorCanvasProps {
  rhythm: TelemetryRhythm;
  blindMode?: boolean;
  blindRevealed?: boolean;
}

const WINDOW_SEC = 6.0; // 6.0 s = 150 small boxes (40 ms each) = 30 large boxes (200 ms each)
const SMALL_BOX_SEC = 0.04;
const SMALL_BOX_MV = 0.1;
const MV_MIN = -1.6;
const MV_MAX = 2.0; // 3.6 mV span = 36 small boxes vertically
const ERASE_GAP_SEC = 0.22;
const MAX_DT_SEC = 0.05; // Clamp dt <= 50 ms
const OVERSAMPLE_STEPS = 4;

/**
 * 4x peak-preserving oversampling across [tStartSec, tStartSec + secPerPx].
 * Returns the sub-sample with the largest absolute deviation from 0 mV baseline
 * so sharp R-wave peaks never suffer height aliasing across sweep passes.
 */
function samplePeakPreservingMv(
  rhythmId: TelemetryRhythm['id'],
  tStartSec: number,
  secPerPx: number
): number {
  let best = sampleEcgMv(rhythmId, tStartSec);
  let bestAbs = Math.abs(best);
  for (let s = 1; s < OVERSAMPLE_STEPS; s++) {
    const v = sampleEcgMv(rhythmId, tStartSec + (s / OVERSAMPLE_STEPS) * secPerPx);
    const vAbs = Math.abs(v);
    if (vAbs > bestAbs) {
      best = v;
      bestAbs = vAbs;
    }
  }
  return best;
}

function renderGridToOffscreen(
  cssW: number,
  cssH: number,
  dpr: number,
  dark: boolean
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = Math.round(cssW * dpr);
  off.height = Math.round(cssH * dpr);
  const gctx = off.getContext('2d');
  if (!gctx) return off;

  gctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 1. Background
  gctx.fillStyle = dark ? '#09090B' : '#FAFAFA';
  gctx.fillRect(0, 0, cssW, cssH);

  const pxPerSec = cssW / WINDOW_SEC;
  const pxPerMv = cssH / (MV_MAX - MV_MIN);

  // 2. Calibrated 1mm (40 ms / 0.1 mV) & 5mm (200 ms / 0.5 mV) ECG Grid
  const minorColor = dark ? 'rgba(20, 184, 166, 0.14)' : 'rgba(225, 29, 72, 0.12)';
  const majorColor = dark ? 'rgba(20, 184, 166, 0.28)' : 'rgba(225, 29, 72, 0.24)';

  const totalXBoxes = Math.round(WINDOW_SEC / SMALL_BOX_SEC);
  const totalYBoxes = Math.round((MV_MAX - MV_MIN) / SMALL_BOX_MV);

  // Minor grid
  gctx.beginPath();
  gctx.lineWidth = 0.75;
  gctx.strokeStyle = minorColor;
  for (let i = 1; i < totalXBoxes; i++) {
    if (i % 5 === 0) continue;
    const x = Math.round(i * SMALL_BOX_SEC * pxPerSec) + 0.5;
    gctx.moveTo(x, 0);
    gctx.lineTo(x, cssH);
  }
  for (let j = 1; j < totalYBoxes; j++) {
    if (j % 5 === 0) continue;
    const y = Math.round(j * SMALL_BOX_MV * pxPerMv) + 0.5;
    gctx.moveTo(0, y);
    gctx.lineTo(cssW, y);
  }
  gctx.stroke();

  // Major 5mm grid
  gctx.beginPath();
  gctx.lineWidth = 1;
  gctx.strokeStyle = majorColor;
  for (let i = 0; i <= totalXBoxes; i += 5) {
    const x = Math.round(i * SMALL_BOX_SEC * pxPerSec) + 0.5;
    gctx.moveTo(x, 0);
    gctx.lineTo(x, cssH);
  }
  for (let j = 0; j <= totalYBoxes; j += 5) {
    const y = Math.round(j * SMALL_BOX_MV * pxPerMv) + 0.5;
    gctx.moveTo(0, y);
    gctx.lineTo(cssW, y);
  }
  gctx.stroke();

  // 3. Lead II scale label on left margin
  gctx.fillStyle = dark ? 'rgba(161, 161, 170, 0.75)' : 'rgba(82, 82, 91, 0.8)';
  gctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
  gctx.fillText('LEAD II · 25 mm/s · 10 mm/mV', 10, 16);

  return off;
}

function getIsDark(): boolean {
  if (typeof document === 'undefined') return true;
  return document.documentElement.classList.contains('dark');
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function EcgMonitorCanvas({
  rhythm,
  blindMode = false,
  blindRevealed = false,
}: EcgMonitorCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isDark, setIsDark] = useState<boolean>(getIsDark);
  const [mode, setMode] = useState<'live' | 'freeze'>(() =>
    getPrefersReducedMotion() ? 'freeze' : 'live'
  );
  const [caliperA, setCaliperA] = useState<number>(1.2);
  const [caliperB, setCaliperB] = useState<number>(2.0);
  const draggingHandleRef = useRef<'a' | 'b' | null>(null);

  // Persistent pixel-indexed sweep buffer & offscreen cached grid refs
  const bufferRef = useRef<Float32Array>(new Float32Array(0));
  const writtenLenRef = useRef<number>(0); // how many columns have been written at least once
  const headPxRef = useRef<number>(0); // integer write-head column in [0, cssW - 1]
  const pxRemainderRef = useRef<number>(0); // fractional pixel accumulator
  const simTimeRef = useRef<number>(0); // continuous simulation time (seconds)
  const lastFrameRef = useRef<number | null>(null);
  const frozenStartRef = useRef<number>(0);
  const gridCacheRef = useRef<{
    canvas: HTMLCanvasElement;
    cssW: number;
    cssH: number;
    dpr: number;
    dark: boolean;
  } | null>(null);

  // Observe Light/Dark theme class changes on <html>
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(root.classList.contains('dark'));
    });
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Reset sweep cleanly when rhythm changes
  useEffect(() => {
    bufferRef.current.fill(0);
    writtenLenRef.current = 0;
    headPxRef.current = 0;
    pxRemainderRef.current = 0;
    simTimeRef.current = 0;
    frozenStartRef.current = 0;
    lastFrameRef.current = null;
  }, [rhythm.id]);

  const drawFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      dpr: number,
      currentMode: 'live' | 'freeze',
      cA: number,
      cB: number,
      dark: boolean
    ) => {
      // 1. Blit cached offscreen ECG grid (re-rendered only on resize or theme change)
      let cache = gridCacheRef.current;
      if (
        !cache ||
        cache.cssW !== width ||
        cache.cssH !== height ||
        cache.dpr !== dpr ||
        cache.dark !== dark
      ) {
        cache = {
          canvas: renderGridToOffscreen(width, height, dpr, dark),
          cssW: width,
          cssH: height,
          dpr,
          dark,
        };
        gridCacheRef.current = cache;
      }
      ctx.drawImage(cache.canvas, 0, 0, width, height);

      const pxPerSec = width / WINDOW_SEC;
      const secPerPx = WINDOW_SEC / width;
      const pxPerMv = height / (MV_MAX - MV_MIN);
      const mvToY = (mv: number) => (MV_MAX - mv) * pxPerMv;

      // 2. Shaded caliper band when frozen
      if (currentMode === 'freeze') {
        const x1 = Math.min(cA, cB) * pxPerSec;
        const x2 = Math.max(cA, cB) * pxPerSec;
        ctx.fillStyle = dark ? 'rgba(20, 184, 166, 0.12)' : 'rgba(15, 118, 110, 0.10)';
        ctx.fillRect(x1, 0, Math.max(1, x2 - x1), height);
      }

      // 3. Stroke pixel-indexed trace with round joins & caps (zero miter-spike popping)
      const traceColor = dark ? '#14B8A6' : '#09090B';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = traceColor;

      const strokeBufferRange = (buf: Float32Array, startPx: number, endPx: number) => {
        if (endPx <= startPx || buf.length === 0) return;
        const clampedEnd = Math.min(endPx, buf.length - 1);
        if (clampedEnd <= startPx) return;
        ctx.beginPath();
        ctx.moveTo(startPx, mvToY(buf[startPx]));
        for (let px = startPx + 1; px <= clampedEnd; px++) {
          ctx.lineTo(px, mvToY(buf[px]));
        }
        ctx.stroke();
      };

      if (currentMode === 'freeze') {
        // Exact same 4x peak-preserving sampling loop for Freeze mode
        const freezeBuf = new Float32Array(width);
        const startSec = frozenStartRef.current;
        for (let px = 0; px < width; px++) {
          freezeBuf[px] = samplePeakPreservingMv(rhythm.id, startSec + px * secPerPx, secPerPx);
        }
        strokeBufferRange(freezeBuf, 0, width - 1);
      } else {
        const buf = bufferRef.current;
        const headPx = headPxRef.current;
        const gapPx = Math.max(1, Math.round(ERASE_GAP_SEC * pxPerSec));
        const writtenLen = writtenLenRef.current;

        // Fresh segment from 0 up to headPx
        if (headPx > 0) {
          strokeBufferRange(buf, 0, headPx);
        }

        // Previous pass segment after the erase gap (uniform trace opacity on both sides)
        const tailStart = headPx + gapPx;
        if (writtenLen >= width && tailStart < width - 1) {
          strokeBufferRange(buf, tailStart, width - 1);
        }
      }

      // 4. Vertical Caliper Lines when frozen
      if (currentMode === 'freeze') {
        const caliperColor = dark ? '#F59E0B' : '#D97706';
        for (const [sec, label] of [
          [cA, 'C1'],
          [cB, 'C2'],
        ] as const) {
          const cx = sec * pxPerSec;
          ctx.beginPath();
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = caliperColor;
          ctx.moveTo(cx, 0);
          ctx.lineTo(cx, height);
          ctx.stroke();
          ctx.setLineDash([]);

          // Bottom handle tag
          ctx.fillStyle = caliperColor;
          ctx.fillRect(cx - 11, height - 20, 22, 16);
          ctx.fillStyle = '#09090B';
          ctx.font = '700 9.5px "JetBrains Mono", ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, cx, height - 9);
          ctx.textAlign = 'start';
        }
      }
    },
    [rhythm.id]
  );

  // Main render + animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(300, Math.floor(rect.width));
      const cssH = Math.max(200, Math.min(270, Math.round(cssW * 0.29)));
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (bufferRef.current.length !== cssW) {
        bufferRef.current = new Float32Array(cssW);
        writtenLenRef.current = 0;
        headPxRef.current = 0;
        pxRemainderRef.current = 0;
        simTimeRef.current = 0;
      }
      return { cssW, cssH, dpr };
    };

    let dims = syncCanvasSize();

    const onResize = () => {
      dims = syncCanvasSize();
      drawFrame(ctx, dims.cssW, dims.cssH, dims.dpr, mode, caliperA, caliperB, isDark);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let rafId = 0;

    if (mode === 'freeze') {
      drawFrame(ctx, dims.cssW, dims.cssH, dims.dpr, 'freeze', caliperA, caliperB, isDark);
    } else {
      lastFrameRef.current = null;
      const tick = (now: number) => {
        if (lastFrameRef.current === null) {
          lastFrameRef.current = now;
        }
        const dt = Math.min(MAX_DT_SEC, Math.max(0, (now - lastFrameRef.current) / 1000));
        lastFrameRef.current = now;

        const { cssW, cssH, dpr } = dims;
        const pxPerSec = cssW / WINDOW_SEC;
        const secPerPx = WINDOW_SEC / cssW;
        const buf = bufferRef.current;

        pxRemainderRef.current += dt * pxPerSec;
        const colsToAdvance = Math.floor(pxRemainderRef.current);
        pxRemainderRef.current -= colsToAdvance;

        for (let k = 0; k < colsToAdvance; k++) {
          const px = headPxRef.current;
          buf[px] = samplePeakPreservingMv(rhythm.id, simTimeRef.current, secPerPx);
          simTimeRef.current += secPerPx;
          if (writtenLenRef.current < cssW) {
            writtenLenRef.current = Math.min(cssW, writtenLenRef.current + 1);
          }
          headPxRef.current = (px + 1) % cssW;
        }

        drawFrame(ctx, cssW, cssH, dpr, 'live', caliperA, caliperB, isDark);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      resizeObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [mode, isDark, caliperA, caliperB, drawFrame]);

  // Caliper pointer helpers
  const clientXToSec = (clientX: number): number => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const rect = canvas.getBoundingClientRect();
    const rel = Math.max(0.05, Math.min(0.95, (clientX - rect.left) / rect.width));
    return Number((rel * WINDOW_SEC).toFixed(3));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'freeze') return;
    const sec = clientXToSec(e.clientX);
    const distA = Math.abs(sec - caliperA);
    const distB = Math.abs(sec - caliperB);
    const handle: 'a' | 'b' = distA <= distB ? 'a' : 'b';
    draggingHandleRef.current = handle;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (handle === 'a') setCaliperA(sec);
    else setCaliperB(sec);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'freeze' || !draggingHandleRef.current) return;
    const sec = clientXToSec(e.clientX);
    if (draggingHandleRef.current === 'a') setCaliperA(sec);
    else setCaliperB(sec);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingHandleRef.current) {
      draggingHandleRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const deltaMs = Math.round(Math.abs(caliperB - caliperA) * 1000);
  const derivedBpm = deltaMs >= 40 ? Math.round(60000 / deltaMs) : null;
  const maskDiagnosis = blindMode && !blindRevealed;

  return (
    <div className="space-y-2.5">
      {/* Top Control Bar: Mode Toggle + Caliper Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Monitor Sweep Mode"
          className="inline-flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 dark:border-[#27272A] dark:bg-[#09090B]"
        >
          <button
            type="button"
            data-testid="ecg-mode-live"
            onClick={() => setMode('live')}
            className={cn(
              'inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium transition-colors duration-150',
              mode === 'live'
                ? 'bg-[#FFFFFF] text-[#18181B] shadow-[0_0_0_1px_#E4E4E7] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:shadow-[0_0_0_1px_#27272A]'
                : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
            )}
          >
            <Play strokeWidth={1.5} className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
            <span>Live Sweep</span>
          </button>
          <button
            type="button"
            data-testid="ecg-mode-freeze"
            onClick={() => setMode('freeze')}
            className={cn(
              'inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium transition-colors duration-150',
              mode === 'freeze'
                ? 'bg-[#FFFFFF] text-[#18181B] shadow-[0_0_0_1px_#E4E4E7] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:shadow-[0_0_0_1px_#27272A]'
                : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
            )}
          >
            <Pause strokeWidth={1.5} className="h-3.5 w-3.5 text-[#D97706] dark:text-[#F59E0B]" />
            <span>Freeze &amp; Calipers</span>
          </button>
        </div>

        {mode === 'freeze' && (
          <div
            data-testid="ecg-caliper-readout"
            className="inline-flex items-center gap-2 rounded-md border border-[#D97706]/40 bg-[#D97706]/10 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#D97706] dark:border-[#F59E0B]/40 dark:text-[#F59E0B]"
          >
            <Ruler strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span>&Delta; {deltaMs} ms</span>
            <span className="opacity-60">·</span>
            <span>{derivedBpm !== null ? `${derivedBpm} BPM` : '--- BPM'}</span>
          </div>
        )}
      </div>

      {/* High-DPI Monitor Frame */}
      <div
        ref={containerRef}
        data-testid="ecg-monitor-frame"
        className="relative w-full overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label={`Lead II ECG trace${maskDiagnosis ? '' : ` for ${rhythm.name}`}`}
          className={cn(
            'block w-full touch-none select-none',
            mode === 'freeze' && 'cursor-ew-resize'
          )}
        />

        {/* Top-Right Numeric Telemetry Readout */}
        <div
          data-testid="ecg-numeric-readout"
          className="pointer-events-none absolute right-2.5 top-2 flex flex-wrap items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 px-2.5 py-1 font-mono text-[10.5px] tabular-nums backdrop-blur-xs dark:border-[#27272A] dark:bg-[#09090B]/90"
        >
          <span>
            <span className="text-[#52525B] dark:text-[#A1A1AA]">HR </span>
            <span className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">
              {maskDiagnosis ? '---' : rhythm.hrDisplay}
            </span>
          </span>
          <span className="hidden sm:inline">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">PR </span>
            <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
              {maskDiagnosis ? '---' : rhythm.prDisplay}
            </span>
          </span>
          <span className="hidden sm:inline">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">QRS </span>
            <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
              {maskDiagnosis ? '---' : rhythm.qrsDisplay}
            </span>
          </span>
          <span className="hidden md:inline">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">QTc </span>
            <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
              {maskDiagnosis ? '---' : rhythm.qtcDisplay}
            </span>
          </span>
        </div>
      </div>

      {mode === 'freeze' && (
        <p className="font-mono text-[10.5px] text-[#52525B] dark:text-[#A1A1AA]">
          Click or drag vertical amber calipers (C1 / C2) across the 6-second strip to measure PR, QRS, or R–R intervals.
        </p>
      )}
    </div>
  );
}
