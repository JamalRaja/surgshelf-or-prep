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
  // Left Gutter (x: 16..205)
  {
    id: 'ebsln',
    side: 'left',
    anchorX: 438,
    anchorY: 112,
    preferredY: 94,
    lines: ['External Branch of', 'Sup. Laryngeal N.'],
  },
  {
    id: 'berry-ligament',
    side: 'left',
    anchorX: 448,
    anchorY: 178,
    preferredY: 184,
    lines: ['Ligament of Berry', '(RLN Danger Site)'],
  },
  {
    id: 'trachea-cricoid',
    side: 'left',
    anchorX: 374,
    anchorY: 268,
    preferredY: 280,
    lines: ['Trachea, Cricoid', '& Isthmus'],
  },
  {
    id: 'rln',
    side: 'left',
    anchorX: 458,
    anchorY: 382,
    preferredY: 392,
    lines: ['Recurrent Laryngeal', 'Nerve (RLN)'],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'superior-thyroid-vessels',
    side: 'right',
    anchorX: 522,
    anchorY: 102,
    preferredY: 96,
    lines: ['Superior Thyroid', 'Artery & Vein'],
  },
  {
    id: 'superior-parathyroid',
    side: 'right',
    anchorX: 504,
    anchorY: 224,
    preferredY: 202,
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
          {/* ==================== Z1 (DEEPEST POSTERIOR): ESOPHAGUS / TE GROOVE & TRACHEA ==================== */}
          {/* Subtle posterior esophageal border creating the tracheoesophageal groove */}
          <path
            d="M 440 124 C 446 218 448 326 446 436 L 474 436 C 476 326 474 218 468 124 Z"
            fill="var(--anat-organ)"
            fillOpacity="0.12"
            stroke="var(--anat-fascia)"
            strokeWidth="1.25"
            strokeOpacity="0.35"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />

          {/* Trachea, Cricoid Cartilage & Thyroid Cartilage Arch (organic Bezier paths, zero rects) */}
          <g {...getLayerProps('trachea-cricoid')}>
            {/* Cricoid cartilage signet ring arch */}
            <path
              d="M 366 94 C 370 80 438 80 442 94 C 444 106 438 118 426 120 C 408 122 396 122 380 120 C 368 118 364 106 366 94 Z"
              fill="var(--anat-fascia)"
              fillOpacity="0.22"
              stroke={isFocused('trachea-cricoid') ? 'var(--anat-active)' : 'var(--anat-fascia)'}
              strokeWidth={isFocused('trachea-cricoid') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Organic tubular Trachea wall */}
            <path
              d="M 374 122 C 372 224 372 330 374 434 C 392 440 416 440 436 434 C 438 330 438 224 436 122 Z"
              fill="var(--anat-fascia)"
              fillOpacity="0.12"
              stroke={isFocused('trachea-cricoid') ? 'var(--anat-active)' : 'var(--anat-fascia)'}
              strokeWidth={isFocused('trachea-cricoid') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px curved C-shaped tracheal cartilaginous rings */}
            <path
              d="M 378 144 C 396 150 414 150 432 144 M 378 174 C 396 180 414 180 432 174 M 378 204 C 396 210 414 210 432 204 M 378 234 C 396 240 414 240 432 234 M 378 264 C 396 270 414 270 432 264 M 378 294 C 396 300 414 300 432 294 M 378 324 C 396 330 414 330 432 324 M 378 354 C 396 360 414 360 432 354 M 378 384 C 396 390 414 390 432 384 M 378 414 C 396 420 414 420 432 414"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="1.25"
              strokeOpacity="0.55"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z2 (POSTERIOR TO THYROID): RLN IN TRACHEOESOPHAGEAL GROOVE ==================== */}
          <g {...getLayerProps('rln')}>
            {/* Recurrent Laryngeal Nerve ascending tucked inside the TE groove */}
            <path
              d="M 456 440 C 458 386 462 332 462 280 C 462 234 458 194 446 156 C 444 146 440 136 436 126"
              fill="none"
              stroke={isFocused('rln') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('rln') ? 4.8 : 3.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Delicate extralaryngeal bifurcation near Berry's ligament */}
            <path
              d="M 452 176 C 448 164 444 152 440 140"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.25"
              strokeOpacity="0.8"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z3: SUPERIOR & INFERIOR THYROID VESSELS + EBSLN ==================== */}
          {/* Inferior Thyroid Artery crossing RLN & sending parathyroid twigs */}
          <g {...getLayerProps('inferior-thyroid-artery')}>
            <path
              d="M 592 362 C 566 332 544 302 510 288 C 494 282 480 278 468 274"
              fill="none"
              stroke={
                isFocused('inferior-thyroid-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('inferior-thyroid-artery') ? 5 : 3.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Terminal capsular parathyroid feeding branches (1.25px) */}
            <path
              d="M 526 296 C 518 272 510 248 504 232 M 522 296 C 518 310 514 322 512 334"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="1.5"
              strokeOpacity="0.85"
              strokeLinecap="round"
            />
          </g>

          {/* Superior Thyroid Artery & Vein descending onto superior pole */}
          <g {...getLayerProps('superior-thyroid-vessels')}>
            <path
              d="M 554 66 C 522 86 494 114 476 150"
              fill="none"
              stroke={
                isFocused('superior-thyroid-vessels') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('superior-thyroid-vessels') ? 5 : 3.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 566 74 C 534 94 504 122 486 156"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth={isFocused('superior-thyroid-vessels') ? 3.8 : 2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* External Branch of Superior Laryngeal Nerve (EBSLN) arcing to cricothyroid */}
          <g {...getLayerProps('ebsln')}>
            <path
              d="M 510 62 C 482 82 460 98 438 112 C 428 118 418 118 410 112"
              fill="none"
              stroke={isFocused('ebsln') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('ebsln') ? 4.2 : 2.8}
              strokeDasharray="6 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Cricothyroid muscle motor terminal arborization */}
            <path
              d="M 436 112 C 430 104 422 100 414 100 M 436 112 C 428 116 420 120 414 122"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z4: LIGAMENT OF BERRY (RLN DANGER ZONE) ==================== */}
          <g {...getLayerProps('berry-ligament')}>
            <path
              d="M 434 146 C 448 148 462 152 472 160 C 472 174 468 188 464 202 C 452 200 442 198 434 196 C 434 178 434 162 434 146 Z"
              fill="url(#danger-hatch)"
              stroke={isFocused('berry-ligament') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('berry-ligament') ? 2.2 : 1.25}
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== Z5 (ANTERIOR): THYROID GLAND & RETRACTED RIGHT LOBE ==================== */}
          <g {...getLayerProps('trachea-cricoid')}>
            {/* Contralateral Left Lobe & Midline Isthmus */}
            <path
              d="M 366 244 C 338 244 312 226 310 188 C 308 150 328 130 348 140 C 364 148 370 188 372 230 C 394 232 416 232 438 230 L 438 278 C 416 276 394 276 372 278 C 368 312 350 340 328 330 C 308 320 306 282 326 260 C 338 248 352 244 366 244 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.32"
              stroke="var(--anat-organ)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Retracted Ipsilateral Right Lobe rolled anteromedially (showing Zuckerkandl contour) */}
            <path
              d="M 438 158 C 458 140 488 152 494 196 C 498 228 504 252 494 276 C 488 308 482 336 460 344 C 444 350 438 318 438 278 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.48"
              stroke="var(--anat-organ)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px lobular parenchymal fold contours */}
            <path
              d="M 332 164 C 344 196 346 234 338 296 M 462 174 C 474 214 476 264 466 322"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.25"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z6: PARATHYROID GLANDS (ORGANIC BEAN PATHS) ==================== */}
          {/* Superior Parathyroid (4th pouch, posterior to RLN plane) */}
          <g {...getLayerProps('superior-parathyroid')}>
            <path
              d="M 494 220 C 498 212 510 212 514 220 C 518 228 510 236 500 234 C 492 232 490 226 494 220 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.72"
              stroke={
                isFocused('superior-parathyroid') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('superior-parathyroid') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 499 224 C 503 221 507 221 510 224"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.55"
              strokeLinecap="round"
            />
          </g>

          {/* Inferior Parathyroid (3rd pouch, anterior to RLN plane near inferior pole) */}
          <g {...getLayerProps('inferior-parathyroid')}>
            <path
              d="M 502 338 C 506 330 518 330 522 338 C 526 346 518 354 508 352 C 500 350 498 344 502 338 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.72"
              stroke={
                isFocused('inferior-parathyroid') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('inferior-parathyroid') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 507 342 C 511 339 515 339 518 342"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.55"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
