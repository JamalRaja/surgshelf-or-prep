import type { SvgHotspot } from '../../types/clinical';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface InguinalHerniaSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

const CALLOUTS: DiagramCallout[] = [
  // Left Gutter (x: 16..205)
  {
    id: 'rectus-abdominis',
    side: 'left',
    anchorX: 290,
    anchorY: 118,
    preferredY: 96,
    lines: ['Rectus Abdominis', '(Lateral Border)'],
  },
  {
    id: 'hesselbach-triangle',
    side: 'left',
    anchorX: 350,
    anchorY: 224,
    preferredY: 196,
    lines: ["Hesselbach's", 'Triangle (Direct)'],
  },
  {
    id: 'inguinal-ligament',
    side: 'left',
    anchorX: 318,
    anchorY: 282,
    preferredY: 296,
    lines: ['Inguinal Ligament', '/ Iliopubic Tract'],
  },
  {
    id: 'femoral-canal',
    side: 'left',
    anchorX: 356,
    anchorY: 326,
    preferredY: 396,
    lines: ['Femoral Canal', "(Cooper's Floor)"],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'inferior-epigastric',
    side: 'right',
    anchorX: 374,
    anchorY: 144,
    preferredY: 98,
    lines: ['Inferior Epigastric', 'Vessels'],
  },
  {
    id: 'internal-ring',
    side: 'right',
    anchorX: 484,
    anchorY: 198,
    preferredY: 196,
    lines: ['Internal Inguinal', 'Ring (Indirect)'],
  },
  {
    id: 'triangle-of-pain',
    side: 'right',
    anchorX: 548,
    anchorY: 310,
    preferredY: 304,
    lines: ['Triangle of Pain', '(LFCN / Genitofem.)'],
  },
  {
    id: 'triangle-of-doom',
    side: 'right',
    anchorX: 454,
    anchorY: 376,
    preferredY: 406,
    lines: ['Triangle of Doom', '(Ext. Iliac Vessels)'],
  },
];

