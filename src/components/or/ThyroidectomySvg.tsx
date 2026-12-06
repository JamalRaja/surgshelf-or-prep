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
      ariaLabel="Thyroidectomy — 2.5D Posterolateral Thyroid Bed, RLN, EBSLN, and Parathyroids"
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
          {/* ==================== LAYER 0: DEEP PRETRACHEAL BED & ESOPHAGEAL GROOVE ==================== */}
          <path
            d="M 225 35 L 615 35 L 615 485 L 225 485 Z"
            fill="url(#bed-vignette)"
          />
          {/* Posterior muscular Esophagus peeking behind right lateral trachea (creates TE groove) */}
          <path
            d="M 434 124 C 440 218 442 326 440 436 L 474 436 C 476 326 474 218 468 124 Z"
            fill="url(#organ-muscle-rad)"
            fillOpacity="0.34"
            stroke="rgba(24,24,27,0.38)"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* ==================== LAYER 1 (POSTERIOR): TRACHEA, CRICOID & RLN IN TE GROOVE ==================== */}
          {/* Cylindrical Trachea & Cricoid Cartilage */}
          <g {...getLayerProps('trachea-cricoid')}>
            {/* Cricoid Signet Arch */}
            <path
              d="M 366 94 C 370 80 438 80 442 94 C 444 106 438 118 426 120 C 408 122 396 122 380 120 C 368 118 364 106 366 94 Z"
              fill="url(#trachea-cyl-v)"
              stroke={isFocused('trachea-cricoid') ? 'var(--anat-active)' : 'rgba(24,24,27,0.48)'}
              strokeWidth={isFocused('trachea-cricoid') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Cylindrical Tracheal Trunk */}
            <path
              d="M 374 122 C 372 224 372 330 374 434 C 392 440 416 440 436 434 C 438 330 438 224 436 122 Z"
              fill="url(#trachea-cyl-v)"
              stroke={isFocused('trachea-cricoid') ? 'var(--anat-active)' : 'rgba(24,24,27,0.48)'}
              strokeWidth={isFocused('trachea-cricoid') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Sculpted cartilaginous tracheal rings */}
            <path
              d="M 378 144 C 396 150 414 150 432 144 M 378 174 C 396 180 414 180 432 174 M 378 204 C 396 210 414 210 432 204 M 378 234 C 396 240 414 240 432 234 M 378 264 C 396 270 414 270 432 264 M 378 294 C 396 300 414 300 432 294 M 378 324 C 396 330 414 330 432 324 M 378 354 C 396 360 414 360 432 354 M 378 384 C 396 390 414 390 432 384 M 378 414 C 396 420 414 420 432 414"
              fill="none"
              stroke="rgba(24,24,27,0.34)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          {/* Recurrent Laryngeal Nerve (RLN) ascending tucked inside Tracheoesophageal Groove */}
          <g {...getLayerProps('rln')} filter="url(#vessel-shadow)">
            <path
              d="M 453 442 C 455 386 459 332 459 280 C 459 234 455 194 443 156 C 441 146 437 136 433 126 L 439 124 C 443 134 447 144 449 154 C 461 192 465 234 465 280 C 465 332 461 386 459 442 Z"
              fill="url(#nerve-cyl-v)"
              stroke={isFocused('rln') ? 'var(--anat-active)' : 'rgba(24,24,27,0.52)'}
              strokeWidth={isFocused('rln') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 14px transparent touch hit-area */}
            <path
              d="M 456 440 C 462 332 462 234 438 128"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* ==================== LAYER 2 (MID-PLANE WITH CAST SHADOWS): VESSELS, EBSLN, BERRY'S & THYROID ==================== */}
          {/* Inferior Thyroid Artery crossing RLN with parathyroid capsular twigs */}
          <g {...getLayerProps('inferior-thyroid-artery')} filter="url(#vessel-shadow)">
            <path
              d="M 594 358 C 568 328 546 298 512 284 C 496 278 480 274 468 270 L 466 278 C 478 282 492 286 508 292 C 540 306 562 334 588 364 Z"
              fill="url(#artery-cyl-h)"
              stroke={
                isFocused('inferior-thyroid-artery') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'
              }
              strokeWidth={isFocused('inferior-thyroid-artery') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Capsular feeding branches to superior & inferior parathyroids */}
            <path
              d="M 526 294 C 518 270 510 248 504 232 M 522 294 C 518 310 514 322 512 334"
              fill="none"
              stroke="#C83E3B"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M 592 362 C 554 316 518 286 468 274"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Superior Thyroid Artery & Vein */}
          <g {...getLayerProps('superior-thyroid-vessels')} filter="url(#vessel-shadow)">
            <path
              d="M 552 64 C 520 84 492 112 474 148 L 480 152 C 498 118 526 90 558 70 Z"
              fill="url(#artery-cyl-v)"
              stroke={
                isFocused('superior-thyroid-vessels') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'
              }
              strokeWidth={isFocused('superior-thyroid-vessels') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 564 72 C 532 92 502 120 484 154 L 490 158 C 508 126 538 98 568 78 Z"
              fill="url(#vein-cyl-v)"
              stroke="rgba(15,23,42,0.45)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 556 68 C 520 92 494 122 478 152"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* External Branch of Superior Laryngeal Nerve (EBSLN) */}
          <g {...getLayerProps('ebsln')} filter="url(#vessel-shadow)">
            <path
              d="M 510 60 C 482 80 460 96 438 110 C 428 116 418 116 410 110 L 408 114 C 418 122 430 122 440 114 C 462 100 486 84 514 64 Z"
              fill="url(#nerve-cyl-h)"
              stroke={isFocused('ebsln') ? 'var(--anat-active)' : 'rgba(24,24,27,0.48)'}
              strokeWidth={isFocused('ebsln') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 510 62 C 476 86 446 112 410 112"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Ligament of Berry (RLN Danger Zone Hatch) */}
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

          {/* ==================== LAYER 3 (ANTERIOR WITH CAST SHADOWS): THYROID GLAND & PARATHYROIDS ==================== */}
          {/* Thyroid Left Lobe, Isthmus & Retracted Ipsilateral Right Lobe */}
          <g {...getLayerProps('trachea-cricoid')} filter="url(#plane-shadow)">
            {/* Left Lobe & Isthmus draped anteriorly over trachea */}
            <path
              d="M 366 244 C 338 244 312 226 310 188 C 308 150 328 130 348 140 C 364 148 370 188 372 230 C 394 232 416 232 438 230 L 438 278 C 416 276 394 276 372 278 C 368 312 350 340 328 330 C 308 320 306 282 326 260 C 338 248 352 244 366 244 Z"
              fill="url(#organ-thyroid-rad)"
              fillOpacity="0.86"
              stroke="rgba(24,24,27,0.52)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Retracted Ipsilateral Right Lobe rolled anteromedially (Zuckerkandl contour) */}
            <path
              d="M 438 158 C 458 140 488 152 494 196 C 498 228 504 252 494 276 C 488 308 482 336 460 344 C 444 350 438 318 438 278 Z"
              fill="url(#organ-thyroid-rad)"
              stroke="rgba(24,24,27,0.55)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Moist thyroid capsule specular highlights */}
            <path
              d="M 326 164 C 336 156 348 168 350 202 C 340 198 328 188 326 164 Z M 452 174 C 464 166 478 182 478 220 C 466 214 454 200 452 174 Z"
              fill="#FFFFFF"
              opacity="0.14"
              filter="url(#serosa-sheen)"
            />
          </g>

          {/* Superior Parathyroid Gland (4th pouch, posterior-dorsal to RLN plane) */}
          <g {...getLayerProps('superior-parathyroid')} filter="url(#vessel-shadow)">
            <path
              d="M 494 220 C 498 211 511 211 515 220 C 519 229 510 237 500 235 C 491 233 489 226 494 220 Z"
              fill="url(#organ-parathyroid-rad)"
              stroke={
                isFocused('superior-parathyroid') ? 'var(--anat-active)' : 'rgba(24,24,27,0.55)'
              }
              strokeWidth={isFocused('superior-parathyroid') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 498 221 C 502 217 507 217 510 221"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* Inferior Parathyroid Gland (3rd pouch, anterior-ventral to RLN near inferior pole) */}
          <g {...getLayerProps('inferior-parathyroid')} filter="url(#vessel-shadow)">
            <path
              d="M 502 338 C 506 329 519 329 523 338 C 527 347 518 355 508 353 C 499 351 497 344 502 338 Z"
              fill="url(#organ-parathyroid-rad)"
              stroke={
                isFocused('inferior-parathyroid') ? 'var(--anat-active)' : 'rgba(24,24,27,0.55)'
              }
              strokeWidth={isFocused('inferior-parathyroid') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 506 339 C 510 335 515 335 518 339"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
