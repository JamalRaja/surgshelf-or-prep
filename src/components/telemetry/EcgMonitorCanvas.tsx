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

  // Persistent sweep state refs
  const sweepTimeRef = useRef<number>(0);
  const lastFrameRef = useRef<number | null>(null);
  const frozenStartRef = useRef<number>(0);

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
    sweepTimeRef.current = 0;
    frozenStartRef.current = 0;
    lastFrameRef.current = null;
  }, [rhythm.id]);

  const drawFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      currentMode: 'live' | 'freeze',
      sweepSec: number,
      cA: number,
      cB: number,
      dark: boolean
    ) => {
      // 1. Background
      ctx.fillStyle = dark ? '#09090B' : '#FAFAFA';
      ctx.fillRect(0, 0, width, height);

      const pxPerSec = width / WINDOW_SEC;
      const pxPerMv = height / (MV_MAX - MV_MIN);
      const mvToY = (mv: number) => (MV_MAX - mv) * pxPerMv;

      // 2. Calibrated 1mm (40 ms / 0.1 mV) & 5mm (200 ms / 0.5 mV) ECG Grid
      const minorColor = dark ? 'rgba(20, 184, 166, 0.14)' : 'rgba(225, 29, 72, 0.12)';
      const majorColor = dark ? 'rgba(20, 184, 166, 0.28)' : 'rgba(225, 29, 72, 0.24)';

      const totalXBoxes = Math.round(WINDOW_SEC / SMALL_BOX_SEC);
      const totalYBoxes = Math.round((MV_MAX - MV_MIN) / SMALL_BOX_MV);

      // Minor grid
      ctx.beginPath();
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = minorColor;
      for (let i = 1; i < totalXBoxes; i++) {
        if (i % 5 === 0) continue;
        const x = Math.round(i * SMALL_BOX_SEC * pxPerSec) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let j = 1; j < totalYBoxes; j++) {
        if (j % 5 === 0) continue;
        const y = Math.round(j * SMALL_BOX_MV * pxPerMv) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Major 5mm grid
      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = majorColor;
      for (let i = 0; i <= totalXBoxes; i += 5) {
        const x = Math.round(i * SMALL_BOX_SEC * pxPerSec) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let j = 0; j <= totalYBoxes; j += 5) {
        const y = Math.round(j * SMALL_BOX_MV * pxPerMv) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 3. Lead II calibration pulse & scale footer on left margin
      ctx.fillStyle = dark ? 'rgba(161, 161, 170, 0.75)' : 'rgba(82, 82, 91, 0.8)';
      ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('LEAD II · 25 mm/s · 10 mm/mV', 10, 16);

      // 4. Shaded caliper band when frozen
      if (currentMode === 'freeze') {
        const x1 = Math.min(cA, cB) * pxPerSec;
        const x2 = Math.max(cA, cB) * pxPerSec;
        ctx.fillStyle = dark ? 'rgba(20, 184, 166, 0.12)' : 'rgba(15, 118, 110, 0.10)';
        ctx.fillRect(x1, 0, Math.max(1, x2 - x1), height);
      }

      // 5. Parametric ECG Trace (sample every 1.5px for crisp anti-aliased peaks)
      const traceColor = dark ? '#14B8A6' : '#09090B';
      const stepPx = 1.25;

      const drawSegment = (startX: number, endX: number, timeOffsetSec: number) => {
        if (endX <= startX) return;
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = traceColor;

        let started = false;
        for (let x = startX; x <= endX; x += stepPx) {
          const tSample = timeOffsetSec + x / pxPerSec;
          const mv = sampleEcgMv(rhythm.id, tSample);
          const y = mvToY(mv);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      };

      if (currentMode === 'freeze') {
        drawSegment(0, width, frozenStartRef.current);
      } else {
        // Live ICU monitor sweep: cursor wraps across 0..WINDOW_SEC with a moving erase gap ahead
        const cursorSec = sweepSec % WINDOW_SEC;
        const cursorX = cursorSec * pxPerSec;
        const gapPx = ERASE_GAP_SEC * pxPerSec;
        const cycleIdx = Math.floor(sweepSec / WINDOW_SEC);
        const currentCycleBase = cycleIdx * WINDOW_SEC;
        const prevCycleBase = Math.max(0, (cycleIdx - 1) * WINDOW_SEC);

        // Fresh trace from 0 to cursorX
        drawSegment(0, cursorX, currentCycleBase);

        // Previous sweep trace after the erase bar (only once at least 1 cycle has drawn or after initial pass)
        if (cycleIdx > 0 && cursorX + gapPx < width) {
          drawSegment(cursorX + gapPx, width, prevCycleBase);
        }

        // Bright leading phosphor dot at cursor
        const cursorMv = sampleEcgMv(rhythm.id, currentCycleBase + cursorSec);
        ctx.beginPath();
        ctx.arc(cursorX, mvToY(cursorMv), 3.2, 0, Math.PI * 2);
        ctx.fillStyle = dark ? '#5EEAD4' : '#0F766E';
        ctx.fill();
      }

      // 6. Vertical Caliper Lines when frozen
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

          // Top handle tag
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
      return { cssW, cssH };
    };

    let dims = syncCanvasSize();

    const onResize = () => {
      dims = syncCanvasSize();
      drawFrame(ctx, dims.cssW, dims.cssH, mode, sweepTimeRef.current, caliperA, caliperB, isDark);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let rafId = 0;

    if (mode === 'freeze') {
      drawFrame(ctx, dims.cssW, dims.cssH, 'freeze', sweepTimeRef.current, caliperA, caliperB, isDark);
    } else {
      lastFrameRef.current = null;
      const tick = (now: number) => {
        if (lastFrameRef.current === null) {
          lastFrameRef.current = now;
        }
        const dt = Math.min(0.08, (now - lastFrameRef.current) / 1000);
        lastFrameRef.current = now;
        sweepTimeRef.current += dt;
        drawFrame(ctx, dims.cssW, dims.cssH, 'live', sweepTimeRef.current, caliperA, caliperB, isDark);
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
