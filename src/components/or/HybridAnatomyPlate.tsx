import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layers } from 'lucide-react';
import type {
  HybridPlateConfig,
  HybridPlateOverlay,
  OrProcedure,
  ThemeMode,
} from '../../types/clinical';
import anatomyAttributions from '../../data/or/anatomyAttributions.json';
import { cn } from '../../lib/cn';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface AnatomyAttribution {
  procedureId: string;
  fileName: string;
  title: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

interface HybridAnatomyPlateProps {
  procedure: OrProcedure;
  plate: HybridPlateConfig;
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
  theme: ThemeMode;
}

const PLATE_BOUNDS = { x: 200, y: 24, width: 440, height: 472, rx: 12 } as const;

function overlayColors(tone: HybridPlateOverlay['tone'], isDark: boolean) {
  switch (tone) {
    case 'crimson':
      return {
        stroke: isDark ? '#EF4444' : '#DC2626',
        fill: isDark ? 'rgba(239, 68, 68, 0.14)' : 'rgba(220, 38, 38, 0.10)',
        badgeBg: isDark ? '#1F1215' : '#FEF2F2',
        badgeText: isDark ? '#FCA5A5' : '#B91C1C',
      };
    case 'amber':
      return {
        stroke: isDark ? '#F59E0B' : '#D97706',
        fill: isDark ? 'rgba(245, 158, 11, 0.14)' : 'rgba(217, 119, 6, 0.10)',
        badgeBg: isDark ? '#1C160C' : '#FFFBEB',
        badgeText: isDark ? '#FCD34D' : '#B45309',
      };
    case 'teal':
    default:
      return {
        stroke: isDark ? '#14B8A6' : '#0F766E',
        fill: isDark ? 'rgba(20, 184, 166, 0.14)' : 'rgba(15, 118, 110, 0.10)',
        badgeBg: isDark ? '#0D1F1E' : '#F0FDFA',
        badgeText: isDark ? '#5EEAD4' : '#0F766E',
      };
  }
}

function DevCalibrationGrid() {
  const xs = Array.from({ length: 22 }, (_, i) => i * 40); // 0..840
  const ys = Array.from({ length: 14 }, (_, i) => i * 40); // 0..520

  return (
    <g
      data-testid="dev-calibration-grid"
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      {/* 40px vertical & horizontal grid lines */}
      {xs.map((x) => (
        <line
          key={`gx-${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={520}
          stroke={x % 80 === 0 ? 'rgba(20, 184, 166, 0.35)' : 'rgba(161, 161, 170, 0.22)'}
          strokeWidth={x % 80 === 0 ? 0.9 : 0.6}
          strokeDasharray={x % 80 === 0 ? undefined : '2 3'}
        />
      ))}
      {ys.map((y) => (
        <line
          key={`gy-${y}`}
          x1={0}
          y1={y}
          x2={840}
          y2={y}
          stroke={y % 80 === 0 ? 'rgba(20, 184, 166, 0.35)' : 'rgba(161, 161, 170, 0.22)'}
          strokeWidth={y % 80 === 0 ? 0.9 : 0.6}
          strokeDasharray={y % 80 === 0 ? undefined : '2 3'}
        />
      ))}

      {/* Crosshairs every 80px */}
      {xs
        .filter((x) => x > 0 && x < 840 && x % 80 === 0)
        .flatMap((x) =>
          ys
            .filter((y) => y > 0 && y < 520 && y % 80 === 0)
            .map((y) => (
              <g key={`xh-${x}-${y}`} stroke="#0F766E" strokeWidth="1" opacity="0.7">
                <line x1={x - 5} y1={y} x2={x + 5} y2={y} />
                <line x1={x} y1={y - 5} x2={x} y2={y + 5} />
              </g>
            ))
        )}

      {/* Top (x) coordinate labels */}
      {xs
        .filter((x) => x > 0 && x < 840)
        .map((x) => (
          <text
            key={`lx-${x}`}
            x={x + 2}
            y={11}
            fill="#0F766E"
            fontSize="9"
            fontWeight="600"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
          >
            {x}
          </text>
        ))}

      {/* Left (y) coordinate labels */}
      {ys
        .filter((y) => y > 0 && y < 520)
        .map((y) => (
          <text
            key={`ly-${y}`}
            x={4}
            y={y - 2}
            fill="#0F766E"
            fontSize="9"
            fontWeight="600"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
          >
            {y}
          </text>
        ))}
    </g>
  );
}

export function HybridAnatomyPlate({
  procedure,
  plate,
  selectedId,
  onSelect,
  quizMode,
  theme,
}: HybridAnatomyPlateProps) {
  const uid = useId().replace(/:/g, '');
  const [searchParams] = useSearchParams();
  const isDark = theme === 'dark';

  const showDevGrid = import.meta.env.DEV && searchParams.get('grid') === '1';

  const [visibleOverlays, setVisibleOverlays] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const ov of plate.overlays ?? []) {
      initial[ov.id] = ov.defaultVisible ?? true;
    }
    return initial;
  });

  const callouts = useMemo<DiagramCallout[]>(
    () =>
      plate.hotspots.map((h) => ({
        id: h.id,
        side: h.side,
        anchorX: h.targetX,
        anchorY: h.targetY,
        preferredY: h.preferredY,
        lines: h.lines,
        isRisk: h.isRisk,
      })),
    [plate.hotspots]
  );

  const hotspotCoordMap = useMemo(
    () => new Map(plate.hotspots.map((h) => [h.id, h])),
    [plate.hotspots]
  );

  const attribution = useMemo<AnatomyAttribution | undefined>(
    () =>
      (anatomyAttributions as AnatomyAttribution[]).find(
        (entry) => entry.procedureId === procedure.id
      ),
    [procedure.id]
  );

  const maskId = `hybrid-spotlight-mask-${uid}`;
  const blurId = `hybrid-spotlight-blur-${uid}`;

  return (
    <div className="space-y-2">
      {/* Toggleable Surgical Overlay Strip (Layer 2 controls) */}
      {plate.overlays && plate.overlays.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-1 pt-0.5">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            <Layers strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span>Overlays</span>
          </span>
          {plate.overlays.map((ov) => {
            const active = !!visibleOverlays[ov.id];
            return (
              <button
                key={ov.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setVisibleOverlays((prev) => ({ ...prev, [ov.id]: !prev[ov.id] }))
                }
                className={cn(
                  'rounded border px-2 py-0.5 font-mono text-[10px] font-medium transition-colors duration-150',
                  active
                    ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                    : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                )}
              >
                {ov.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Standardized 840x520 AnatomicalDiagramFrame hosting Layers 0..3 + optional Dev Grid */}
      <AnatomicalDiagramFrame
        ariaLabel={`${procedure.name} interactive anatomical diagram`}
        plateTitle={procedure.svgTitle}
        hotspots={procedure.hotspots}
        callouts={callouts}
        selectedId={selectedId}
        onSelect={onSelect}
        quizMode={quizMode}
        compass={plate.compass}
        canvasBounds={PLATE_BOUNDS}
        hideDefaultCanvasChrome
        topOverlay={import.meta.env.DEV && showDevGrid ? <DevCalibrationGrid /> : undefined}
      >
        {(helpers) => {
          const activeTarget = helpers.focusedId
            ? hotspotCoordMap.get(helpers.focusedId)
            : undefined;
          const spotlightRadius = activeTarget?.spotlightRadius ?? 34;

          return (
            <>
              {/* Spotlight Mask & Feathered Blur Definitions */}
              <defs>
                <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
                <mask id={maskId}>
                  <rect
                    x={PLATE_BOUNDS.x}
                    y={PLATE_BOUNDS.y}
                    width={PLATE_BOUNDS.width}
                    height={PLATE_BOUNDS.height}
                    fill="white"
                  />
                  {activeTarget && (
                    <circle
                      cx={activeTarget.targetX}
                      cy={activeTarget.targetY}
                      r={spotlightRadius}
                      fill="black"
                      filter={`url(#${blurId})`}
                    />
                  )}
                </mask>
              </defs>

              {/* LAYER 0: Neutral Backing Card + Sanitized Base Plate */}
              <g data-layer="base-plate">
                <rect
                  x={PLATE_BOUNDS.x}
                  y={PLATE_BOUNDS.y}
                  width={PLATE_BOUNDS.width}
                  height={PLATE_BOUNDS.height}
                  rx={PLATE_BOUNDS.rx}
                  fill={isDark ? '#141417' : '#FFFFFF'}
                  stroke={isDark ? '#27272A' : '#E4E4E7'}
                  strokeWidth="1"
                />
                <image
                  href={plate.assetUrl}
                  x={PLATE_BOUNDS.x + 12}
                  y={PLATE_BOUNDS.y + 12}
                  width={PLATE_BOUNDS.width - 24}
                  height={PLATE_BOUNDS.height - 24}
                  preserveAspectRatio={`xMidYMid ${plate.aspectFit ?? 'meet'}`}
                />
              </g>

              {/* LAYER 1: Focus Spotlight Mask (dims surrounding anatomy when hovered/selected) */}
              {activeTarget && (
                <rect
                  data-layer="spotlight-mask"
                  x={PLATE_BOUNDS.x}
                  y={PLATE_BOUNDS.y}
                  width={PLATE_BOUNDS.width}
                  height={PLATE_BOUNDS.height}
                  rx={PLATE_BOUNDS.rx}
                  fill={isDark ? 'rgba(9, 9, 11, 0.52)' : 'rgba(250, 250, 250, 0.58)'}
                  mask={`url(#${maskId})`}
                  style={{ pointerEvents: 'none', transition: 'opacity 150ms ease' }}
                />
              )}

              {/* LAYER 2: Toggleable Surgical Overlays (1.5px dashed polygons/paths + monospace badges) */}
              {plate.overlays && plate.overlays.length > 0 && (
                <g data-layer="surgical-overlays" style={{ pointerEvents: 'none' }}>
                  {plate.overlays
                    .filter((ov) => visibleOverlays[ov.id])
                    .map((ov) => {
                      const colors = overlayColors(ov.tone, isDark);
                      const badgeW = Math.max(88, ov.label.length * 6.2 + 16);
                      return (
                        <g key={ov.id} data-overlay-id={ov.id}>
                          {ov.d && (
                            <path
                              d={ov.d}
                              fill={colors.fill}
                              stroke={colors.stroke}
                              strokeWidth="1.5"
                              strokeDasharray="5 3"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                          )}
                          {ov.points && (
                            <polygon
                              points={ov.points}
                              fill={colors.fill}
                              stroke={colors.stroke}
                              strokeWidth="1.5"
                              strokeDasharray="5 3"
                              strokeLinejoin="round"
                            />
                          )}
                          {/* Crisp Monospace Overlay Badge */}
                          <rect
                            x={ov.badgeX - badgeW / 2}
                            y={ov.badgeY - 10}
                            width={badgeW}
                            height={20}
                            rx="4"
                            fill={colors.badgeBg}
                            stroke={colors.stroke}
                            strokeWidth="1"
                          />
                          <text
                            x={ov.badgeX}
                            y={ov.badgeY + 3.5}
                            textAnchor="middle"
                            fill={colors.badgeText}
                            fontSize="9.5"
                            fontWeight="600"
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                          >
                            {ov.label}
                          </text>
                        </g>
                      );
                    })}
                </g>
              )}
            </>
          );
        }}
      </AnatomicalDiagramFrame>

      {/* LAYER 4: Quiet Attribution Footer */}
      {attribution && (
        <div
          data-layer="attribution-footer"
          className="flex flex-wrap items-center justify-between gap-2 px-1.5 pb-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]"
        >
          <span>
            Adapted from{' '}
            <a
              href={attribution.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#E4E4E7] underline-offset-2 transition-colors duration-150 hover:text-[#0F766E] dark:decoration-[#27272A] dark:hover:text-[#14B8A6]"
            >
              {attribution.author}
            </a>{' '}
            via Wikimedia Commons (
            <a
              href={attribution.licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#E4E4E7] underline-offset-2 transition-colors duration-150 hover:text-[#0F766E] dark:decoration-[#27272A] dark:hover:text-[#14B8A6]"
            >
              {attribution.license}
            </a>
            )
          </span>
        </div>
      )}
    </div>
  );
}
