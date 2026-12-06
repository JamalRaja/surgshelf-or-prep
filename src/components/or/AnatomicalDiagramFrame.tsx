import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { HotspotCategory, SvgHotspot } from '../../types/clinical';

export interface DiagramCallout {
  id: string;
  side: 'left' | 'right';
  /** Anchor coordinate on the central anatomy (x: 225..615, y: 35..485) */
  anchorX: number;
  anchorY: number;
  /** Optional preferred vertical position in the gutter; defaults to anchorY */
  preferredY?: number;
  /** Optional 1- or 2-line display text override (defaults to hotspot.shortLabel) */
  lines?: [string] | [string, string];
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
  children,
}: AnatomicalDiagramFrameProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [revealedQuizIds, setRevealedQuizIds] = useState<Record<string, boolean>>({});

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
      <defs>
        {/* 24px Subtle Blueprint Dot Grid (opacity 0.06) */}
        <pattern
          id="blueprint-dot-grid"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="12"
            cy="12"
            r="1.35"
            fill="var(--anat-grid-dot)"
            opacity="0.06"
          />
        </pattern>

        {/* Translucent 45-degree Danger-Zone Hatch Pattern (opacity 0.18) */}
        <pattern
          id="danger-hatch"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="var(--anat-artery)"
            strokeWidth="2"
            opacity="0.18"
          />
        </pattern>

        {/* Secondary Nerve/Caution 45-degree Hatch Pattern */}
        <pattern
          id="nerve-hatch"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="var(--anat-nerve)"
            strokeWidth="2"
            opacity="0.22"
          />
        </pattern>

        {/* Cleared Surgical Window (CVS / Safe Plane) Hatch Pattern */}
        <pattern
          id="safe-hatch"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="var(--anat-active)"
            strokeWidth="1.6"
            opacity="0.22"
          />
        </pattern>

        {/* Strict Central Anatomy Clip Region (x: 225..615, y: 35..485) */}
        <clipPath id="anatomy-canvas-clip">
          <rect x="225" y="35" width="390" height="450" rx="8" />
        </clipPath>
      </defs>

      {/* Outer Textbook Plate Background */}
      <rect x="0" y="0" width="840" height="520" fill="var(--anat-frame-bg)" />

      {/* Subtle Plate Header Rule */}
      {plateTitle && (
        <text
          x="420"
          y="22"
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

      {/* ==================== CENTRAL ANATOMY CANVAS (x: 225..615, y: 35..485) ==================== */}
      <rect
        x="225"
        y="35"
        width="390"
        height="450"
        rx="8"
        fill="var(--anat-canvas-bg)"
        stroke="var(--anat-border)"
        strokeWidth="1"
      />
      <rect
        x="225"
        y="35"
        width="390"
        height="450"
        rx="8"
        fill="url(#blueprint-dot-grid)"
      />

      {/* Procedure-Specific Z-Ordered Anatomical Layers */}
      <g clipPath="url(#anatomy-canvas-clip)">{children(helpers)}</g>

      {/* ==================== ORIENTATION COMPASS (Bottom-Left of Central Canvas) ==================== */}
      <g aria-hidden="true" opacity="0.72" style={{ pointerEvents: 'none' }}>
        <rect
          x="234"
          y="424"
          width="66"
          height="52"
          rx="6"
          fill="var(--anat-frame-bg)"
          fillOpacity="0.82"
          stroke="var(--anat-border)"
          strokeWidth="0.9"
        />
        {/* Crosshair */}
        <line x1="267" y1="440" x2="267" y2="460" stroke="var(--anat-muted)" strokeWidth="1" />
        <line x1="255" y1="450" x2="279" y2="450" stroke="var(--anat-muted)" strokeWidth="1" />
        {/* Cardinal labels */}
        <text
          x="267"
          y="436"
          textAnchor="middle"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {compass.top}
        </text>
        <text
          x="267"
          y="471"
          textAnchor="middle"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {compass.bottom}
        </text>
        <text
          x="251"
          y="452.5"
          textAnchor="end"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {compass.left}
        </text>
        <text
          x="283"
          y="452.5"
          textAnchor="start"
          fill="var(--anat-muted)"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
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

          // Strict gutter bounds: Left x: 16..205 | Right x: 635..824
          const labelX = isLeft ? 202 : 638;
          const lineStartX = isLeft ? 208 : 632;
          const elbowX = isLeft ? 218 : 622;
          const polylinePoints = `${lineStartX},${c.labelY} ${elbowX},${c.labelY} ${c.anchorX},${c.anchorY}`;

          const badgeNum = String(c.badgeIndex).padStart(2, '0');
          const hideLabelForQuiz = quizMode && !revealedQuizIds[c.id];
          const dotColor = isActive ? 'var(--anat-active)' : categoryTokenColor(c.category);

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
              style={{
                opacity: isDimmed ? 0.32 : 1,
                transition: 'opacity 150ms ease',
              }}
            >
              {/* Invisible generous hit target in gutter for effortless mobile tapping */}
              <rect
                x={isLeft ? 16 : 635}
                y={c.labelY - 19}
                width={189}
                height={38}
                rx="6"
                fill={isActive ? 'var(--anat-badge-bg)' : 'transparent'}
                stroke={isActive ? 'var(--anat-active)' : 'transparent'}
                strokeWidth={isActive ? 1 : 0}
              />

              {/* 2-Segment Elbow Leader Polyline (1px default, thickened on active) */}
              <polyline
                points={polylinePoints}
                fill="none"
                stroke={isActive ? 'var(--anat-active)' : 'var(--anat-leader)'}
                strokeWidth={isActive ? 1.8 : 1}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ transition: 'stroke-width 150ms ease, stroke 150ms ease' }}
              />

              {/* 3px Anchor Dot with 1.5px Background Halo Ring */}
              <circle
                cx={c.anchorX}
                cy={c.anchorY}
                r={isActive ? 4 : 3}
                fill={dotColor}
                stroke="var(--anat-canvas-bg)"
                strokeWidth="1.5"
              />

              {/* Gutter Label OR Quiz Monospace Badge */}
              {hideLabelForQuiz ? (
                <g>
                  <rect
                    x={isLeft ? 156 : 638}
                    y={c.labelY - 12}
                    width="46"
                    height="24"
                    rx="5"
                    fill="var(--anat-badge-bg)"
                    stroke={isActive ? 'var(--anat-active)' : 'var(--anat-border)'}
                    strokeWidth={isActive ? 1.5 : 1}
                  />
                  <text
                    x={isLeft ? 179 : 661}
                    y={c.labelY + 4}
                    textAnchor="middle"
                    fill={isActive ? 'var(--anat-active)' : 'var(--anat-ink)'}
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                  >
                    [{badgeNum}]
                  </text>
                </g>
              ) : (
                <text
                  x={labelX}
                  y={c.linesResolved.length > 1 ? c.labelY - 4 : c.labelY + 4}
                  textAnchor={isLeft ? 'end' : 'start'}
                  fill={isActive ? 'var(--anat-active)' : 'var(--anat-ink)'}
                  fontSize="12"
                  fontWeight={isActive ? '700' : '600'}
                >
                  {c.linesResolved.map((line, lineIdx) => (
                    <tspan
                      key={lineIdx}
                      x={labelX}
                      dy={lineIdx === 0 ? 0 : 14}
                    >
                      {quizMode && lineIdx === 0 ? `[${badgeNum}] ${line}` : line}
                    </tspan>
                  ))}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
