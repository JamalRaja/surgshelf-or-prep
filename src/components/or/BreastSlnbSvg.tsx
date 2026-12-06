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
    anchorX: 336,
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
      ariaLabel="Breast Lumpectomy and Axillary Sentinel Lymph Node Biopsy — 2.5D Surgical Atlas"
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
          {/* ==================== LAYER 0: DEEP AXILLARY FLOOR, SERRATUS & LATISSIMUS WALL ==================== */}
          <path
            d="M 225 35 L 615 35 L 615 485 L 225 485 Z"
            fill="url(#bed-vignette)"
          />
          {/* Subtle posterior serratus anterior digitations & latissimus dorsi border */}
          <path
            d="M 426 146 C 436 160 448 166 462 166 M 424 202 C 436 216 450 222 464 222 M 422 258 C 434 272 448 278 462 278 M 420 314 C 432 328 446 334 460 334"
            fill="none"
            stroke="var(--anat-fascia)"
            strokeWidth="1.25"
            strokeOpacity="0.28"
            strokeLinecap="round"
          />
          <path
            d="M 564 148 C 580 228 586 314 586 410 L 604 410 C 602 314 596 228 582 148 Z"
            fill="url(#organ-muscle-rad)"
            fillOpacity="0.24"
            stroke="rgba(24,24,27,0.28)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />

          {/* ==================== LAYER 1 (POSTERIOR NERVES): LONG THORACIC & THORACODORSAL ==================== */}
          {/* Long Thoracic Nerve (C5–C7, Bell's Nerve) on medial chest wall */}
          <g {...getLayerProps('long-thoracic-nerve')}>
            <path
              d="M 441 106 C 441 176 439 254 437 330 C 435 358 433 382 431 406 L 437 406 C 439 382 441 358 443 330 C 445 254 447 176 447 106 Z"
              fill="url(#nerve-cyl-v)"
              stroke={
                isFocused('long-thoracic-nerve') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'
              }
              strokeWidth={isFocused('long-thoracic-nerve') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Motor branches to serratus anterior */}
            <path
              d="M 442 214 C 434 220 428 226 424 232 M 440 282 C 432 288 426 294 422 300 M 438 348 C 430 354 424 360 420 366"
              fill="none"
              stroke="#D9A826"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M 444 106 C 442 210 438 310 434 406"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Thoracodorsal Neurovascular Bundle (C6–C8) laterally on latissimus dorsi */}
          <g {...getLayerProps('thoracodorsal-bundle')}>
            {/* Thoracodorsal artery & vein */}
            <path
              d="M 554 116 C 560 204 564 296 568 404 L 573 404 C 569 296 565 204 559 116 Z"
              fill="url(#artery-cyl-v)"
              stroke="rgba(24,24,27,0.42)"
              strokeWidth="0.9"
            />
            <path
              d="M 562 118 C 568 206 572 298 576 404 L 581 404 C 577 298 573 206 567 118 Z"
              fill="url(#vein-cyl-v)"
              stroke="rgba(15,23,42,0.42)"
              strokeWidth="0.9"
            />
            {/* Thoracodorsal Nerve */}
            <path
              d="M 544 114 C 550 202 554 296 558 404 L 564 404 C 560 296 556 202 550 114 Z"
              fill="url(#nerve-cyl-v)"
              stroke={
                isFocused('thoracodorsal-bundle') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'
              }
              strokeWidth={isFocused('thoracodorsal-bundle') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 552 114 C 558 210 562 310 566 404"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* ==================== LAYER 2 (MID-PLANE WITH CAST SHADOWS): AXILLARY VEIN & PEC MINOR ==================== */}
          {/* Axillary Vein (Superior Border — casts shadow over proximal nerve roots) */}
          <g {...getLayerProps('axillary-vein')} filter="url(#plane-shadow)">
            <path
              d="M 304 94 C 392 82 494 92 588 120 L 584 136 C 492 108 392 98 306 110 Z"
              fill="url(#vein-cyl-h)"
              stroke={isFocused('axillary-vein') ? 'var(--anat-active)' : 'rgba(15,23,42,0.52)'}
              strokeWidth={isFocused('axillary-vein') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Superior arm-lymphatics no-strip plane */}
            <path
              d="M 326 84 C 406 74 498 84 584 110"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.2"
              strokeOpacity="0.55"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>

          {/* Pectoralis Minor Muscle (Defines Axillary LN Levels I, II, III) */}
          <g {...getLayerProps('pec-minor-levels')} filter="url(#plane-shadow)">
            <path
              d="M 364 116 C 384 112 404 112 418 118 C 412 168 402 216 392 256 C 366 254 342 246 322 238 C 334 196 350 156 364 116 Z"
              fill="url(#organ-muscle-rad)"
              fillOpacity="0.82"
              stroke={isFocused('pec-minor-levels') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
              strokeWidth={isFocused('pec-minor-levels') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Muscle fiber striations */}
            <path
              d="M 342 240 C 356 196 370 156 382 118 M 364 248 C 376 204 388 160 398 118 M 382 252 C 392 208 402 164 410 120"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* Clavipectoral Fascia */}
          <g {...getLayerProps('clavipectoral-fascia')}>
            <path
              d="M 418 118 C 426 164 420 214 406 260 C 400 276 392 290 384 302 L 390 306 C 398 292 406 278 412 262 C 426 216 432 166 424 118 Z"
              fill="url(#fascia-cyl-v)"
              fillOpacity="0.72"
              stroke={
                isFocused('clavipectoral-fascia') ? 'var(--anat-active)' : 'rgba(24,24,27,0.45)'
              }
              strokeWidth={isFocused('clavipectoral-fascia') ? 2.2 : 0.9}
              strokeDasharray="5 2"
              strokeLinecap="round"
            />
            <path
              d="M 420 118 C 422 184 408 248 386 304"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* ==================== LAYER 3 (ANTERIOR): BREAST, LUMPECTOMY, SENTINEL NODE & INTERCOSTOBRACHIAL ==================== */}
          {/* Breast Parenchymal Mound with soft radial contour */}
          <path
            d="M 240 286 C 254 248 298 234 342 252 C 384 270 404 316 392 362 C 380 406 334 428 288 418 C 248 410 228 372 232 328 C 234 312 236 298 240 286 Z"
            fill="url(#organ-breast-rad)"
            stroke="rgba(122,66,59,0.45)"
            strokeWidth="1.1"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
          <path
            d="M 284 332 C 288 320 306 320 310 332 C 314 344 298 354 288 346 C 284 342 282 336 284 332 Z"
            fill="url(#organ-thyroid-rad)"
            fillOpacity="0.38"
            stroke="rgba(24,24,27,0.3)"
            strokeWidth="0.9"
          />

          {/* Lumpectomy Cavity + Dual-Tracer Blue Lymphatic Channel */}
          <g {...getLayerProps('lumpectomy-cavity')}>
            <path
              d="M 314 288 C 320 270 344 266 356 278 C 368 290 364 314 348 320 C 330 326 312 312 314 288 Z"
              fill="url(#danger-hatch)"
              stroke={
                isFocused('lumpectomy-cavity') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('lumpectomy-cavity') ? 2.2 : 1.3}
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 330 294 C 334 286 344 286 346 294 C 348 302 338 306 332 302 C 330 300 329 296 330 294 Z"
              fill="url(#artery-cyl-h)"
              stroke="rgba(24,24,27,0.48)"
              strokeWidth="0.9"
            />
            <path
              d="M 358 282 C 394 262 432 232 466 206"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.8"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
          </g>

          {/* Sentinel Lymph Node (2.5D Cobalt-Teal Bean Node with specular sheen & cast shadow) */}
          <g {...getLayerProps('sentinel-node')} filter="url(#plane-shadow)">
            <path
              d="M 464 196 C 466 181 487 177 499 187 C 509 196 503 213 488 215 C 473 217 462 208 464 196 Z"
              fill="url(#organ-node-rad)"
              stroke={isFocused('sentinel-node') ? 'var(--anat-active)' : 'rgba(15,23,42,0.6)'}
              strokeWidth={isFocused('sentinel-node') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 472 190 C 478 184 488 184 493 190 C 488 192 478 193 472 195 Z"
              fill="#FFFFFF"
              opacity="0.22"
              filter="url(#serosa-sheen)"
            />
            <path
              d="M 484 182 C 478 162 472 142 464 126"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.25"
              strokeOpacity="0.65"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>

          {/* Intercostobrachial Nerve (T2 — anterior transverse across mid-axilla with cast shadow) */}
          <g {...getLayerProps('intercostobrachial-nerve')} filter="url(#vessel-shadow)">
            <path
              d="M 434 253 C 478 245 526 239 586 227 L 586 233 C 526 245 478 251 434 259 Z"
              fill="url(#nerve-cyl-h)"
              stroke={
                isFocused('intercostobrachial-nerve')
                  ? 'var(--anat-active)'
                  : 'rgba(24,24,27,0.48)'
              }
              strokeWidth={isFocused('intercostobrachial-nerve') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 434 256 C 482 248 532 240 586 230"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
