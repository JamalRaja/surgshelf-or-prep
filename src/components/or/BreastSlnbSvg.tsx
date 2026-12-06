import type { SvgHotspot } from '../../types/clinical';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface BreastSlnbSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

const CALLOUTS: DiagramCallout[] = [
  // Left Gutter (x: 16..205)
  {
    id: 'axillary-vein',
    side: 'left',
    anchorX: 352,
    anchorY: 102,
    preferredY: 94,
    lines: ['Axillary Vein', '(Superior Border)'],
  },
  {
    id: 'pec-minor-levels',
    side: 'left',
    anchorX: 374,
    anchorY: 178,
    preferredY: 186,
    lines: ['Pectoralis Minor', '(LN Levels I–III)'],
  },
  {
    id: 'lumpectomy-cavity',
    side: 'left',
    anchorX: 332,
    anchorY: 294,
    preferredY: 290,
    lines: ['Lumpectomy Site', '& Margin Clips'],
  },
  {
    id: 'clavipectoral-fascia',
    side: 'left',
    anchorX: 406,
    anchorY: 268,
    preferredY: 394,
    lines: ['Clavipectoral', 'Fascia'],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'sentinel-node',
    side: 'right',
    anchorX: 484,
    anchorY: 196,
    preferredY: 112,
    lines: ['Sentinel Lymph', 'Node (Dual Tracer)'],
  },
  {
    id: 'intercostobrachial-nerve',
    side: 'right',
    anchorX: 544,
    anchorY: 242,
    preferredY: 214,
    lines: ['Intercostobrachial', 'Nerve (T2)'],
  },
  {
    id: 'thoracodorsal-bundle',
    side: 'right',
    anchorX: 556,
    anchorY: 320,
    preferredY: 312,
    lines: ['Thoracodorsal', 'Bundle (C6–C8)'],
  },
  {
    id: 'long-thoracic-nerve',
    side: 'right',
    anchorX: 440,
    anchorY: 382,
    preferredY: 408,
    lines: ['Long Thoracic', 'Nerve (C5–C7)'],
  },
];

