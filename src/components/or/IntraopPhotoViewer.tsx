import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Crosshair, Layers, X } from 'lucide-react';
import { toast } from 'sonner';
import type { IntraopPhotoConfig } from '../../types/or';
import { cn } from '../../lib/cn';

interface IntraopPhotoViewerProps {
  photo: IntraopPhotoConfig;
  selectedId: string | null;
  onSelectPin: (id: string) => void;
  quizMode: boolean;
  onImageError?: () => void;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function IntraopPhotoViewer({
  photo,
  selectedId,
  onSelectPin,
  quizMode,
  onImageError,
}: IntraopPhotoViewerProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [visibleOverlays, setVisibleOverlays] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const ov of photo.overlays ?? []) {
      init[ov.id] = ov.tone === 'safe';
    }
    return init;
  });

  const [revealedQuizIds, setRevealedQuizIds] = useState<Record<string, boolean>>({});
  const [calloutDismissed, setCalloutDismissed] = useState(false);

  // Dev-only pin & polygon calibration state
  const [calibrating, setCalibrating] = useState(false);
  const [polyPoints, setPolyPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [lastPin, setLastPin] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setRevealedQuizIds({});
  }, [quizMode, photo.imageUrl]);

  useEffect(() => {
    const init: Record<string, boolean> = {};
    for (const ov of photo.overlays ?? []) {
      init[ov.id] = ov.tone === 'safe';
    }
    setVisibleOverlays(init);
    setCalloutDismissed(false);
    setPolyPoints([]);
    setLastPin(null);
  }, [photo]);

  const activePin = useMemo(() => {
    if (!photo.pins.length) return null;
    return photo.pins.find((p) => p.id === selectedId) ?? photo.pins[0];
  }, [photo.pins, selectedId]);

  const activePinIndex = useMemo(() => {
    if (!activePin) return -1;
    return photo.pins.findIndex((p) => p.id === activePin.id);
  }, [photo.pins, activePin]);

  const handlePinClick = (pinId: string) => {
    if (quizMode) {
      setRevealedQuizIds((prev) => ({ ...prev, [pinId]: true }));
    }
    setCalloutDismissed(false);
    onSelectPin(pinId);
  };

  const handleSvgCalibrateClick = async (e: MouseEvent<SVGSVGElement>) => {
    if (!import.meta.env.DEV || !calibrating || !svgRef.current) return;
    const ctm = svgRef.current.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const x = Math.max(0, Math.min(1000, Math.round(pt.x)));
    const y = Math.max(0, Math.min(625, Math.round(pt.y)));

    if (e.shiftKey) {
      const nextPoly = [...polyPoints, { x, y }];
      setPolyPoints(nextPoly);
      const ptsStr = nextPoly.map((p) => `${p.x},${p.y}`).join(' ');
      await copyToClipboard(ptsStr);
      toast.success(`Polygon (${nextPoly.length} pts) copied`, { description: ptsStr });
    } else {
      setLastPin({ x, y });
      const json = JSON.stringify({ x, y });
      await copyToClipboard(json);
      toast.success('Pin coordinates copied', { description: json });
    }
  };

  const isCalloutMasked = Boolean(
    activePin && quizMode && !revealedQuizIds[activePin.id]
  );

  return (
    <div className="space-y-2.5">
      {/* Top Overlay & Dev Calibration Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {photo.overlays && photo.overlays.length > 0 && (
            <>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                <Layers strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Overlays</span>
              </span>
              {photo.overlays.map((ov) => {
                const isOn = !!visibleOverlays[ov.id];
                const isDanger = ov.tone === 'danger';
                return (
                  <button
                    key={ov.id}
                    type="button"
                    aria-pressed={isOn}
                    data-testid={`photo-overlay-toggle-${ov.id}`}
                    onClick={() =>
                      setVisibleOverlays((prev) => ({ ...prev, [ov.id]: !prev[ov.id] }))
                    }
                    className={cn(
                      'rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors duration-150',
                      isOn
                        ? isDanger
                          ? 'border-[#EF4444] bg-[#EF4444]/15 text-[#DC2626] dark:text-[#FCA5A5]'
                          : 'border-[#0F766E] bg-[#0F766E]/12 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                        : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    {ov.label}
                  </button>
                );
              })}
            </>
          )}
        </div>

        {/* Dev-Only Pin Calibrator (stripped completely from production builds) */}
        {import.meta.env.DEV && (
          <div className="flex items-center gap-1.5">
            {calibrating && polyPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setPolyPoints([])}
                className="rounded border border-[#E4E4E7] px-2 py-0.5 font-mono text-[10px] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA]"
              >
                Clear Poly ({polyPoints.length})
              </button>
            )}
            <button
              type="button"
              data-testid="dev-calibrate-pins-toggle"
              aria-pressed={calibrating}
              onClick={() => setCalibrating((prev) => !prev)}
              title="Click to copy {x, y}; Shift+Click to trace overlay polygon"
              className={cn(
                'inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] font-medium transition-colors duration-150',
                calibrating
                  ? 'border-[#14B8A6] bg-[#14B8A6]/15 text-[#0F766E] dark:text-[#14B8A6]'
                  : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
              )}
            >
              <Crosshair strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>{calibrating ? 'Calibrating (Shift=Poly)' : 'Calibrate Pins'}</span>
            </button>
          </div>
        )}
      </div>

      {/* 16:10 Matte Frame (#09090B, 1px #27272A border) */}
      <div
        data-testid="intraop-photo-frame"
        className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#27272A] bg-[#09090B]"
      >
        <img
          src={photo.imageUrl}
          alt={photo.caption}
          onError={() => onImageError?.()}
          className="h-full w-full select-none object-cover"
          draggable={false}
        />

        {/* Aligned 1000x625 Interactive SVG Annotation Layer */}
        <svg
          ref={svgRef}
          viewBox="0 0 1000 625"
          preserveAspectRatio="none"
          onClick={import.meta.env.DEV ? handleSvgCalibrateClick : undefined}
          className={cn(
            'absolute inset-0 h-full w-full select-none',
            import.meta.env.DEV && calibrating && 'cursor-crosshair'
          )}
        >
          {/* Toggleable Translucent Surgical Overlays */}
          {photo.overlays?.map((ov) => {
            if (!visibleOverlays[ov.id]) return null;
            const isDanger = ov.tone === 'danger';
            return (
              <g key={ov.id} data-photo-overlay-id={ov.id} style={{ pointerEvents: 'none' }}>
                <polygon
                  points={ov.points}
                  fill={isDanger ? 'rgba(239, 68, 68, 0.16)' : 'rgba(20, 184, 166, 0.16)'}
                  stroke={isDanger ? '#EF4444' : '#14B8A6'}
                  strokeWidth="2"
                  strokeDasharray="8 5"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* Dev-Only Live Calibration Polygon & Pin Preview */}
          {import.meta.env.DEV && calibrating && polyPoints.length > 0 && (
            <g style={{ pointerEvents: 'none' }}>
              <polyline
                points={polyPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="rgba(20, 184, 166, 0.12)"
                stroke="#14B8A6"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              {polyPoints.map((p, idx) => (
                <circle key={idx} cx={p.x} cy={p.y} r="4.5" fill="#14B8A6" stroke="#09090B" strokeWidth="1.5" />
              ))}
            </g>
          )}
          {import.meta.env.DEV && calibrating && lastPin && (
            <circle
              cx={lastPin.x}
              cy={lastPin.y}
              r="5"
              fill="#F59E0B"
              stroke="#09090B"
              strokeWidth="1.5"
              style={{ pointerEvents: 'none' }}
            />
          )}

          {/* Crisp Numbered Dark-Glass Pin Markers ([01]–[06]) */}
          {photo.pins.map((pin, idx) => {
            const isActive = activePin?.id === pin.id;
            const num = String(idx + 1).padStart(2, '0');
            const strokeColor = isActive
              ? '#14B8A6'
              : pin.isDanger
                ? '#EF4444'
                : '#E4E4E7';

            return (
              <g
                key={pin.id}
                data-photo-pin-id={pin.id}
                onClick={(e) => {
                  if (import.meta.env.DEV && calibrating) return;
                  e.stopPropagation();
                  handlePinClick(pin.id);
                }}
                className="cursor-pointer"
              >
                {/* Generous 28px invisible touch target */}
                <circle cx={pin.x} cy={pin.y} r="28" fill="transparent" />

                {/* Active Outer Teal Ring */}
                {isActive && (
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r="23"
                    fill="none"
                    stroke="#14B8A6"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                )}

                {/* Dark-Glass Pin Pill */}
                <rect
                  x={pin.x - 20}
                  y={pin.y - 13}
                  width="40"
                  height="26"
                  rx="13"
                  fill={isActive ? 'rgba(15, 118, 110, 0.92)' : 'rgba(9, 9, 11, 0.84)'}
                  stroke={strokeColor}
                  strokeWidth={isActive ? 2 : 1.5}
                />

                {/* Optional inline crimson dot inside danger pin when unselected */}
                {pin.isDanger && !isActive && (
                  <circle cx={pin.x - 13} cy={pin.y} r="2.5" fill="#EF4444" />
                )}

                <text
                  x={pin.isDanger && !isActive ? pin.x + 2 : pin.x}
                  y={pin.y + 4}
                  textAnchor="middle"
                  fill={isActive ? '#FFFFFF' : pin.isDanger ? '#FCA5A5' : '#F4F4F5'}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                >
                  [{num}]
                </text>
              </g>
            );
          })}
        </svg>

        {/* Compact Floating Dark-Glass Callout Card (auto-flips to top when bottom pin selected; stacks cleanly below photo on mobile) */}
        {activePin && !calloutDismissed && (
          <div
            data-testid="photo-floating-callout"
            className={cn(
              'hidden sm:block sm:absolute sm:left-3 sm:max-w-md rounded-md border border-[#27272A] bg-[#09090B]/90 px-3 py-2.5 backdrop-blur-sm',
              activePin.y > 370 ? 'sm:top-3' : 'sm:bottom-3'
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[10px] font-semibold text-[#14B8A6]">
                    [{String(activePinIndex + 1).padStart(2, '0')}]
                  </span>
                  {activePin.isDanger && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F87171]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                      Danger Zone
                    </span>
                  )}
                </div>

                {isCalloutMasked ? (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedQuizIds((prev) => ({ ...prev, [activePin.id]: true }))
                    }
                    className="mt-0.5 text-left font-mono text-xs font-semibold text-[#F4F4F5] underline decoration-[#14B8A6] underline-offset-2"
                  >
                    Tap to reveal landmark name
                  </button>
                ) : (
                  <div className="mt-0.5 text-xs font-semibold text-[#F4F4F5]">
                    {activePin.label}
                  </div>
                )}

                <p className="mt-1 text-[11px] leading-snug text-[#A1A1AA]">
                  {activePin.pearl}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCalloutDismissed(true)}
                aria-label="Hide floating callout"
                className="shrink-0 rounded p-0.5 text-[#A1A1AA] transition-colors duration-150 hover:text-[#F4F4F5]"
              >
                <X strokeWidth={1.5} className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Compact Callout Card (below 16:10 photo so all pins stay unobstructed on 390px screens) */}
      {activePin && !calloutDismissed && (
        <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 dark:border-[#27272A] dark:bg-[#09090B] sm:hidden">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                  [{String(activePinIndex + 1).padStart(2, '0')}]
                </span>
                {activePin.isDanger && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                    Danger Zone
                  </span>
                )}
              </div>
              {isCalloutMasked ? (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedQuizIds((prev) => ({ ...prev, [activePin.id]: true }))
                  }
                  className="mt-0.5 text-left font-mono text-xs font-semibold text-[#18181B] underline decoration-[#0F766E] underline-offset-2 dark:text-[#F4F4F5] dark:decoration-[#14B8A6]"
                >
                  Tap to reveal landmark name
                </button>
              ) : (
                <div className="mt-0.5 text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {activePin.label}
                </div>
              )}
              <p className="mt-1 text-[11px] leading-snug text-[#52525B] dark:text-[#A1A1AA]">
                {activePin.pearl}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Caption & Credit Footer */}
      <div className="space-y-0.5 px-1 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
        <p className="leading-snug">{photo.caption}</p>
        <p className="font-mono text-[10px] opacity-80">{photo.credit}</p>
      </div>
    </div>
  );
}
