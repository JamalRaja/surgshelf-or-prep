import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { HotspotCategory, SvgHotspot } from '../../types/clinical';
import { AnatomyDefs } from './AnatomyDefs';

export interface DiagramCallout {
  id: string;
  side: 'left' | 'right';
  /** Anchor coordinate on the central anatomy */
  anchorX: number;
  anchorY: number;
  /** Optional preferred vertical position in the gutter; defaults to anchorY */
  preferredY?: number;
  /** Optional 1- or 2-line display text override (defaults to hotspot.shortLabel) */
  lines?: [string] | [string, string];
  /** Flags this landmark as a Structure at Risk (muted crimson indicator) */
  isRisk?: boolean;
}

export interface CanvasBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
}

export interface OrientationCompass {
  top: string;
  bottom: string;
  left: string;
  right: string;
}

export interface AnatomyLayerHelpers {
  focusedId: string | null;
  selectedId: string | null;
  hoveredId: string | null;
  isFocused: (id: string) => boolean;
  isDimmed: (id: string) => boolean;
  getLayerProps: (id: string) => {
    onClick: () => void;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    style: CSSProperties;
    className: string;
  };
}

interface AnatomicalDiagramFrameProps {
  ariaLabel: string;
  plateTitle?: string;
  hotspots: SvgHotspot[];
  callouts: DiagramCallout[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
  compass?: OrientationCompass;
  canvasBounds?: CanvasBounds;
  hideDefaultCanvasChrome?: boolean;
  topOverlay?: ReactNode;
  children: (helpers: AnatomyLayerHelpers) => ReactNode;
}

const MIN_GUTTER_Y = 64;
const MAX_GUTTER_Y = 462;
const MIN_LABEL_SPACING = 44; // Strictly >= 42px to prevent 2-line collisions

interface PositionedCallout extends DiagramCallout {
  labelY: number;
  badgeIndex: number;
  linesResolved: string[];
  category: HotspotCategory;
}

function estimateLineWidth(text: string): number {
  let w = 0;
  for (const ch of text) {
    if (ch === ' ') w += 3.4;
    else if ('ilI1.,\':;|![]'.includes(ch)) w += 3.6;
    else if ('WMmwΔ'.includes(ch)) w += 9.0;
    else if (ch >= 'A' && ch <= 'Z') w += 7.5;
    else w += 6.3;
  }
  return Math.ceil(w);
}

function splitIntoLines(text: string): string[] {
  if (text.length <= 21) return [text];
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= 20) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function categoryTokenColor(category: HotspotCategory): string {
  switch (category) {
    case 'vessel':
      return 'var(--anat-artery)';
    case 'nerve':
      return 'var(--anat-nerve)';
    case 'duct':
      return 'var(--anat-duct)';
    case 'triangle':
      return 'var(--anat-active)';
    case 'landmark':
      return 'var(--anat-fascia)';
  }
}

/**
 * Distributes callout labels along a single gutter while enforcing a strict
 * minimum vertical gap (>= 42px) and keeping all labels inside [MIN_GUTTER_Y, MAX_GUTTER_Y].
 */
function distributeSide(items: DiagramCallout[]): Array<DiagramCallout & { labelY: number }> {
  if (items.length === 0) return [];
  const sorted = [...items].sort(
    (a, b) => (a.preferredY ?? a.anchorY) - (b.preferredY ?? b.anchorY)
  );

  const ys = sorted.map((item) =>
    Math.max(MIN_GUTTER_Y, Math.min(MAX_GUTTER_Y, item.preferredY ?? item.anchorY))
  );

  // Forward pass: push overlapping labels downward
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] < ys[i - 1] + MIN_LABEL_SPACING) {
      ys[i] = ys[i - 1] + MIN_LABEL_SPACING;
    }
  }

  // Backward pass: clamp bottom edge and push upward cleanly
  if (ys[ys.length - 1] > MAX_GUTTER_Y) {
    ys[ys.length - 1] = MAX_GUTTER_Y;
    for (let i = ys.length - 2; i >= 0; i--) {
      if (ys[i] > ys[i + 1] - MIN_LABEL_SPACING) {
        ys[i] = ys[i + 1] - MIN_LABEL_SPACING;
      }
    }
  }

  // Final safety clamp on top edge
  if (ys[0] < MIN_GUTTER_Y) {
    ys[0] = MIN_GUTTER_Y;
    for (let i = 1; i < ys.length; i++) {
      ys[i] = Math.max(ys[i], ys[i - 1] + MIN_LABEL_SPACING);
    }
  }

  return sorted.map((item, idx) => ({ ...item, labelY: Math.round(ys[idx]) }));
}

