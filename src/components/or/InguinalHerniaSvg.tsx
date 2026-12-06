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
    anchorX: 292,
    anchorY: 118,
    preferredY: 96,
    lines: ['Rectus Abdominis', '(Lateral Border)'],
  },
  {
    id: 'hesselbach-triangle',
    side: 'left',
    anchorX: 348,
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
    anchorY: 142,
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
      ariaLabel="Inguinal Hernia Repair — Myopectineal Orifice, Hesselbach Triangle, Triangle of Doom and Pain"
      plateTitle="Plate II · Myopectineal Orifice — Anterior & Laparoscopic Landmarks"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'SUP', bottom: 'INF', left: 'MED', right: 'LAT' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* ==================== Z1 (DEEPEST POSTERIOR): EXTERNAL ILIAC VESSELS ==================== */}
          {/* External Iliac Artery & Vein passing POSTERIOR to Inguinal Ligament & Triangle of Doom */}
          <g {...getLayerProps('triangle-of-doom')}>
            {/* External Iliac Vein (medial to artery — NAVEL!) */}
            <path
              d="M 446 218 C 440 278 430 342 418 424 L 432 426 C 444 344 454 280 460 220 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.34"
              stroke="var(--anat-vein)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* External Iliac Artery (lateral to vein) */}
            <path
              d="M 464 216 C 458 276 448 342 436 424 L 450 426 C 462 344 472 278 478 218 Z"
              fill="var(--anat-artery)"
              fillOpacity="0.34"
              stroke="var(--anat-artery)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px inner vessel highlight contours */}
            <path
              d="M 453 224 C 447 282 438 344 426 420 M 471 222 C 465 280 456 344 444 420"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z2 (DEEP POSTERIOR NERVES): LFCN & GENITOFEMORAL ==================== */}
          <g {...getLayerProps('triangle-of-pain')}>
            {/* Lateral Femoral Cutaneous Nerve (LFCN) coursing over iliacus */}
            <path
              d="M 514 246 C 538 266 562 292 586 322"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Femoral Branch of Genitofemoral Nerve */}
            <path
              d="M 508 266 C 530 302 552 342 572 388"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Femoral Nerve deep lateral trunk hint */}
            <path
              d="M 498 286 C 508 326 516 368 524 410"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.5"
              strokeOpacity="0.7"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z3: SURGICAL TRIANGLES (1.25px DASHED + HATCH) ==================== */}
          {/* Triangle of Doom (Vas medially, Gonadal vessels laterally) */}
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

          {/* Triangle of Pain (Gonadal vessels medially, Iliopubic tract superiorly) */}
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

          {/* Hesselbach's Triangle (Direct Hernia Zone) */}
          <g {...getLayerProps('hesselbach-triangle')}>
            <path
              d="M 318 138 C 350 174 382 210 412 244 C 380 256 348 266 318 274 C 316 228 316 182 318 138 Z"
              fill="url(#safe-hatch)"
              stroke={
                isFocused('hesselbach-triangle') ? 'var(--anat-active)' : 'var(--anat-active)'
              }
              strokeWidth={isFocused('hesselbach-triangle') ? 2.2 : 1.25}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== Z4: MUSCULAR & FASCIAL LANDMARKS ==================== */}
          {/* Rectus Abdominis (Medial column tapering organically to pubic crest) */}
          <g {...getLayerProps('rectus-abdominis')}>
            <path
              d="M 254 66 C 276 64 298 66 314 70 C 318 138 318 206 314 276 C 296 280 274 282 256 278 C 252 208 252 136 254 66 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.28"
              stroke={isFocused('rectus-abdominis') ? 'var(--anat-active)' : 'var(--anat-organ)'}
              strokeWidth={isFocused('rectus-abdominis') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px longitudinal rectus fiber lines & tendinous inscription */}
            <path
              d="M 274 74 C 274 140 274 206 274 272 M 294 74 C 296 140 296 206 294 272"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.25"
              strokeOpacity="0.5"
              strokeLinecap="round"
            />
            <path
              d="M 256 154 C 276 158 296 158 314 154"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="1.25"
              strokeOpacity="0.6"
              strokeLinecap="round"
            />
          </g>

          {/* Femoral Canal (Organic aperture below inguinal ligament, bounded inferiorly by Cooper's ligament) */}
          <g {...getLayerProps('femoral-canal')}>
            {/* Cooper's ligament pectineal ridge contour */}
            <path
              d="M 304 344 C 336 356 372 356 404 340"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="2"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
            {/* Organic Femoral Canal aperture */}
            <path
              d="M 326 322 C 330 306 354 302 374 306 C 392 310 398 326 388 338 C 374 350 342 350 328 338 C 324 334 324 328 326 322 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.24"
              stroke={isFocused('femoral-canal') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('femoral-canal') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px inner lacunar/femoral ring fold */}
            <path
              d="M 336 324 C 346 314 368 314 380 324"
              fill="none"
              stroke="var(--anat-duct)"
              strokeWidth="1.25"
              strokeOpacity="0.6"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z5: INFERIOR EPIGASTRIC VESSELS ==================== */}
          <g {...getLayerProps('inferior-epigastric')}>
            {/* Artery ascending superomedially from external iliac */}
            <path
              d="M 428 248 C 400 198 368 148 334 94"
              fill="none"
              stroke={
                isFocused('inferior-epigastric') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('inferior-epigastric') ? 5.2 : 3.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Paired accompanying vein */}
            <path
              d="M 436 242 C 408 192 376 142 342 88"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth={isFocused('inferior-epigastric') ? 3.8 : 2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== Z6 (ANTERIOR): INGUINAL LIGAMENT / ILIOPUBIC TRACT ==================== */}
          <g {...getLayerProps('inguinal-ligament')}>
            {/* Taut curved aponeurotic ribbon crossing ANTERIOR to external iliacs */}
            <path
              d="M 270 286 C 378 262 488 238 598 214 L 600 226 C 490 250 380 274 272 298 Z"
              fill="var(--anat-canvas-bg)"
              stroke={isFocused('inguinal-ligament') ? 'var(--anat-active)' : 'var(--anat-fascia)'}
              strokeWidth={isFocused('inguinal-ligament') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px rolled shelving-edge aponeurotic tension fibers */}
            <path
              d="M 278 292 C 384 268 492 244 594 220"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="1.25"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z7 (ANTERIOR): INTERNAL INGUINAL RING & CORD STRUCTURES ==================== */}
          <g {...getLayerProps('internal-ring')}>
            {/* Organic transversalis fascia sling of the Internal Ring */}
            <path
              d="M 456 196 C 458 178 476 172 494 176 C 510 180 516 196 508 210 C 498 222 472 224 460 212 C 456 208 454 202 456 196 Z"
              fill="var(--anat-fascia)"
              fillOpacity="0.18"
              stroke={isFocused('internal-ring') ? 'var(--anat-active)' : 'var(--anat-ink)'}
              strokeWidth={isFocused('internal-ring') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px inner fascial sling curve */}
            <path
              d="M 466 198 C 472 186 492 184 500 196"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="1.25"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
          </g>

          {/* Vas Deferens (medial border of Doom) & Gonadal Vessels (shared border) emerging from ring */}
          <g {...getLayerProps('triangle-of-doom')}>
            <path
              d="M 480 212 C 456 274 430 342 404 414"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M 486 212 C 494 278 500 344 506 414"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
