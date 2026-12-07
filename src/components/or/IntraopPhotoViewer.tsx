import { useEffect, useMemo, useState } from 'react';
import { Layers, X } from 'lucide-react';
import type { IntraopPhotoConfig } from '../../types/or';
import { cn } from '../../lib/cn';

interface IntraopPhotoViewerProps {
  photo: IntraopPhotoConfig;
  selectedId: string | null;
  onSelectPin: (id: string) => void;
  quizMode: boolean;
  onImageError?: () => void;
}

export function IntraopPhotoViewer({
  photo,
  selectedId,
  onSelectPin,
  quizMode,
  onImageError,
}: IntraopPhotoViewerProps) {
  const [visibleOverlays, setVisibleOverlays] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const ov of photo.overlays ?? []) {
      init[ov.id] = ov.tone === 'safe';
    }
    return init;
  });

  const [revealedQuizIds, setRevealedQuizIds] = useState<Record<string, boolean>>({});
  const [calloutDismissed, setCalloutDismissed] = useState(false);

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

  const isCalloutMasked = Boolean(
    activePin && quizMode && !revealedQuizIds[activePin.id]
  );

  return (
    <div className="space-y-2.5">
      {/* Overlay Control Bar */}
      {photo.overlays && photo.overlays.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-0.5">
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
        </div>
      )}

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
          viewBox="0 0 1000 625"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full select-none"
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