export function AnatomicalDiagramFrame({
  ariaLabel,
  plateTitle,
  hotspots,
  callouts,
  selectedId,
  onSelect,
  quizMode,
  compass = { top: 'SUP', bottom: 'INF', left: 'MED', right: 'LAT' },
  canvasBounds = { x: 225, y: 35, width: 390, height: 450, rx: 8 },
  hideDefaultCanvasChrome = false,
  topOverlay,
  children,
}: AnatomicalDiagramFrameProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [revealedQuizIds, setRevealedQuizIds] = useState<Record<string, boolean>>({});
  const clipId = `anatomy-clip-${canvasBounds.x}-${canvasBounds.y}-${canvasBounds.width}-${canvasBounds.height}`;

  // Reset revealed quiz badges whenever Quiz Labels mode is toggled
  useEffect(() => {
    setRevealedQuizIds({});
  }, [quizMode, ariaLabel]);

  const focusedId = hoveredId ?? selectedId;

  const hotspotMap = useMemo(
    () => new Map(hotspots.map((h) => [h.id, h])),
    [hotspots]
  );

  const positionedCallouts = useMemo<PositionedCallout[]>(() => {
    const leftDistributed = distributeSide(callouts.filter((c) => c.side === 'left'));
    const rightDistributed = distributeSide(callouts.filter((c) => c.side === 'right'));

    const all = [...leftDistributed, ...rightDistributed];
    return all.map((item, idx) => {
      const hs = hotspotMap.get(item.id);
      const rawLabel = hs?.shortLabel ?? item.id;
      return {
        ...item,
        labelY: item.labelY,
        badgeIndex: idx + 1,
        linesResolved: item.lines ? [...item.lines] : splitIntoLines(rawLabel),
        category: hs?.category ?? 'landmark',
      };
    });
  }, [callouts, hotspotMap]);

  const handleSelectHotspot = (id: string) => {
    if (quizMode) {
      setRevealedQuizIds((prev) => ({ ...prev, [id]: true }));
    }
    onSelect(id);
  };

  const helpers: AnatomyLayerHelpers = {
    focusedId,
    selectedId,
    hoveredId,
    isFocused: (id: string) => focusedId === id,
    isDimmed: (id: string) => Boolean(focusedId && focusedId !== id),
    getLayerProps: (id: string) => ({
      onClick: () => handleSelectHotspot(id),
      onMouseEnter: () => setHoveredId(id),
      onMouseLeave: () => setHoveredId((prev) => (prev === id ? null : prev)),
      style: {
        opacity: focusedId && focusedId !== id ? 0.32 : 1,
        transition: 'opacity 150ms ease, stroke-width 150ms ease',
      },
      className: 'cursor-pointer',
    }),
  };

  return (
    <svg
      viewBox="0 0 840 520"
      role="img"
      aria-label={ariaLabel}
      className="block h-auto w-full select-none rounded-xl"
      style={{ backgroundColor: 'var(--anat-frame-bg)' }}
    >
      <AnatomyDefs />

      {/* Outer Textbook Plate Background */}
      <rect x="0" y="0" width="840" height="520" fill="var(--anat-frame-bg)" />

      {/* Subtle Plate Header Rule */}
      {plateTitle && (
        <text
          x="420"
          y="16"
          textAnchor="middle"
          fill="var(--anat-muted)"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {plateTitle.toUpperCase()}
        </text>
      )}

      {/* ==================== CENTRAL ANATOMY CANVAS ==================== */}
      <defs>
        <clipPath id={clipId}>
          <rect
            x={canvasBounds.x}
            y={canvasBounds.y}
            width={canvasBounds.width}
            height={canvasBounds.height}
            rx={canvasBounds.rx ?? 8}
          />
        </clipPath>
      </defs>

      {!hideDefaultCanvasChrome && (
        <>
          <rect
            x={canvasBounds.x}
            y={canvasBounds.y}
            width={canvasBounds.width}
            height={canvasBounds.height}
            rx={canvasBounds.rx ?? 8}
            fill="var(--anat-canvas-bg)"
            stroke="var(--anat-border)"
            strokeWidth="1"
          />
          <rect
            x={canvasBounds.x}
            y={canvasBounds.y}
            width={canvasBounds.width}
            height={canvasBounds.height}
            rx={canvasBounds.rx ?? 8}
            fill="url(#blueprint-dot-grid)"
          />
        </>
      )}

      {/* Procedure-Specific Z-Ordered Anatomical Layers */}
      <g clipPath={`url(#${clipId})`}>{children(helpers)}</g>

      {/* ==================== ORIENTATION COMPASS (Bottom-Left of Central Canvas) ==================== */}
      <g aria-hidden="true" opacity="0.72" style={{ pointerEvents: 'none' }}>
        <rect
          x={canvasBounds.x + 9}
          y={canvasBounds.y + canvasBounds.height - 61}
          width="66"
          height="52"
          rx="6"
          fill="var(--anat-frame-bg)"
          fillOpacity="0.82"
          stroke="var(--anat-border)"
          strokeWidth="0.9"
        />
        {/* Crosshair */}
        <line
          x1={canvasBounds.x + 42}
          y1={canvasBounds.y + canvasBounds.height - 45}
          x2={canvasBounds.x + 42}
          y2={canvasBounds.y + canvasBounds.height - 25}
          stroke="var(--anat-muted)"
          strokeWidth="1"
        />
        <line
          x1={canvasBounds.x + 30}
          y1={canvasBounds.y + canvasBounds.height - 35}
          x2={canvasBounds.x + 54}
          y2={canvasBounds.y + canvasBounds.height - 35}
          stroke="var(--anat-muted)"
          strokeWidth="1"
        />
        {/* Cardinal labels */}
        <text
          x={canvasBounds.x + 42}
          y={canvasBounds.y + canvasBounds.height - 49}
          textAnchor="middle"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {compass.top}
        </text>
        <text
          x={canvasBounds.x + 42}
          y={canvasBounds.y + canvasBounds.height - 14}
          textAnchor="middle"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {compass.bottom}
        </text>
        <text
          x={canvasBounds.x + 26}
          y={canvasBounds.y + canvasBounds.height - 32.5}
          textAnchor="end"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {compass.left}
        </text>
        <text
          x={canvasBounds.x + 58}
          y={canvasBounds.y + canvasBounds.height - 32.5}
          textAnchor="start"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {compass.right}
        </text>
      </g>

      {/* ==================== AUTO-DISTRIBUTED LEADER LINES & GUTTER LABELS ==================== */}
      <g>
        {positionedCallouts.map((c) => {
          const isActive = focusedId === c.id;
          const isDimmed = Boolean(focusedId && focusedId !== c.id);
          const isLeft = c.side === 'left';

          // Compute clean gutter bounds relative to canvasBounds so labels never collide with the plate
          const leftGutterRight = Math.min(205, canvasBounds.x - 10);
          const rightGutterLeft = Math.max(635, canvasBounds.x + canvasBounds.width + 10);
          const lineStartX = isLeft ? leftGutterRight + 2 : rightGutterLeft - 2;
          const elbowX = isLeft ? canvasBounds.x - 4 : canvasBounds.x + canvasBounds.width + 4;
          const polylinePoints = `${lineStartX},${c.labelY} ${elbowX},${c.labelY} ${c.anchorX},${c.anchorY}`;

          const badgeNum = String(c.badgeIndex).padStart(2, '0');
          const hideLabelForQuiz = quizMode && !revealedQuizIds[c.id];
          const dotColor = isActive
            ? 'var(--anat-active)'
            : c.isRisk
              ? 'var(--anat-danger)'
              : categoryTokenColor(c.category);

          // Resolve exact display lines (with [01] prefix when revealed in Quiz Mode)
          const displayLines = c.linesResolved.map((line, lineIdx) =>
            quizMode && lineIdx === 0 ? `[${badgeNum}] ${line}` : line
          );
          const textW = Math.max(...displayLines.map(estimateLineWidth), 32);

          // Inline 6px crimson danger dot (r=3, gap=6px -> 12px inline allowance)
          const showInlineRiskDot = Boolean(c.isRisk && !hideLabelForQuiz);
          const dotAllowance = showInlineRiskDot ? 12 : 0;
          const padX = 10; // ~px-2.5
          const pillH = displayLines.length > 1 ? 36 : 26; // ~py-1.5
          const pillY = c.labelY - pillH / 2;
          const maxLeftPillW = leftGutterRight - 8;
          const maxRightPillW = 832 - rightGutterLeft;
          const pillW = Math.min(
            isLeft ? maxLeftPillW : maxRightPillW,
            textW + dotAllowance + padX * 2
          );
          const pillX = isLeft ? leftGutterRight - pillW : rightGutterLeft;

          // Inline dot & text X positions anchored strictly inside the tight label group
          const textX = isLeft
            ? leftGutterRight - padX
            : rightGutterLeft + padX + dotAllowance;
          const riskDotCx = isLeft
            ? Math.max(pillX + 7, textX - textW - 9)
            : rightGutterLeft + padX + 3;

          // Crisp readable contrast in both Light and Dark modes (never drops to muddy dark red)
          const labelFill = isActive
            ? 'var(--anat-active)'
            : c.isRisk
              ? 'var(--anat-danger)'
              : isDimmed
                ? 'var(--anat-label-dim)'
                : 'var(--anat-ink)';
          const labelOpacity = isActive
            ? 1
            : isDimmed
              ? c.isRisk
                ? 'var(--anat-danger-dim-opacity)'
                : 0.9
              : 1;
          const leaderStroke = isActive
            ? 'var(--anat-active)'
            : c.isRisk
              ? 'var(--anat-danger)'
              : 'var(--anat-leader)';
          const leaderOpacity = isActive ? 1 : isDimmed ? 0.36 : c.isRisk ? 0.65 : 0.8;

          return (
            <g
              key={c.id}
              data-callout-id={c.id}
              data-callout-side={c.side}
              data-callout-y={c.labelY}
              onClick={() => handleSelectHotspot(c.id)}
              onMouseEnter={() => setHoveredId(c.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === c.id ? null : prev))}
              className="cursor-pointer"
            >
              {/* Invisible generous touch hit area in gutter */}
              <rect
                x={pillX - 6}
                y={c.labelY - 19}
                width={pillW + 12}
                height={38}
                rx="6"
                fill="transparent"
              />

              {/* Tight Fit-Content Active Label Pill (no oversized empty box extending to edge) */}
              {isActive && !hideLabelForQuiz && (
                <rect
                  data-active-pill={c.id}
                  x={pillX}
                  y={pillY}
                  width={pillW}
                  height={pillH}
                  rx="6"
                  fill="var(--anat-badge-bg)"
                  stroke="var(--anat-active)"
                  strokeWidth="1"
                />
              )}

              {/* 22px invisible tap target centered directly on (anchorX, anchorY) */}
              <circle cx={c.anchorX} cy={c.anchorY} r="22" fill="transparent" />

              {/* 2-Segment Elbow Leader Polyline */}
              <polyline
                points={polylinePoints}
                fill="none"
                stroke={leaderStroke}
                strokeOpacity={leaderOpacity}
                strokeWidth={isActive ? 1.8 : 1}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ transition: 'stroke-width 150ms ease, stroke 150ms ease, stroke-opacity 150ms ease' }}
              />

              {/* Crisp Ringed Anchor Target (crisp teal double ring when active) */}
              {isActive && (
                <circle
                  cx={c.anchorX}
                  cy={c.anchorY}
                  r="11"
                  fill="none"
                  stroke="var(--anat-active)"
                  strokeOpacity="0.35"
                  strokeWidth="1.25"
                />
              )}
              <circle
                cx={c.anchorX}
                cy={c.anchorY}
                r={isActive ? 6.5 : 5}
                fill="none"
                stroke={dotColor}
                strokeOpacity={isActive ? 0.95 : isDimmed ? 0.35 : 0.45}
                strokeWidth={isActive ? 1.5 : 1.1}
              />
              <circle
                cx={c.anchorX}
                cy={c.anchorY}
                r={isActive ? 3.5 : 2.8}
                fill={dotColor}
                fillOpacity={isActive ? 1 : isDimmed ? 0.55 : 1}
                stroke="var(--anat-canvas-bg)"
                strokeWidth="1.4"
              />

              {/* Gutter Label OR Quiz Monospace Badge */}
              {hideLabelForQuiz ? (
                <g style={{ opacity: isActive ? 1 : isDimmed ? 0.72 : 1 }}>
                  <rect
                    x={isLeft ? leftGutterRight - 48 : rightGutterLeft + 2}
                    y={c.labelY - 12}
                    width="46"
                    height="24"
                    rx="5"
                    fill="var(--anat-badge-bg)"
                    stroke={isActive ? 'var(--anat-active)' : c.isRisk ? 'var(--anat-danger)' : 'var(--anat-border)'}
                    strokeWidth={isActive ? 1.5 : 1}
                  />
                  <text
                    x={isLeft ? leftGutterRight - 25 : rightGutterLeft + 25}
                    y={c.labelY + 4}
                    textAnchor="middle"
                    fill={isActive ? 'var(--anat-active)' : c.isRisk ? 'var(--anat-danger)' : 'var(--anat-ink)'}
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                  >
                    [{badgeNum}]
                  </text>
                </g>
              ) : (
                <g style={{ opacity: labelOpacity, transition: 'opacity 150ms ease' }}>
                  {showInlineRiskDot && (
                    <circle
                      data-risk-dot={c.id}
                      cx={riskDotCx}
                      cy={c.labelY}
                      r="3"
                      fill="var(--anat-danger)"
                    />
                  )}
                  <text
                    x={textX}
                    y={displayLines.length > 1 ? c.labelY - 4 : c.labelY + 4}
                    textAnchor={isLeft ? 'end' : 'start'}
                    fill={labelFill}
                    fontSize="11.5"
                    fontWeight={isActive ? '700' : '600'}
                  >
                    {displayLines.map((line, lineIdx) => (
                      <tspan key={lineIdx} x={textX} dy={lineIdx === 0 ? 0 : 14}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* Optional top overlay (e.g. dev-only calibration grid) */}
      {topOverlay}
    </svg>
  );
}
