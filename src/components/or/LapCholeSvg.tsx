import type { SvgHotspot } from '../../types/clinical';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface LapCholeSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

const CALLOUTS: DiagramCallout[] = [
  // Left Gutter (x: 16..205)
  {
    id: 'liver-edge',
    side: 'left',
    anchorX: 318,
    anchorY: 112,
    preferredY: 100,
    lines: ['Inferior Liver Edge', '(Seg IVb / V)'],
  },
  {
    id: 'infundibulum',
    side: 'left',
    anchorX: 306,
    anchorY: 256,
    preferredY: 215,
    lines: ['Infundibulum', "(Hartmann's Pouch)"],
  },
  {
    id: 'cvs-window',
    side: 'left',
    anchorX: 392,
    anchorY: 212,
    preferredY: 315,
    lines: ['Critical View of', 'Safety (CVS)'],
  },
  {
    id: 'cystic-duct',
    side: 'left',
    anchorX: 416,
    anchorY: 294,
    preferredY: 400,
    lines: ['Cystic Duct'],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'common-hepatic-duct',
    side: 'right',
    anchorX: 500,
    anchorY: 204,
    preferredY: 120,
    lines: ['Common Hepatic', 'Duct (CHD)'],
  },
  {
    id: 'cystic-artery',
    side: 'right',
    anchorX: 468,
    anchorY: 220,
    preferredY: 220,
    lines: ['Cystic Artery'],
  },
  {
    id: 'hepatocystic-triangle',
    side: 'right',
    anchorX: 468,
    anchorY: 266,
    preferredY: 310,
    lines: ['Hepatocystic', 'Triangle (Calot)'],
  },
  {
    id: 'common-bile-duct',
    side: 'right',
    anchorX: 500,
    anchorY: 382,
    preferredY: 404,
    lines: ['Common Bile', 'Duct (CBD)'],
  },
];

export function LapCholeSvg({ hotspots, selectedId, onSelect, quizMode }: LapCholeSvgProps) {
  return (
    <AnatomicalDiagramFrame
      ariaLabel="Laparoscopic Cholecystectomy — Hepatocystic Triangle and Critical View of Safety"
      plateTitle="Plate I · Hepatocystic Triangle & Critical View of Safety"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'CEPH', bottom: 'CAUD', left: 'RT', right: 'LT' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* Z1: Liver Edge (Segment IVb/V) */}
          <g {...getLayerProps('liver-edge')}>
            <path
              d="M 244 66 Q 368 54 486 68 Q 564 78 594 128 Q 560 162 484 156 Q 396 150 326 164 Q 266 172 244 138 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.45"
              stroke={isFocused('liver-edge') ? 'var(--anat-active)' : 'var(--anat-organ)'}
              strokeWidth={isFocused('liver-edge') ? 3 : 1.75}
            />
          </g>

          {/* Z2: Hepatocystic Triangle (Surgical Triangle of Calot) */}
          <g {...getLayerProps('hepatocystic-triangle')}>
            <polygon
              points="360,162 496,158 496,304"
              fill="url(#danger-hatch)"
              stroke={
                isFocused('hepatocystic-triangle') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('hepatocystic-triangle') ? 2.8 : 1.5}
              strokeDasharray="5 4"
            />
          </g>

          {/* Z3: Critical View of Safety (CVS) Cleared Window */}
          <g {...getLayerProps('cvs-window')}>
            <polygon
              points="344,174 434,170 426,248 358,248"
              fill="url(#safe-hatch)"
              stroke={isFocused('cvs-window') ? 'var(--anat-active)' : 'var(--anat-fascia)'}
              strokeWidth={isFocused('cvs-window') ? 2.8 : 1.4}
            />
          </g>

          {/* Z4: Gallbladder Body & Infundibulum (Hartmann's Pouch) */}
          <g {...getLayerProps('infundibulum')}>
            <path
              d="M 258 228 C 244 198 264 166 298 174 C 326 182 346 208 358 240 C 366 262 356 292 332 300 C 304 310 274 268 258 228 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.32"
              stroke={isFocused('infundibulum') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('infundibulum') ? 3.2 : 2}
            />
            {/* Inferolateral traction vector */}
            <path
              d="M 294 288 L 260 326"
              stroke="var(--anat-active)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <polygon points="255,332 266,327 259,319" fill="var(--anat-active)" />
          </g>

          {/* Z5: Common Hepatic Duct (CHD) + Right/Left Hepatic Ducts */}
          <g {...getLayerProps('common-hepatic-duct')}>
            <path
              d="M 468 122 L 500 166 M 534 124 L 500 166"
              fill="none"
              stroke={
                isFocused('common-hepatic-duct') ? 'var(--anat-active)' : 'var(--anat-duct)'
              }
              strokeWidth={isFocused('common-hepatic-duct') ? 11 : 8}
              strokeLinecap="round"
            />
            <path
              d="M 500 166 L 500 304"
              fill="none"
              stroke={
                isFocused('common-hepatic-duct') ? 'var(--anat-active)' : 'var(--anat-duct)'
              }
              strokeWidth={isFocused('common-hepatic-duct') ? 14 : 11}
              strokeLinecap="round"
            />
          </g>

          {/* Z6: Cystic Duct */}
          <g {...getLayerProps('cystic-duct')}>
            <path
              d="M 354 274 C 392 278 432 298 494 304"
              fill="none"
              stroke={isFocused('cystic-duct') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('cystic-duct') ? 11 : 8.5}
              strokeLinecap="round"
            />
          </g>

          {/* Z7: Common Bile Duct (CBD) */}
          <g {...getLayerProps('common-bile-duct')}>
            <path
              d="M 500 304 L 500 448"
              fill="none"
              stroke={isFocused('common-bile-duct') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('common-bile-duct') ? 16 : 13}
              strokeLinecap="round"
            />
            {/* Duodenal wall hint */}
            <path
              d="M 476 442 Q 500 468 534 458"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>

          {/* Z8: Right Hepatic Artery & Cystic Artery */}
          <g {...getLayerProps('cystic-artery')}>
            <path
              d="M 544 438 C 542 346 536 276 520 232 C 512 214 494 210 474 216"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M 476 216 C 436 220 392 224 354 242"
              fill="none"
              stroke={isFocused('cystic-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('cystic-artery') ? 8 : 5.5}
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