export function InguinalHerniaSvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: InguinalHerniaSvgProps) {
  return (
    <AnatomicalDiagramFrame
      ariaLabel="Inguinal Hernia Repair — 2.5D Posterior Myopectineal Orifice, Inverted-Y, Triangle of Doom and Pain"
      plateTitle="Plate II · Myopectineal Orifice — Posterior TEP / TAPP & Anterior Landmarks"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'SUP', bottom: 'INF', left: 'MED', right: 'LAT' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* ==================== LAYER 0: DEEP PREPERITONEAL BED & ILIOPSOAS WALL ==================== */}
          <path
            d="M 225 35 L 615 35 L 615 485 L 225 485 Z"
            fill="url(#bed-vignette)"
          />
          {/* Cooper's ligament & superior pubic ramus arch grounding the inferior medial floor */}
          <path
            d="M 264 334 C 314 358 368 358 416 336 L 420 348 C 368 370 310 370 260 346 Z"
            fill="url(#fascia-cyl-h)"
            fillOpacity="0.82"
            stroke="rgba(24,24,27,0.45)"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* ==================== LAYER 1 (POSTERIOR): EXTERNAL ILIAC VESSELS & DEEP RETROPERITONEAL NERVES ==================== */}
          {/* External Iliac Vein (medial) & Artery (lateral) passing POSTERIOR to Iliopubic Tract & Triangle of Doom */}
          <g {...getLayerProps('triangle-of-doom')}>
            {/* External Iliac Vein */}
            <path
              d="M 446 218 C 440 278 430 344 416 428 L 432 430 C 446 346 456 280 462 220 Z"
              fill="url(#vein-cyl-v)"
              stroke="rgba(15,23,42,0.48)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* External Iliac Artery */}
            <path
              d="M 464 216 C 458 276 448 344 434 428 L 450 430 C 464 346 474 278 480 218 Z"
              fill="url(#artery-cyl-v)"
              stroke="rgba(24,24,27,0.5)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Deep Posterior Nerves inside Triangle of Pain (LFCN, Femoral Branch of Genitofemoral, Femoral N.) */}
          <g {...getLayerProps('triangle-of-pain')}>
            {/* Lateral Femoral Cutaneous Nerve (LFCN) */}
            <path
              d="M 514 244 C 538 264 562 290 586 320 L 580 326 C 556 296 534 270 510 250 Z"
              fill="url(#nerve-cyl-h)"
              stroke="rgba(24,24,27,0.45)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Genitofemoral Nerve (femoral branch) */}
            <path
              d="M 508 264 C 530 300 552 340 572 386 L 566 390 C 546 344 524 304 502 268 Z"
              fill="url(#nerve-cyl-v)"
              stroke="rgba(24,24,27,0.45)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Deep Femoral Nerve medial edge */}
            <path
              d="M 498 286 C 508 326 516 368 524 410"
              fill="none"
              stroke="#D9A826"
              strokeWidth="2.2"
              strokeOpacity="0.65"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== LAYER 2 (MID-PLANE): TRIANGLES, MUSCLE WALL & APERTURES ==================== */}
          {/* Triangle of Doom Hatch Overlay */}
          <g {...getLayerProps('triangle-of-doom')}>
            <path
              d="M 482 222 C 458 280 432 344 404 414 C 438 416 472 416 504 412 C 498 346 490 282 482 222 Z"
              fill="url(#danger-hatch)"
              stroke={isFocused('triangle-of-doom') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('triangle-of-doom') ? 2.2 : 1.25}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Triangle of Pain Hatch Overlay */}
          <g {...getLayerProps('triangle-of-pain')}>
            <path
              d="M 488 228 C 524 232 560 234 592 238 C 590 296 588 354 584 406 C 558 408 534 408 508 408 C 502 346 496 286 488 228 Z"
              fill="url(#nerve-hatch)"
              stroke={isFocused('triangle-of-pain') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('triangle-of-pain') ? 2.2 : 1.25}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Hesselbach's Triangle (Direct Hernia Zone — medial to IEV) */}
          <g {...getLayerProps('hesselbach-triangle')}>
            <path
              d="M 318 138 C 350 174 382 210 412 244 C 380 256 348 266 318 274 C 316 228 316 182 318 138 Z"
              fill="url(#safe-hatch)"
              stroke="var(--anat-active)"
              strokeWidth={isFocused('hesselbach-triangle') ? 2.2 : 1.25}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Rectus Abdominis (Striated 2.5D muscle column) */}
          <g {...getLayerProps('rectus-abdominis')} filter="url(#plane-shadow)">
            <path
              d="M 254 66 C 276 64 298 66 314 70 C 318 138 318 206 314 276 C 296 280 274 282 256 278 C 252 208 252 136 254 66 Z"
              fill="url(#organ-muscle-rad)"
              stroke={isFocused('rectus-abdominis') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
              strokeWidth={isFocused('rectus-abdominis') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Longitudinal muscle fibers & tendinous inscription */}
            <path
              d="M 274 74 C 274 140 274 206 274 272 M 294 74 C 296 140 296 206 294 272"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M 256 154 C 276 158 296 158 314 154"
              fill="none"
              stroke="url(#fascia-cyl-h)"
              strokeWidth="3"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          </g>

          {/* Femoral Canal (Inferior to Iliopubic Tract, medial to External Iliac/Femoral Vein) */}
          <g {...getLayerProps('femoral-canal')}>
            <path
              d="M 326 320 C 330 304 354 300 374 304 C 392 308 398 324 388 336 C 374 348 342 348 328 336 C 324 332 324 326 326 320 Z"
              fill="url(#duct-cyl-h)"
              fillOpacity="0.42"
              stroke={isFocused('femoral-canal') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
              strokeWidth={isFocused('femoral-canal') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 336 322 C 346 312 368 312 380 322"
              fill="none"
              stroke="rgba(24,24,27,0.38)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== LAYER 3 (ANTERIOR WITH CAST SHADOWS): INVERTED-Y & ILIOPUBIC TRACT ==================== */}
          {/* Inferior Epigastric Artery & Vein (Vertical/Medial-Superior stem of Inverted-Y) */}
          <g {...getLayerProps('inferior-epigastric')} filter="url(#vessel-shadow)">
            <path
              d="M 424 248 C 396 198 364 148 330 94 L 338 90 C 372 144 404 194 432 244 Z"
              fill="url(#artery-cyl-v)"
              stroke={
                isFocused('inferior-epigastric') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'
              }
              strokeWidth={isFocused('inferior-epigastric') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 434 244 C 406 194 374 144 340 90 L 346 86 C 380 140 412 190 440 240 Z"
              fill="url(#vein-cyl-v)"
              stroke="rgba(15,23,42,0.45)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 14px touch hit-area */}
            <path
              d="M 430 246 C 396 190 364 140 336 92"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Inguinal Ligament / Iliopubic Tract (Taut pearlescent ribbon casting shadow over external iliacs!) */}
          <g {...getLayerProps('inguinal-ligament')} filter="url(#plane-shadow)">
            <path
              d="M 270 286 C 378 262 488 238 598 214 L 600 227 C 490 251 380 275 272 299 Z"
              fill="url(#fascia-cyl-h)"
              stroke={isFocused('inguinal-ligament') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
              strokeWidth={isFocused('inguinal-ligament') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 278 292 C 384 268 492 244 594 220"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>

          {/* Internal (Deep) Inguinal Ring (Indirect Hernia Gate — lateral to IEV) */}
          <g {...getLayerProps('internal-ring')} filter="url(#vessel-shadow)">
            <path
              d="M 456 196 C 458 178 476 172 494 176 C 510 180 516 196 508 210 C 498 222 472 224 460 212 C 456 208 454 202 456 196 Z"
              fill="url(#fascia-cyl-h)"
              fillOpacity="0.6"
              stroke={isFocused('internal-ring') ? 'var(--anat-active)' : 'rgba(24,24,27,0.62)'}
              strokeWidth={isFocused('internal-ring') ? 2.4 : 1.1}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 466 198 C 472 186 492 184 500 196"
              fill="none"
              stroke="rgba(24,24,27,0.42)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* Inverted-Y Limbs: Vas Deferens (coursing medially) & Gonadal Vessels (coursing laterally) */}
          <g {...getLayerProps('triangle-of-doom')} filter="url(#vessel-shadow)">
            {/* Ivory-tan cylindrical Vas Deferens */}
            <path
              d="M 478 210 C 454 274 428 342 401 414 L 407 416 C 434 344 460 276 484 212 Z"
              fill="url(#fascia-cyl-v)"
              stroke="rgba(24,24,27,0.55)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Gonadal (Testicular) Vessels */}
            <path
              d="M 484 212 C 492 278 498 344 504 414 L 510 414 C 504 344 498 278 490 212 Z"
              fill="url(#vein-cyl-v)"
              stroke="rgba(15,23,42,0.5)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 14px transparent touch hit-areas */}
            <path
              d="M 480 212 L 404 414 M 487 212 L 507 414"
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
