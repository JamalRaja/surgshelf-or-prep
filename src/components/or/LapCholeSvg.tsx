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
    anchorX: 342,
    anchorY: 108,
    preferredY: 96,
    lines: ['Inferior Liver Edge', '(Seg IVb / V)'],
  },
  {
    id: 'infundibulum',
    side: 'left',
    anchorX: 314,
    anchorY: 248,
    preferredY: 204,
    lines: ['Infundibulum', "(Hartmann's Pouch)"],
  },
  {
    id: 'cvs-window',
    side: 'left',
    anchorX: 400,
    anchorY: 204,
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
    anchorX: 452,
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
      ariaLabel="Laparoscopic Cholecystectomy — 2.5D Hepatocystic Triangle and Critical View of Safety"
      plateTitle="Plate I · Hepatocystic Triangle & Critical View of Safety"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'CEPH', bottom: 'CAUD', left: 'RT', right: 'LT' }}
    >
      {({ getLayerProps, isFocused }) => {
        const cvsActive = isFocused('cvs-window');
        return (
          <>
            {/* ==================== LAYER 0: DEEP PERITONEAL / CYSTIC PLATE BED ==================== */}
            <path
              d="M 225 35 L 615 35 L 615 485 L 225 485 Z"
              fill="url(#bed-vignette)"
            />
            {/* Exposed lower 1/3 cystic plate fibrous bed */}
            <path
              d="M 332 146 C 368 140 412 142 442 156 C 436 176 414 190 384 196 C 356 200 334 188 326 168 C 324 160 326 152 332 146 Z"
              fill="url(#fascia-cyl-h)"
              fillOpacity={cvsActive ? 0.55 : 0.28}
              stroke="rgba(24,24,27,0.35)"
              strokeWidth="0.9"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />

            {/* ==================== LAYER 1 (POSTERIOR): PORTAL VEIN, RHA BEHIND CHD & DUODENUM ==================== */}
            {/* Posterior Portal Vein (deepest tubular vessel behind hepatic triad) */}
            <path
              d="M 512 456 C 510 388 510 324 506 264 C 504 214 506 170 520 134 L 542 138 C 528 174 526 216 528 264 C 532 324 532 388 534 456 Z"
              fill="url(#vein-cyl-v)"
              fillOpacity="0.62"
              stroke="rgba(15,23,42,0.42)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Duodenum C-loop silhouette posterior-inferiorly where CBD enters */}
            <path
              d="M 464 432 C 478 468 526 474 556 444 C 562 438 564 430 562 424 L 548 418 C 526 446 488 446 476 420 Z"
              fill="url(#organ-muscle-rad)"
              fillOpacity="0.34"
              stroke="rgba(24,24,27,0.35)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Proper & Right Hepatic Artery passing POSTERIOR to the Common Hepatic Duct (80% anatomy!) */}
            <g {...getLayerProps('cystic-artery')}>
              <path
                d="M 538 450 C 536 382 532 320 524 268 C 518 234 508 214 494 210 C 482 206 468 208 454 212 L 456 220 C 468 216 480 214 490 218 C 502 222 510 240 516 270 C 524 322 528 384 530 450 Z"
                fill="url(#artery-cyl-v)"
                fillOpacity="0.88"
                stroke={isFocused('cystic-artery') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
                strokeWidth={isFocused('cystic-artery') ? 2 : 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* ==================== LAYER 2 (MID-PLANE WITH CAST SHADOWS): LIVER, ZONES, BILIARY TREE ==================== */}
            {/* Liver Undersurface (Segments IVb / V) retracted superiorly */}
            <g {...getLayerProps('liver-edge')} filter="url(#plane-shadow)">
              <path
                d="M 242 126 C 240 78 288 52 364 50 C 440 48 524 54 576 84 C 600 98 604 124 584 142 C 556 164 514 156 462 156 C 408 156 358 164 314 166 C 270 168 244 152 242 126 Z"
                fill="url(#organ-liver-rad)"
                stroke={isFocused('liver-edge') ? 'var(--anat-active)' : 'rgba(24,24,27,0.52)'}
                strokeWidth={isFocused('liver-edge') ? 2.4 : 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Moist Glisson's capsule specular highlight */}
              <path
                d="M 272 86 C 318 64 410 60 492 74 C 440 80 354 84 282 106 C 266 110 260 94 272 86 Z"
                fill="#FFFFFF"
                opacity="0.14"
                filter="url(#serosa-sheen)"
              />
              {/* Rouviere's sulcus & inferior parenchymal contour */}
              <path
                d="M 268 134 C 304 144 344 142 384 138 M 516 96 C 534 116 550 128 574 132"
                fill="none"
                stroke="rgba(24,24,27,0.38)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>

            {/* Hepatocystic Triangle (Surgical Triangle of Calot) */}
            <g {...getLayerProps('hepatocystic-triangle')}>
              <path
                d="M 362 162 C 410 158 456 156 492 158 C 492 208 492 256 492 302 C 446 294 402 276 364 252 C 362 222 362 190 362 162 Z"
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

            {/* Critical View of Safety (CVS) Cleared Window Overlay */}
            <g {...getLayerProps('cvs-window')}>
              <path
                d="M 348 170 C 382 164 420 164 444 172 C 448 200 444 230 434 254 C 406 256 376 250 356 240 C 346 218 344 192 348 170 Z"
                fill="url(#safe-hatch)"
                fillOpacity={cvsActive ? 1 : 0.72}
                stroke="var(--anat-active)"
                strokeWidth={cvsActive ? 2.4 : 1.25}
                strokeDasharray="4 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Common Hepatic Duct (ANTERIOR to Right Hepatic Artery, casting shadow onto RHA!) */}
            <g {...getLayerProps('common-hepatic-duct')} filter="url(#plane-shadow)">
              <path
                d="M 468 122 C 478 138 488 152 492 168 C 493 214 493 260 493 306 L 507 306 C 507 260 507 214 508 168 C 512 152 522 138 534 124 L 524 118 C 514 132 506 144 500 156 C 494 144 486 132 478 116 Z"
                fill="url(#duct-cyl-v)"
                stroke={
                  isFocused('common-hepatic-duct') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'
                }
                strokeWidth={isFocused('common-hepatic-duct') ? 2.4 : 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 14px transparent touch hit-area */}
              <path
                d="M 500 154 L 500 304"
                fill="none"
                stroke="transparent"
                strokeWidth="14"
              />
            </g>

            {/* Common Bile Duct (CBD) descending to Duodenum */}
            <g {...getLayerProps('common-bile-duct')} filter="url(#plane-shadow)">
              <path
                d="M 493 304 C 492 350 492 398 494 446 C 498 450 504 450 508 446 C 510 398 510 350 507 304 Z"
                fill="url(#duct-cyl-v)"
                stroke={
                  isFocused('common-bile-duct') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'
                }
                strokeWidth={isFocused('common-bile-duct') ? 2.4 : 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 14px transparent touch hit-area */}
              <path
                d="M 500 306 L 500 446"
                fill="none"
                stroke="transparent"
                strokeWidth="14"
              />
            </g>

            {/* Cystic Duct with subtle Spiral Valves of Heister texture */}
            <g {...getLayerProps('cystic-duct')} filter="url(#vessel-shadow)">
              <path
                d="M 350 266 C 384 268 418 282 454 290 C 472 294 484 296 495 298 L 495 309 C 480 307 464 305 446 301 C 412 293 380 280 348 278 Z"
                fill="url(#duct-cyl-h)"
                stroke={isFocused('cystic-duct') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
                strokeWidth={isFocused('cystic-duct') ? 2.2 : 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Subtle Spiral Valves of Heister folds */}
              <path
                d="M 374 269 C 378 274 374 278 378 282 M 398 274 C 402 280 398 284 402 288 M 424 282 C 428 287 424 291 428 295 M 450 289 C 454 294 450 298 454 301"
                fill="none"
                stroke="rgba(24,24,27,0.45)"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              {/* 14px transparent touch hit-area */}
              <path
                d="M 350 272 C 396 278 446 296 494 304"
                fill="none"
                stroke="transparent"
                strokeWidth="14"
              />
            </g>

            {/* ==================== LAYER 3 (ANTERIOR): CYSTIC ARTERY & RETRACTED GALLBLADDER ==================== */}
            {/* Cystic Artery branching off RHA inside Hepatocystic Triangle onto Gallbladder wall */}
            <g {...getLayerProps('cystic-artery')} filter="url(#vessel-shadow)">
              <path
                d="M 490 207 C 460 209 422 213 384 223 C 370 227 358 231 346 237 L 350 244 C 362 238 374 234 386 230 C 424 220 462 216 490 214 Z"
                fill="url(#artery-cyl-h)"
                stroke={isFocused('cystic-artery') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
                strokeWidth={isFocused('cystic-artery') ? 2.2 : 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Anterior & posterior terminal gallbladder wall branches */}
              <path
                d="M 374 229 C 358 218 344 208 328 202 M 374 229 C 362 239 352 248 342 256"
                fill="none"
                stroke="#C83E3B"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* 14px transparent touch hit-area */}
              <path
                d="M 490 210 C 440 214 392 222 348 240"
                fill="none"
                stroke="transparent"
                strokeWidth="14"
              />
            </g>

            {/* Gallbladder Fundus, Body & Hartmann's Pouch (Anterior with cast shadow + moist serosa sheen) */}
            <g {...getLayerProps('infundibulum')} filter="url(#plane-shadow)">
              <path
                d="M 252 218 C 240 190 258 160 290 166 C 322 172 344 200 356 234 C 364 256 364 276 350 288 C 336 300 314 302 292 288 C 272 274 260 242 252 218 Z"
                fill="url(#organ-gb-rad)"
                stroke={isFocused('infundibulum') ? 'var(--anat-active)' : 'rgba(24,24,27,0.55)'}
                strokeWidth={isFocused('infundibulum') ? 2.4 : 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Moist serosa specular highlight */}
              <path
                d="M 268 186 C 282 176 306 184 322 208 C 306 204 284 202 268 212 C 262 204 262 192 268 186 Z"
                fill="#FFFFFF"
                opacity="0.16"
                filter="url(#serosa-sheen)"
              />
              {/* Hartmann's pouch retraction fold */}
              <path
                d="M 284 234 C 302 252 324 268 348 272"
                fill="none"
                stroke="rgba(24,24,27,0.34)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Inferolateral traction vector */}
              <path
                d="M 304 290 C 292 302 280 314 268 326 M 268 326 L 278 322 M 268 326 L 272 316"
                fill="none"
                stroke="var(--anat-active)"
                strokeWidth="1.6"
                strokeDasharray="4 2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </>
        );
      }}
    </AnatomicalDiagramFrame>
  );
}
