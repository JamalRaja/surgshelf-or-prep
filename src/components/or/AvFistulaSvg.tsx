import type { SvgHotspot } from '../../types/clinical';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface AvFistulaSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

const CALLOUTS: DiagramCallout[] = [
  // Left Gutter
  {
    id: 'cephalic-vein-arm',
    side: 'left',
    anchorX: 350,
    anchorY: 126,
    preferredY: 98,
    lines: ['Upper-Arm Cephalic', 'Vein (Brachioceph.)'],
  },
  {
    id: 'cephalic-vein-wrist',
    side: 'left',
    anchorX: 362,
    anchorY: 298,
    preferredY: 204,
    lines: ['Distal Cephalic', 'Vein (Forearm)'],
  },
  {
    id: 'sbrn',
    side: 'left',
    anchorX: 356,
    anchorY: 368,
    preferredY: 306,
    lines: ['Superficial Branch', 'of Radial Nerve'],
  },
  {
    id: 'anastomosis-thrill',
    side: 'left',
    anchorX: 390,
    anchorY: 416,
    preferredY: 406,
    lines: ['End-to-Side AV', 'Anastomosis'],
  },
  // Right Gutter
  {
    id: 'basilic-vein',
    side: 'right',
    anchorX: 492,
    anchorY: 120,
    preferredY: 98,
    lines: ['Basilic Vein', '(Transposition)'],
  },
  {
    id: 'brachial-artery',
    side: 'right',
    anchorX: 430,
    anchorY: 180,
    preferredY: 196,
    lines: ['Brachial Artery', '(Antecubital)'],
  },
  {
    id: 'median-nerve',
    side: 'right',
    anchorX: 448,
    anchorY: 288,
    preferredY: 296,
    lines: ['Median Nerve', '(Medial to Artery)'],
  },
  {
    id: 'radial-artery',
    side: 'right',
    anchorX: 396,
    anchorY: 362,
    preferredY: 396,
    lines: ['Radial Artery', '(Brescia-Cimino)'],
  },
];

export function AvFistulaSvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: AvFistulaSvgProps) {
  return (
    <AnatomicalDiagramFrame
      ariaLabel="Upper-Extremity AV Fistula Creation — Radiocephalic and Brachiocephalic Anatomy"
      plateTitle="Plate VI · Upper-Extremity Dialysis Access & Nerve Danger Zones"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'PROX', bottom: 'DIST', left: 'LAT', right: 'MED' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* Arm Silhouette Reference */}
          <path
            d="M 316 54 L 518 54 L 504 238 L 484 456 L 352 456 L 334 238 Z"
            fill="var(--anat-fascia)"
            fillOpacity="0.08"
            stroke="var(--anat-fascia)"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <line
            x1="334"
            y1="238"
            x2="504"
            y2="238"
            stroke="var(--anat-fascia)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Z1: Brachial Artery */}
          <g {...getLayerProps('brachial-artery')}>
            <path
              d="M 428 66 L 424 242"
              fill="none"
              stroke={isFocused('brachial-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('brachial-artery') ? 13 : 10}
              strokeLinecap="round"
            />
          </g>

          {/* Ulnar Artery reference */}
          <path
            d="M 424 242 C 446 286 456 356 456 440"
            fill="none"
            stroke="var(--anat-artery)"
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity="0.38"
          />

          {/* Z2: Radial Artery */}
          <g {...getLayerProps('radial-artery')}>
            <path
              d="M 424 242 C 402 282 392 352 392 444"
              fill="none"
              stroke={isFocused('radial-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('radial-artery') ? 10.5 : 8}
              strokeLinecap="round"
            />
          </g>

          {/* Z3: Upper-Arm Cephalic Vein */}
          <g {...getLayerProps('cephalic-vein-arm')}>
            <path
              d="M 348 66 C 350 130 358 190 366 240"
              fill="none"
              stroke={isFocused('cephalic-vein-arm') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('cephalic-vein-arm') ? 11.5 : 9}
              strokeLinecap="round"
            />
            <path
              d="M 366 240 C 388 232 408 226 422 224"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth="4.5"
              strokeDasharray="4 3"
              opacity="0.78"
            />
          </g>

          {/* Z4: Distal Cephalic Vein */}
          <g {...getLayerProps('cephalic-vein-wrist')}>
            <path
              d="M 366 240 C 362 302 360 356 368 394 C 372 408 380 416 390 416"
              fill="none"
              stroke={
                isFocused('cephalic-vein-wrist') ? 'var(--anat-active)' : 'var(--anat-vein)'
              }
              strokeWidth={isFocused('cephalic-vein-wrist') ? 10.5 : 8}
              strokeLinecap="round"
            />
          </g>

          {/* Z5: Basilic Vein */}
          <g {...getLayerProps('basilic-vein')}>
            <path
              d="M 494 66 C 492 132 486 190 480 240"
              fill="none"
              stroke={isFocused('basilic-vein') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('basilic-vein') ? 11.5 : 9}
              strokeLinecap="round"
            />
          </g>

          {/* Z6: Median Nerve */}
          <g {...getLayerProps('median-nerve')}>
            <path
              d="M 452 68 L 448 250 C 442 302 432 364 428 442"
              fill="none"
              stroke={isFocused('median-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('median-nerve') ? 7.5 : 4.8}
              strokeLinecap="round"
            />
          </g>

          {/* Z7: Superficial Branch of Radial Nerve (Wrist) */}
          <g {...getLayerProps('sbrn')}>
            <path
              d="M 378 312 C 366 346 354 384 348 438"
              fill="none"
              stroke={isFocused('sbrn') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('sbrn') ? 6.5 : 4.2}
              strokeLinecap="round"
              strokeDasharray="5 3"
            />
          </g>

          {/* Z8: End-to-Side AV Anastomosis (Thrill & Bruit Zone) */}
          <g {...getLayerProps('anastomosis-thrill')}>
            <circle
              cx="390"
              cy="416"
              r="18"
              fill="url(#safe-hatch)"
              stroke={
                isFocused('anastomosis-thrill') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('anastomosis-thrill') ? 3.2 : 2.2}
            />
            <circle cx="390" cy="416" r="4.5" fill="var(--anat-artery)" />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
