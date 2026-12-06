import type { SvgHotspot } from '../../types/clinical';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface ThyroidectomySvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

const CALLOUTS: DiagramCallout[] = [
  // Left Gutter
  {
    id: 'ebsln',
    side: 'left',
    anchorX: 432,
    anchorY: 108,
    preferredY: 96,
    lines: ['External Branch of', 'Sup. Laryngeal N.'],
  },
  {
    id: 'berry-ligament',
    side: 'left',
    anchorX: 446,
    anchorY: 176,
    preferredY: 184,
    lines: ['Ligament of Berry', '(RLN Danger Site)'],
  },
  {
    id: 'trachea-cricoid',
    side: 'left',
    anchorX: 374,
    anchorY: 266,
    preferredY: 278,
    lines: ['Trachea, Cricoid', '& Isthmus'],
  },
  {
    id: 'rln',
    side: 'left',
    anchorX: 458,
    anchorY: 382,
    preferredY: 388,
    lines: ['Recurrent Laryngeal', 'Nerve (RLN)'],
  },
  // Right Gutter
  {
    id: 'superior-thyroid-vessels',
    side: 'right',
    anchorX: 520,
    anchorY: 104,
    preferredY: 98,
    lines: ['Superior Thyroid', 'Artery & Vein'],
  },
  {
    id: 'superior-parathyroid',
    side: 'right',
    anchorX: 504,
    anchorY: 224,
    preferredY: 204,
    lines: ['Superior Parathyroid', '(4th Pouch · Post.)'],
  },
  {
    id: 'inferior-thyroid-artery',
    side: 'right',
    anchorX: 544,
    anchorY: 312,
    preferredY: 304,
    lines: ['Inferior Thyroid', 'Artery (ITA)'],
  },
  {
    id: 'inferior-parathyroid',
    side: 'right',
    anchorX: 512,
    anchorY: 342,
    preferredY: 396,
    lines: ['Inferior Parathyroid', '(3rd Pouch · Ant.)'],
  },
];

export function ThyroidectomySvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: ThyroidectomySvgProps) {
  return (
    <AnatomicalDiagramFrame
      ariaLabel="Thyroidectomy — Posterolateral Thyroid Bed, RLN, EBSLN, and Parathyroids"
      plateTitle="Plate III · Posterolateral Thyroid Bed — RLN & Parathyroid Anatomy"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'SUP', bottom: 'INF', left: 'MED', right: 'LAT' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* Z1: Trachea, Cricoid Cartilage & Thyroid Lobe / Isthmus */}
          <g {...getLayerProps('trachea-cricoid')}>
            <rect
              x="366"
              y="84"
              width="78"
              height="32"
              rx="9"
              fill="var(--anat-fascia)"
              fillOpacity="0.22"
              stroke={isFocused('trachea-cricoid') ? 'var(--anat-active)' : 'var(--anat-fascia)'}
              strokeWidth={isFocused('trachea-cricoid') ? 2.8 : 1.6}
            />
            <rect
              x="372"
              y="118"
              width="66"
              height="310"
              rx="10"
              fill="var(--anat-fascia)"
              fillOpacity="0.12"
              stroke={isFocused('trachea-cricoid') ? 'var(--anat-active)' : 'var(--anat-fascia)'}
              strokeWidth={isFocused('trachea-cricoid') ? 2.8 : 1.5}
            />
            {[140, 172, 204, 236, 268, 300, 332, 364, 396].map((y) => (
              <line
                key={y}
                x1="378"
                y1={y}
                x2="432"
                y2={y}
                stroke="var(--anat-fascia)"
                strokeOpacity="0.45"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            ))}
            {/* Intact contralateral left lobe + midline isthmus */}
            <path
              d="M 366 244 C 338 244 312 226 310 188 C 308 152 328 134 348 144 C 364 152 372 192 372 232 L 438 232 L 438 278 L 372 278 C 368 312 350 338 330 328 C 310 318 308 282 328 260"
              fill="var(--anat-organ)"
              fillOpacity="0.34"
              stroke="var(--anat-organ)"
              strokeWidth="1.5"
            />
            {/* Retracted ipsilateral thyroid lobe exposing posterior bed */}
            <path
              d="M 438 156 C 464 140 494 156 496 208 C 498 266 492 332 462 342 C 446 348 438 316 438 278 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.52"
              stroke="var(--anat-organ)"
              strokeWidth="1.8"
            />
          </g>

          {/* Z2: Ligament of Berry (Suspensory Ligament — #1 RLN Danger Zone) */}
          <g {...getLayerProps('berry-ligament')}>
            <polygon
              points="434,146 474,156 466,202 434,196"
              fill="url(#danger-hatch)"
              stroke={isFocused('berry-ligament') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('berry-ligament') ? 2.8 : 1.6}
              strokeDasharray="4 3"
            />
          </g>

          {/* Z3: Superior Thyroid Artery & Vein */}
          <g {...getLayerProps('superior-thyroid-vessels')}>
            <path
              d="M 552 68 C 516 90 490 120 474 152"
              fill="none"
              stroke={
                isFocused('superior-thyroid-vessels') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('superior-thyroid-vessels') ? 8.5 : 6}
              strokeLinecap="round"
            />
            <path
              d="M 564 76 C 528 98 500 128 484 158"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth="3.8"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* Z4: External Branch of Superior Laryngeal Nerve (EBSLN) */}
          <g {...getLayerProps('ebsln')}>
            <path
              d="M 508 60 C 478 82 454 96 436 108"
              fill="none"
              stroke={isFocused('ebsln') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('ebsln') ? 6.5 : 4.2}
              strokeLinecap="round"
              strokeDasharray="6 3"
            />
            <circle cx="436" cy="108" r="4.5" fill="var(--anat-nerve)" />
          </g>

          {/* Z5: Inferior Thyroid Artery (ITA) */}
          <g {...getLayerProps('inferior-thyroid-artery')}>
            <path
              d="M 588 358 C 562 326 540 298 492 284"
              fill="none"
              stroke={
                isFocused('inferior-thyroid-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('inferior-thyroid-artery') ? 8.5 : 6}
              strokeLinecap="round"
            />
            {/* Terminal parathyroid capsular branches */}
            <path
              d="M 522 294 L 502 228"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="2.8"
              opacity="0.85"
            />
            <path
              d="M 520 296 L 510 338"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="2.8"
              opacity="0.85"
            />
          </g>

          {/* Z6: Recurrent Laryngeal Nerve (RLN) */}
          <g {...getLayerProps('rln')}>
            <path
              d="M 456 434 C 458 366 464 310 464 264 C 464 220 458 190 448 160"
              fill="none"
              stroke={isFocused('rln') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('rln') ? 8 : 5.2}
              strokeLinecap="round"
            />
          </g>

          {/* Z7: Superior Parathyroid Gland */}
          <g {...getLayerProps('superior-parathyroid')}>
            <ellipse
              cx="502"
              cy="224"
              rx="12"
              ry="9"
              fill="var(--anat-duct)"
              stroke={
                isFocused('superior-parathyroid') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('superior-parathyroid') ? 3.2 : 1.8}
            />
          </g>

          {/* Z8: Inferior Parathyroid Gland */}
          <g {...getLayerProps('inferior-parathyroid')}>
            <ellipse
              cx="510"
              cy="340"
              rx="12"
              ry="9"
              fill="var(--anat-duct)"
              stroke={
                isFocused('inferior-parathyroid') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('inferior-parathyroid') ? 3.2 : 1.8}
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
