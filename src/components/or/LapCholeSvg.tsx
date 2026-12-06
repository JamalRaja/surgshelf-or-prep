import type { SvgHotspot } from '../../types/clinical';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface LapCholeSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

const CALLOUTS: DiagramCallout[] = [
  // Left Gutter (x: 16..205)
  {
    id: 'liver-edge',
    side: 'left',
    anchorX: 336,
    anchorY: 110,
    preferredY: 96,
    lines: ['Inferior Liver Edge', '(Seg IVb / V)'],
  },
  {
    id: 'infundibulum',
    side: 'left',
    anchorX: 318,
    anchorY: 256,
    preferredY: 204,
    lines: ['Infundibulum', "(Hartmann's Pouch)"],
  },
  {
    id: 'cvs-window',
    side: 'left',
    anchorX: 404,
    anchorY: 206,
    preferredY: 308,
    lines: ['Critical View of', 'Safety (CVS)'],
  },
  {
    id: 'cystic-duct',
    side: 'left',
    anchorX: 422,
    anchorY: 294,
    preferredY: 404,
    lines: ['Cystic Duct', '(Valves of Heister)'],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'common-hepatic-duct',
    side: 'right',
    anchorX: 500,
    anchorY: 196,
    preferredY: 112,
    lines: ['Common Hepatic', 'Duct (CHD)'],
  },
  {
    id: 'cystic-artery',
    side: 'right',
    anchorX: 454,
    anchorY: 214,
    preferredY: 212,
    lines: ['Cystic Artery', '(ex R. Hepatic A.)'],
  },
  {
    id: 'hepatocystic-triangle',
    side: 'right',
    anchorX: 468,
    anchorY: 266,
    preferredY: 308,
    lines: ['Hepatocystic', 'Triangle (Calot)'],
  },
  {
    id: 'common-bile-duct',
    side: 'right',
    anchorX: 500,
    anchorY: 382,
    preferredY: 404,
    lines: ['Common Bile', 'Duct (CBD)'],
  },
];

