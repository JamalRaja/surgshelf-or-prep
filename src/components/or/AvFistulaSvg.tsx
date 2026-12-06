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
      ariaLabel="Upper-Extremity AV Fistula Creation — 2.5D Radiocephalic and Brachiocephalic Anatomy"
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
          {/* ==================== LAYER 0: DEEP ARM / FOREARM BED & FLEXOR CREASE ==================== */}
          <path
            d="M 225 35 L 615 35 L 615 485 L 225 485 Z"
            fill="url(#bed-vignette)"
          />
          <path
            d="M 314 54 C 318 118 326 180 334 238 C 338 312 344 386 352 456 C 396 462 440 462 484 456 C 492 386 498 312 504 238 C 512 180 518 118 522 54"
            fill="url(#organ-breast-rad)"
            stroke="rgba(113,113,122,0.38)"
            strokeWidth="1.25"
            strokeDasharray="6 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Antecubital flexor crease */}
          <path
            d="M 336 238 C 392 246 448 246 502 238"
            fill="none"
            stroke="rgba(113,113,122,0.42)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />

          {/* ==================== LAYER 1 (DEEP NEUROVASCULAR): MEDIAN NERVE, BRACHIAL/RADIAL/ULNAR ARTERIES & BASILIC VEIN ==================== */}
          {/* Median Nerve (deep medial to brachial artery) */}
          <g {...getLayerProps('median-nerve')}>
            <path
              d="M 449 64 C 447 132 447 194 445 252 C 441 316 433 382 429 446 L 435 446 C 439 382 447 316 451 252 C 453 194 453 132 455 64 Z"
              fill="url(#nerve-cyl-v)"
              stroke={isFocused('median-nerve') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
              strokeWidth={isFocused('median-nerve') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 452 64 C 450 184 444 316 432 446"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Ulnar Artery (deep medial forearm reference) */}
          <path
            d="M 424 242 C 442 282 452 352 454 444 L 461 444 C 459 352 449 282 431 242 Z"
            fill="url(#artery-cyl-v)"
            fillOpacity="0.42"
            stroke="rgba(24,24,27,0.3)"
            strokeWidth="0.9"
          />

          {/* Brachial Artery (Upper Arm → Antecubital Bifurcation) */}
          <g {...getLayerProps('brachial-artery')} filter="url(#vessel-shadow)">
            <path
              d="M 421 64 C 419 124 417 184 417 242 L 431 242 C 433 184 435 124 435 64 Z"
              fill="url(#artery-cyl-v)"
              stroke={isFocused('brachial-artery') ? 'var(--anat-active)' : 'rgba(24,24,27,0.52)'}
              strokeWidth={isFocused('brachial-artery') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 428 64 L 424 242"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Radial Artery (Lateral Forearm → Wrist Brescia-Cimino Inflow) */}
          <g {...getLayerProps('radial-artery')} filter="url(#vessel-shadow)">
            <path
              d="M 417 242 C 401 280 389 348 387 446 L 399 446 C 401 350 413 284 431 242 Z"
              fill="url(#artery-cyl-v)"
              stroke={isFocused('radial-artery') ? 'var(--anat-active)' : 'rgba(24,24,27,0.52)'}
              strokeWidth={isFocused('radial-artery') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 424 242 C 406 286 394 352 393 446"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Deep Medial Basilic Vein (Requires superficial transposition) */}
          <g {...getLayerProps('basilic-vein')}>
            <path
              d="M 487 64 C 487 128 481 186 475 238 L 487 240 C 493 186 499 128 499 64 Z"
              fill="url(#vein-cyl-v)"
              stroke={isFocused('basilic-vein') ? 'var(--anat-active)' : 'rgba(15,23,42,0.5)'}
              strokeWidth={isFocused('basilic-vein') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 493 64 C 492 132 486 186 481 240"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* ==================== LAYER 2 (SUPERFICIAL WITH CAST SHADOWS): SBRN & CEPHALIC VEIN ==================== */}
          {/* Superficial Branch of Radial Nerve (SBRN) */}
          <g {...getLayerProps('sbrn')} filter="url(#vessel-shadow)">
            <path
              d="M 376 308 C 364 344 352 384 346 442 L 351 442 C 357 384 369 344 381 308 Z"
              fill="url(#nerve-cyl-v)"
              stroke={isFocused('sbrn') ? 'var(--anat-active)' : 'rgba(24,24,27,0.48)'}
              strokeWidth={isFocused('sbrn') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 378 308 C 364 350 354 392 348 442"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Upper-Arm Cephalic Vein + Median Cubital Perforator (casts shadow over deep vessels) */}
          <g {...getLayerProps('cephalic-vein-arm')} filter="url(#plane-shadow)">
            <path
              d="M 343 64 C 345 128 353 188 361 240 L 373 238 C 365 186 357 128 355 64 Z"
              fill="url(#vein-cyl-v)"
              stroke={
                isFocused('cephalic-vein-arm') ? 'var(--anat-active)' : 'rgba(15,23,42,0.52)'
              }
              strokeWidth={isFocused('cephalic-vein-arm') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Median cubital bridging vein */}
            <path
              d="M 368 234 C 392 224 412 218 424 216 L 424 224 C 412 226 392 232 368 242 Z"
              fill="url(#vein-cyl-h)"
              fillOpacity="0.82"
              stroke="rgba(15,23,42,0.42)"
              strokeWidth="0.9"
            />
            <path
              d="M 349 64 C 352 132 359 186 367 238"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Distal Forearm Cephalic Vein curving into Spatulated Cobra-Head Anastomosis */}
          <g {...getLayerProps('cephalic-vein-wrist')} filter="url(#plane-shadow)">
            <path
              d="M 361 240 C 357 302 355 358 363 396 C 367 413 378 423 391 423 L 393 409 C 383 409 376 401 374 389 C 366 353 368 300 373 238 Z"
              fill="url(#vein-cyl-v)"
              stroke={
                isFocused('cephalic-vein-wrist') ? 'var(--anat-active)' : 'rgba(15,23,42,0.52)'
              }
              strokeWidth={isFocused('cephalic-vein-wrist') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 367 240 C 362 304 362 356 370 394 C 374 408 382 416 392 416"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* ==================== LAYER 3 (ANTERIORMOST): END-TO-SIDE AV ANASTOMOSIS ==================== */}
          <g {...getLayerProps('anastomosis-thrill')}>
            <path
              d="M 374 412 C 378 396 404 394 410 410 C 416 426 398 438 384 432 C 374 428 372 420 374 412 Z"
              fill="url(#safe-hatch)"
              stroke={
                isFocused('anastomosis-thrill') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('anastomosis-thrill') ? 2.2 : 1.4}
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Fine 6-0 Prolene running suture line & continuous thrill indicator */}
            <path
              d="M 390 406 C 394 412 394 420 390 426 M 384 416 C 388 412 394 412 398 416"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