export function BreastSlnbSvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: BreastSlnbSvgProps) {
  return (
    <AnatomicalDiagramFrame
      ariaLabel="Breast Lumpectomy and Axillary Sentinel Lymph Node Biopsy Anatomy"
      plateTitle="Plate IV · Breast-Conserving Excision & Axillary SLNB Danger Zones"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'SUP', bottom: 'INF', left: 'MED', right: 'LAT' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* ==================== Z1 (DEEPEST POSTERIOR): CHEST WALL / SERRATUS & LATISSIMUS CONTOURS ==================== */}
          {/* Subtle posterior ribcage / serratus anterior medial wall & latissimus dorsi lateral wall */}
          <path
            d="M 426 146 C 436 160 448 166 462 166 M 424 202 C 436 216 450 222 464 222 M 422 258 C 434 272 448 278 462 278 M 420 314 C 432 328 446 334 460 334"
            fill="none"
            stroke="var(--anat-fascia)"
            strokeWidth="1.25"
            strokeOpacity="0.28"
            strokeLinecap="round"
          />
          <path
            d="M 564 148 C 578 228 584 314 584 404"
            fill="none"
            stroke="var(--anat-organ)"
            strokeWidth="1.5"
            strokeOpacity="0.32"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />

          {/* ==================== Z2 (DEEP POSTERIOR NERVES): LONG THORACIC & THORACODORSAL ==================== */}
          {/* Long Thoracic Nerve (C5-C7, Bell's Nerve) hugging medial serratus chest wall */}
          <g {...getLayerProps('long-thoracic-nerve')}>
            <path
              d="M 444 106 C 444 176 442 254 440 330 C 438 358 436 382 434 406"
              fill="none"
              stroke={
                isFocused('long-thoracic-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('long-thoracic-nerve') ? 4.6 : 3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Delicate motor twigs into serratus anterior digitations (1.25px) */}
            <path
              d="M 442 214 C 434 220 428 226 424 232 M 440 282 C 432 288 426 294 422 300 M 438 348 C 430 354 424 360 420 366"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.25"
              strokeOpacity="0.8"
              strokeLinecap="round"
            />
          </g>

          {/* Thoracodorsal Neurovascular Bundle (C6-C8) descending laterally on latissimus dorsi */}
          <g {...getLayerProps('thoracodorsal-bundle')}>
            {/* Accompanying thoracodorsal artery & vein */}
            <path
              d="M 556 116 C 562 204 566 296 570 404"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="2.2"
              strokeOpacity="0.72"
              strokeLinecap="round"
            />
            <path
              d="M 564 118 C 570 206 574 298 578 404"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth="2"
              strokeOpacity="0.62"
              strokeLinecap="round"
            />
            {/* Main Thoracodorsal Nerve */}
            <path
              d="M 546 114 C 552 202 556 296 560 404"
              fill="none"
              stroke={
                isFocused('thoracodorsal-bundle') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('thoracodorsal-bundle') ? 4.6 : 3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== Z3 (SUPERIOR ANTERIOR TO NERVE ROOTS): AXILLARY VEIN ==================== */}
          <g {...getLayerProps('axillary-vein')}>
            {/* Organic tubular Axillary Vein curving cleanly over proximal nerve trunks */}
            <path
              d="M 304 96 C 392 84 494 94 588 122 L 584 136 C 492 108 392 98 306 110 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.42"
              stroke={isFocused('axillary-vein') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('axillary-vein') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px inner venous lumen highlight & superior arm-lymphatics no-strip zone */}
            <path
              d="M 314 103 C 396 92 494 102 580 128"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
            <path
              d="M 326 86 C 406 76 498 86 584 112"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z4: PECTORALIS MINOR (LEVELS I–III) & CLAVIPECTORAL FASCIA ==================== */}
          {/* Pectoralis Minor tapering superolaterally to coracoid process */}
          <g {...getLayerProps('pec-minor-levels')}>
            <path
              d="M 364 116 C 384 112 404 112 418 118 C 412 168 402 216 392 256 C 366 254 342 246 322 238 C 334 196 350 156 364 116 Z"
              fill="url(#safe-hatch)"
              stroke={isFocused('pec-minor-levels') ? 'var(--anat-active)' : 'var(--anat-organ)'}
              strokeWidth={isFocused('pec-minor-levels') ? 2.6 : 1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px oblique muscle striations converging toward coracoid */}
            <path
              d="M 342 240 C 356 196 370 156 382 118 M 364 248 C 376 204 388 160 398 118 M 382 252 C 392 208 402 164 410 120"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.25"
              strokeOpacity="0.5"
              strokeLinecap="round"
            />
          </g>

          {/* Clavipectoral Fascia arching along lateral pec minor border */}
          <g {...getLayerProps('clavipectoral-fascia')}>
            <path
              d="M 420 118 C 428 164 422 214 408 260 C 402 276 394 290 386 302"
              fill="none"
              stroke={
                isFocused('clavipectoral-fascia') ? 'var(--anat-active)' : 'var(--anat-fascia)'
              }
              strokeWidth={isFocused('clavipectoral-fascia') ? 3.8 : 2.4}
              strokeDasharray="6 3"
              strokeLinecap="round"
            />
            <path
              d="M 412 126 C 418 168 412 214 400 256"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="1.25"
              strokeOpacity="0.5"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z5 (ANTERIOR): BREAST CONTOUR, LUMPECTOMY & SENTINEL NODE ==================== */}
          {/* Organic breast silhouette (no circle primitive) */}
          <path
            d="M 240 286 C 254 248 298 234 342 252 C 384 270 404 316 392 362 C 380 406 334 428 288 418 C 248 410 228 372 232 328 C 234 312 236 298 240 286 Z"
            fill="var(--anat-organ)"
            fillOpacity="0.11"
            stroke="var(--anat-organ)"
            strokeWidth="1.5"
            strokeOpacity="0.45"
            strokeDasharray="5 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle nipple-areola contour */}
          <path
            d="M 284 332 C 288 320 306 320 310 332 C 314 344 298 354 288 346 C 284 342 282 336 284 332 Z"
            fill="var(--anat-organ)"
            fillOpacity="0.22"
            stroke="var(--anat-organ)"
            strokeWidth="1.25"
            strokeOpacity="0.5"
            strokeLinecap="round"
          />

          {/* Lumpectomy Site (Upper-Outer Quadrant) + Afferent Blue Lymphatic Channel */}
          <g {...getLayerProps('lumpectomy-cavity')}>
            <path
              d="M 314 288 C 320 270 344 266 356 278 C 368 290 364 314 348 320 C 330 326 312 312 314 288 Z"
              fill="url(#danger-hatch)"
              stroke={
                isFocused('lumpectomy-cavity') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('lumpectomy-cavity') ? 2.4 : 1.5}
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Inner tumor core + localization clip curve */}
            <path
              d="M 330 294 C 334 286 344 286 346 294 C 348 302 338 306 332 302 C 330 300 329 296 330 294 Z"
              fill="var(--anat-artery)"
              fillOpacity="0.65"
              stroke="var(--anat-artery)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            {/* Dual-tracer blue lymphatic duct draining superolaterally to Level I Sentinel Node */}
            <path
              d="M 358 282 C 394 262 432 232 466 206"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.75"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
          </g>

          {/* Sentinel Lymph Node (Organic bean shape with hilar indentation in Level I) */}
          <g {...getLayerProps('sentinel-node')}>
            <path
              d="M 464 196 C 466 182 486 178 498 188 C 508 196 502 212 488 214 C 474 216 462 208 464 196 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.68"
              stroke={isFocused('sentinel-node') ? 'var(--anat-active)' : 'var(--anat-ink)'}
              strokeWidth={isFocused('sentinel-node') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px fatty hilum & efferent lymphatic channel toward Level II */}
            <path
              d="M 474 198 C 480 192 488 192 492 198 M 484 182 C 478 162 472 142 464 126"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z6 (ANTERIOR TRANSVERSE): INTERCOSTOBRACHIAL NERVE (T2) ==================== */}
          <g {...getLayerProps('intercostobrachial-nerve')}>
            <path
              d="M 434 256 C 478 248 526 242 586 230"
              fill="none"
              stroke={
                isFocused('intercostobrachial-nerve')
                  ? 'var(--anat-active)'
                  : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('intercostobrachial-nerve') ? 4.2 : 2.8}
              strokeDasharray="6 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Fine cutaneous branch toward posteromedial upper arm */}
            <path
              d="M 526 242 C 546 250 564 258 584 264"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.25"
              strokeOpacity="0.8"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