export function LapCholeSvg({ hotspots, selectedId, onSelect, quizMode }: LapCholeSvgProps) {
  return (
    <AnatomicalDiagramFrame
      ariaLabel="Laparoscopic Cholecystectomy — Hepatocystic Triangle and Critical View of Safety"
      plateTitle="Plate I · Hepatocystic Triangle & Critical View of Safety"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'CEPH', bottom: 'CAUD', left: 'RT', right: 'LT' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* ==================== Z1 (POSTERIOR): LIVER UNDERSURFACE & CYSTIC PLATE ==================== */}
          <g {...getLayerProps('liver-edge')}>
            {/* Organic liver lobe undersurface (Seg IVb / V) */}
            <path
              d="M 244 128 C 242 82 288 56 362 54 C 438 52 522 58 574 86 C 598 100 602 126 584 142 C 556 164 514 156 462 156 C 408 156 358 164 314 166 C 272 168 246 154 244 128 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.34"
              stroke={isFocused('liver-edge') ? 'var(--anat-active)' : 'var(--anat-organ)'}
              strokeWidth={isFocused('liver-edge') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Inner depth contours: falciform notch, cystic plate bed & Rouviere's sulcus crease */}
            <path
              d="M 264 134 C 296 144 338 142 376 138 C 414 134 446 136 482 140"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.25"
              strokeOpacity="0.6"
              strokeLinecap="round"
            />
            <path
              d="M 520 96 C 534 114 548 128 574 132"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.25"
              strokeOpacity="0.55"
              strokeLinecap="round"
            />
            <path
              d="M 278 96 C 314 82 368 78 424 84"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z2 (DEEP POSTERIOR): PORTAL VEIN & RIGHT HEPATIC ARTERY ==================== */}
          {/* Reference posterior portal vein silhouette behind biliary tree */}
          <path
            d="M 526 446 C 524 388 524 330 520 272 C 516 218 518 176 534 144"
            fill="none"
            stroke="var(--anat-vein)"
            strokeWidth="12"
            strokeOpacity="0.18"
            strokeLinecap="round"
          />
          <path
            d="M 520 446 C 518 388 518 330 514 272 C 510 218 512 176 528 144"
            fill="none"
            stroke="var(--anat-vein)"
            strokeWidth="1.25"
            strokeOpacity="0.32"
            strokeLinecap="round"
          />

          {/* Proper & Right Hepatic Artery passing POSTERIOR to the Common Hepatic Duct */}
          <g {...getLayerProps('cystic-artery')}>
            {/* Posterior hepatic artery ascending behind CHD */}
            <path
              d="M 546 444 C 544 378 540 318 530 264 C 524 232 512 212 496 208 C 482 204 468 208 456 212"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth={isFocused('cystic-artery') ? 5.5 : 4.5}
              strokeOpacity="0.55"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Inner arterial wall contour */}
            <path
              d="M 544 440 C 542 376 538 318 528 264 C 522 234 512 214 496 210"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z3: SURGICAL ZONES (DANGER & CVS HATCHING) ==================== */}
          {/* Hepatocystic Triangle (Surgical Triangle of Calot) */}
          <g {...getLayerProps('hepatocystic-triangle')}>
            <path
              d="M 364 162 C 412 158 456 156 492 158 C 492 208 492 256 492 302 C 446 294 402 276 364 252 C 362 222 362 190 364 162 Z"
              fill="url(#danger-hatch)"
              stroke={
                isFocused('hepatocystic-triangle') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('hepatocystic-triangle') ? 2.2 : 1.25}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Critical View of Safety (CVS) Cleared Window */}
          <g {...getLayerProps('cvs-window')}>
            <path
              d="M 352 172 C 384 168 418 166 440 172 C 444 198 442 228 432 252 C 406 254 378 248 358 240 C 350 218 348 194 352 172 Z"
              fill="url(#safe-hatch)"
              stroke={isFocused('cvs-window') ? 'var(--anat-active)' : 'var(--anat-active)'}
              strokeWidth={isFocused('cvs-window') ? 2.2 : 1.25}
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== Z4 (ANTERIOR TO RHA): BILIARY TREE (CHD & CBD) ==================== */}
          {/* Common Hepatic Duct (passes ANTERIOR to Right Hepatic Artery!) */}
          <g {...getLayerProps('common-hepatic-duct')}>
            {/* Background mask path so CHD cleanly occludes posterior RHA */}
            <path
              d="M 472 118 C 482 136 490 150 494 166 L 494 304 L 506 304 L 506 166 C 512 150 520 136 530 120"
              fill="var(--anat-canvas-bg)"
              stroke="none"
            />
            {/* Organic tubular CHD contour (2px outer) */}
            <path
              d="M 468 122 C 478 138 488 152 492 168 C 494 214 494 260 494 304 L 506 304 C 506 260 506 214 508 168 C 512 152 522 138 534 124 L 524 118 C 514 132 506 144 500 156 C 494 144 486 132 478 116 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.34"
              stroke={
                isFocused('common-hepatic-duct') ? 'var(--anat-active)' : 'var(--anat-duct)'
              }
              strokeWidth={isFocused('common-hepatic-duct') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px inner lumen highlight */}
            <path
              d="M 500 166 C 500 212 500 256 500 298"
              fill="none"
              stroke="var(--anat-duct)"
              strokeWidth="1.25"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          </g>

          {/* Common Bile Duct (CBD) descending to Duodenum */}
          <g {...getLayerProps('common-bile-duct')}>
            {/* Subtle duodenal wall C-curve at distal CBD */}
            <path
              d="M 468 438 C 482 466 520 470 546 446"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.5"
              strokeOpacity="0.55"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
            {/* Organic tubular CBD contour (2px outer) */}
            <path
              d="M 493 304 C 492 350 492 398 494 446 C 498 450 504 450 508 446 C 510 398 510 350 507 304 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.42"
              stroke={isFocused('common-bile-duct') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('common-bile-duct') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px axial 3 & 9 o'clock vascular/lumen contour */}
            <path
              d="M 500 312 C 500 356 500 398 501 440"
              fill="none"
              stroke="var(--anat-duct)"
              strokeWidth="1.25"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z5: CYSTIC DUCT (SPIRAL VALVES OF HEISTER) ==================== */}
          <g {...getLayerProps('cystic-duct')}>
            <path
              d="M 352 266 C 384 268 418 282 454 290 C 472 294 484 296 494 298 L 494 308 C 480 306 464 304 446 300 C 412 292 380 280 350 278 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.38"
              stroke={isFocused('cystic-duct') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('cystic-duct') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px spiral valves of Heister inner folds */}
            <path
              d="M 374 269 C 378 274 374 278 378 282 M 398 274 C 402 280 398 284 402 288 M 424 282 C 428 287 424 291 428 295 M 450 289 C 454 294 450 298 454 301"
              fill="none"
              stroke="var(--anat-duct)"
              strokeWidth="1.25"
              strokeOpacity="0.75"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z6 (ANTERIOR): CYSTIC ARTERY CROSSING TO GALLBLADDER ==================== */}
          <g {...getLayerProps('cystic-artery')}>
            {/* Main Cystic Artery trunk emerging into triangle and bifurcating on gallbladder wall */}
            <path
              d="M 494 208 C 464 210 426 214 388 224 C 374 228 362 232 350 238"
              fill="none"
              stroke={isFocused('cystic-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('cystic-artery') ? 4.2 : 3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Anterior & posterior terminal branches hugging gallbladder neck */}
            <path
              d="M 374 228 C 358 218 344 208 328 202 M 374 228 C 362 238 352 248 342 256"
              fill="none"
              stroke={isFocused('cystic-artery') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('cystic-artery') ? 2.4 : 1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== Z7 (ANTERIORMOST): GALLBLADDER & HARTMANN'S POUCH ==================== */}
          <g {...getLayerProps('infundibulum')}>
            {/* Organic pear-shaped gallbladder retracted superolaterally with Hartmann's pouch bulge */}
            <path
              d="M 254 220 C 242 192 260 162 292 168 C 322 174 344 202 356 234 C 364 256 364 276 350 288 C 336 300 314 302 294 288 C 274 274 262 244 254 220 Z"
              fill="var(--anat-duct)"
              fillOpacity="0.28"
              stroke={isFocused('infundibulum') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('infundibulum') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px inner serosal folds & Hartmann's pouch contour */}
            <path
              d="M 272 196 C 284 218 302 244 328 264 C 338 272 346 274 352 272"
              fill="none"
              stroke="var(--anat-duct)"
              strokeWidth="1.25"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
            <path
              d="M 294 184 C 312 198 328 218 340 242"
              fill="none"
              stroke="var(--anat-duct)"
              strokeWidth="1.25"
              strokeOpacity="0.5"
              strokeLinecap="round"
            />
            {/* Organic inferolateral retraction vector path (no polygon primitive) */}
            <path
              d="M 304 288 C 292 300 280 312 268 324 M 268 324 L 278 320 M 268 324 L 272 314"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="1.75"
              strokeDasharray="4 2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
