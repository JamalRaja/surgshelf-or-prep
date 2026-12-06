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
  // Left Gutter (x: 16..205)
  {
    id: 'cephalic-vein-arm',
    side: 'left',
    anchorX: 350,
    anchorY: 126,
    preferredY: 96,
    lines: ['Upper-Arm Cephalic', 'Vein (Brachioceph.)'],
  },
  {
    id: 'cephalic-vein-wrist',
    side: 'left',
    anchorX: 362,
    anchorY: 298,
    preferredY: 202,
    lines: ['Distal Cephalic', 'Vein (Forearm)'],
  },
  {
    id: 'sbrn',
    side: 'left',
    anchorX: 354,
    anchorY: 372,
    preferredY: 306,
    lines: ['Superficial Branch', 'of Radial Nerve'],
  },
  {
    id: 'anastomosis-thrill',
    side: 'left',
    anchorX: 392,
    anchorY: 416,
    preferredY: 408,
    lines: ['End-to-Side AV', 'Anastomosis'],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'basilic-vein',
    side: 'right',
    anchorX: 492,
    anchorY: 122,
    preferredY: 96,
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
    anchorY: 290,
    preferredY: 298,
    lines: ['Median Nerve', '(Medial to Artery)'],
  },
  {
    id: 'radial-artery',
    side: 'right',
    anchorX: 396,
    anchorY: 362,
    preferredY: 398,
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
          {/* ==================== Z1 (DEEPEST): ORGANIC ARM & FOREARM SILHOUETTE ==================== */}
          <path
            d="M 314 54 C 318 118 326 180 334 238 C 338 312 344 386 352 456 C 396 462 440 462 484 456 C 492 386 498 312 504 238 C 512 180 518 118 522 54"
            fill="var(--anat-fascia)"
            fillOpacity="0.08"
            stroke="var(--anat-fascia)"
            strokeWidth="1.5"
            strokeOpacity="0.35"
            strokeDasharray="6 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle antecubital flexor crease curve */}
          <path
            d="M 336 238 C 392 246 448 246 502 238"
            fill="none"
            stroke="var(--anat-fascia)"
            strokeWidth="1.25"
            strokeOpacity="0.4"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />

          {/* ==================== Z2 (DEEP NEUROVASCULAR): MEDIAN NERVE & BRACHIAL/RADIAL/ULNAR ARTERIES ==================== */}
          {/* Median Nerve coursing immediately medial to brachial artery */}
          <g {...getLayerProps('median-nerve')}>
            <path
              d="M 452 64 C 450 132 450 194 448 252 C 444 316 436 382 432 446"
              fill="none"
              stroke={isFocused('median-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('median-nerve') ? 4.6 : 3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Anterior interosseous motor branch hint (1.25px) */}
            <path
              d="M 446 272 C 438 298 432 324 428 352"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.25"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
          </g>

          {/* Ulnar Artery (deep medial forearm reference) */}
          <path
            d="M 426 242 C 444 282 454 352 456 444"
            fill="none"
            stroke="var(--anat-artery)"
            strokeWidth="3.5"
            strokeOpacity="0.32"
            strokeLinecap="round"
          />

          {/* Brachial Artery (Upper arm → Antecubital bifurcation) */}
          <g {...getLayerProps('brachial-artery')}>
            <path
              d="M 422 64 C 420 124 418 184 418 242 L 430 242 C 432 184 434 124 434 64 Z"
              fill="var(--anat-artery)"
              fillOpacity="0.38"
              stroke={isFocused('brachial-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('brachial-artery') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 426 72 C 425 128 424 184 424 236"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* Radial Artery (Lateral forearm → Wrist Brescia-Cimino inflow) */}
          <g {...getLayerProps('radial-artery')}>
            <path
              d="M 418 242 C 402 280 390 348 388 446 L 398 446 C 400 350 412 284 430 242 Z"
              fill="var(--anat-artery)"
              fillOpacity="0.38"
              stroke={isFocused('radial-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('radial-artery') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 422 250 C 408 286 396 350 393 440"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z3 (DEEP MEDIAL VEIN): BASILIC VEIN (TRANSPOSITION) ==================== */}
          <g {...getLayerProps('basilic-vein')}>
            <path
              d="M 488 64 C 488 128 482 186 476 238 L 486 240 C 492 186 498 128 498 64 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.34"
              stroke={isFocused('basilic-vein') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('basilic-vein') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 493 74 C 492 132 486 186 481 234"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z4 (SUPERFICIAL LATERAL): CEPHALIC VEIN & SUPERFICIAL RADIAL NERVE ==================== */}
          {/* Superficial Branch of Radial Nerve (SBRN — running beside distal cephalic vein) */}
          <g {...getLayerProps('sbrn')}>
            <path
              d="M 378 308 C 366 344 354 384 348 442"
              fill="none"
              stroke={isFocused('sbrn') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('sbrn') ? 4.2 : 2.8}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Dorsal first web space terminal twig */}
            <path
              d="M 356 396 C 348 412 342 426 336 440"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.25"
              strokeOpacity="0.75"
              strokeLinecap="round"
            />
          </g>

          {/* Upper-Arm Cephalic Vein + Median Cubital Perforator Arch */}
          <g {...getLayerProps('cephalic-vein-arm')}>
            <path
              d="M 344 64 C 346 128 354 188 362 240 L 372 238 C 364 186 356 128 354 64 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.38"
              stroke={isFocused('cephalic-vein-arm') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('cephalic-vein-arm') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Median cubital bridging vein across antecubital fossa */}
            <path
              d="M 368 238 C 392 228 412 222 424 220"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth="2.8"
              strokeDasharray="4 3"
              strokeOpacity="0.78"
              strokeLinecap="round"
            />
            <path
              d="M 349 74 C 352 132 358 186 366 232"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* Distal Forearm Cephalic Vein curving into Spatulated Cobra-Head Anastomosis */}
          <g {...getLayerProps('cephalic-vein-wrist')}>
            <path
              d="M 362 240 C 358 302 356 358 364 396 C 368 412 378 422 390 422 L 392 410 C 382 410 376 402 374 390 C 366 354 368 300 372 238 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.42"
              stroke={
                isFocused('cephalic-vein-wrist') ? 'var(--anat-active)' : 'var(--anat-vein)'
              }
              strokeWidth={isFocused('cephalic-vein-wrist') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 366 248 C 362 304 362 356 370 394 C 374 406 380 414 388 416"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z5 (ANTERIORMOST): END-TO-SIDE AV ANASTOMOSIS (THRILL & BRUIT ZONE) ==================== */}
          <g {...getLayerProps('anastomosis-thrill')}>
            {/* Organic hatched anastomosis highlight window */}
            <path
              d="M 374 412 C 378 396 404 394 410 410 C 416 426 398 438 384 432 C 374 428 372 420 374 412 Z"
              fill="url(#safe-hatch)"
              stroke={
                isFocused('anastomosis-thrill') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('anastomosis-thrill') ? 2.4 : 1.5}
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Continuous 6-0 Prolene spatulated heel-to-toe suture line & thrill wave */}
            <path
              d="M 390 406 C 394 412 394 420 390 426 M 384 416 C 388 412 394 412 398 416"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
