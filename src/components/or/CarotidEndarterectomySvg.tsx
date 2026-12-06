import type { SvgHotspot } from '../../types/clinical';
import {
  AnatomicalDiagramFrame,
  type DiagramCallout,
} from './AnatomicalDiagramFrame';

interface CarotidEndarterectomySvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

const CALLOUTS: DiagramCallout[] = [
  // Left Gutter (x: 16..205)
  {
    id: 'marginal-mandibular',
    side: 'left',
    anchorX: 344,
    anchorY: 72,
    preferredY: 88,
    lines: ['Marginal Mandibular', 'Nerve (CN VII)'],
  },
  {
    id: 'hypoglossal-nerve',
    side: 'left',
    anchorX: 354,
    anchorY: 162,
    preferredY: 178,
    lines: ['Hypoglossal Nerve', '(CN XII) & Ansa'],
  },
  {
    id: 'eca',
    side: 'left',
    anchorX: 378,
    anchorY: 222,
    preferredY: 274,
    lines: ['External Carotid', 'Artery (ECA)'],
  },
  {
    id: 'carotid-bulb',
    side: 'left',
    anchorX: 416,
    anchorY: 300,
    preferredY: 382,
    lines: ['Carotid Bulb /', 'Sinus Plaque'],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'glossopharyngeal-digastric',
    side: 'right',
    anchorX: 522,
    anchorY: 96,
    preferredY: 94,
    lines: ['Post. Digastric &', 'CN IX / SLN'],
  },
  {
    id: 'ica',
    side: 'right',
    anchorX: 462,
    anchorY: 196,
    preferredY: 192,
    lines: ['Internal Carotid', 'Artery (ICA)'],
  },
  {
    id: 'facial-vein-ijv',
    side: 'right',
    anchorX: 526,
    anchorY: 294,
    preferredY: 292,
    lines: ['IJV & Common', 'Facial Vein'],
  },
  {
    id: 'vagus-nerve',
    side: 'right',
    anchorX: 492,
    anchorY: 388,
    preferredY: 396,
    lines: ['Vagus Nerve', '(CN X · Post.)'],
  },
];

export function CarotidEndarterectomySvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: CarotidEndarterectomySvgProps) {
  return (
    <AnatomicalDiagramFrame
      ariaLabel="Carotid Endarterectomy — Carotid Bifurcation and Cranial Nerve Danger Zones"
      plateTitle="Plate V · Carotid Bifurcation & Cranial Nerve Danger Zones"
      hotspots={hotspots}
      callouts={CALLOUTS}
      selectedId={selectedId}
      onSelect={onSelect}
      quizMode={quizMode}
      compass={{ top: 'SUP', bottom: 'INF', left: 'ANT', right: 'POST' }}
    >
      {({ getLayerProps, isFocused }) => (
        <>
          {/* ==================== Z1 (DEEPEST POSTERIOR): VAGUS NERVE (CN X) IN CAROTID SHEATH ==================== */}
          <g {...getLayerProps('vagus-nerve')}>
            <path
              d="M 492 98 C 490 212 490 332 492 458"
              fill="none"
              stroke={isFocused('vagus-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('vagus-nerve') ? 4.8 : 3.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Superior laryngeal nerve branch coursing medially behind ICA */}
            <path
              d="M 491 138 C 464 148 436 164 410 184"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.25"
              strokeOpacity="0.65"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z2 (POSTEROLATERAL): INTERNAL JUGULAR VEIN ==================== */}
          <g {...getLayerProps('facial-vein-ijv')}>
            <path
              d="M 516 96 C 518 214 522 336 524 458 L 544 458 C 542 336 538 214 536 96 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.34"
              stroke={isFocused('facial-vein-ijv') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('facial-vein-ijv') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px venous highlight contour */}
            <path
              d="M 526 106 C 528 220 532 338 534 448"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z3: COMMON CAROTID, ECA (WITH BRANCHES) & ICA (NO BRANCHES) ==================== */}
          {/* Common Carotid Artery (CCA) trunk */}
          <path
            d="M 412 458 C 412 406 412 358 414 316 L 438 316 C 436 358 436 406 436 458 Z"
            fill="var(--anat-artery)"
            fillOpacity="0.34"
            stroke="var(--anat-artery)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 424 452 C 424 406 424 362 426 322"
            fill="none"
            stroke="var(--anat-canvas-bg)"
            strokeWidth="1.25"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />

          {/* External Carotid Artery (ECA — anteromedial WITH Superior Thyroid, Lingual & Facial branches) */}
          <g {...getLayerProps('eca')}>
            <path
              d="M 414 316 C 392 268 378 210 368 106 L 382 106 C 392 204 406 258 426 306 Z"
              fill="var(--anat-artery)"
              fillOpacity="0.34"
              stroke={isFocused('eca') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('eca') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Superior Thyroid Artery (1st branch!), Lingual & Facial branches */}
            <path
              d="M 394 256 C 374 266 352 278 334 294 M 384 214 C 364 214 346 218 328 224 M 376 174 C 356 170 340 172 324 176"
              fill="none"
              stroke={isFocused('eca') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('eca') ? 3.2 : 2.2}
              strokeLinecap="round"
            />
            {/* 1.25px inner ECA lumen contour */}
            <path
              d="M 416 304 C 396 258 384 204 375 114"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* Internal Carotid Artery (ICA — posterolateral, smooth bulb tapering upward, ZERO cervical branches) */}
          <g {...getLayerProps('ica')}>
            <path
              d="M 426 308 C 446 266 456 208 456 104 L 474 104 C 474 212 464 274 438 318 Z"
              fill="var(--anat-artery)"
              fillOpacity="0.42"
              stroke={isFocused('ica') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('ica') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px inner ICA lumen contour */}
            <path
              d="M 436 306 C 454 264 464 208 465 112"
              fill="none"
              stroke="var(--anat-canvas-bg)"
              strokeWidth="1.25"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </g>

          {/* Carotid Bulb / Bifurcation Plaque & Carotid Sinus (1.25px dashed + danger-hatch) */}
          <g {...getLayerProps('carotid-bulb')}>
            <path
              d="M 414 276 C 428 258 452 262 458 286 C 464 310 450 334 428 334 C 410 334 402 308 414 276 Z"
              fill="url(#danger-hatch)"
              stroke={isFocused('carotid-bulb') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('carotid-bulb') ? 2.4 : 1.5}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Inner atherosclerotic plaque eccentric contour */}
            <path
              d="M 446 274 C 454 290 450 312 436 324"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.5"
              strokeOpacity="0.8"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== Z4 (ANTERIOR TO BIFURCATION): COMMON FACIAL VEIN ==================== */}
          <g {...getLayerProps('facial-vein-ijv')}>
            {/* Common Facial Vein crossing ANTERIOR to ECA/ICA directly over the bifurcation */}
            <path
              d="M 358 256 C 418 260 472 274 522 294 L 518 304 C 468 284 416 270 356 266 Z"
              fill="var(--anat-vein)"
              fillOpacity="0.52"
              stroke={isFocused('facial-vein-ijv') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('facial-vein-ijv') ? 2.4 : 1.75}
              strokeDasharray="4 2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== Z5 (SUPERIOR ANTERIOR): DIGASTRIC, CN XII & MARGINAL MANDIBULAR ==================== */}
          {/* Posterior Belly of Digastric & CN IX / SLN */}
          <g {...getLayerProps('glossopharyngeal-digastric')}>
            <path
              d="M 314 106 C 392 126 472 118 552 84 L 558 98 C 474 134 390 142 310 120 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.4"
              stroke={
                isFocused('glossopharyngeal-digastric')
                  ? 'var(--anat-active)'
                  : 'var(--anat-organ)'
              }
              strokeWidth={isFocused('glossopharyngeal-digastric') ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 1.25px muscle belly striation */}
            <path
              d="M 324 114 C 398 132 472 124 548 92"
              fill="none"
              stroke="var(--anat-organ)"
              strokeWidth="1.25"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          </g>

          {/* Hypoglossal Nerve (CN XII) sweeping ANTERIOR to ICA/ECA + descending Ansa Cervicalis */}
          <g {...getLayerProps('hypoglossal-nerve')}>
            <path
              d="M 514 148 C 466 168 402 174 328 158"
              fill="none"
              stroke={
                isFocused('hypoglossal-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('hypoglossal-nerve') ? 4.8 : 3.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Descending root of Ansa Cervicalis (landmark leading up to CN XII) */}
            <path
              d="M 438 168 C 434 198 430 226 426 254"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>

          {/* Marginal Mandibular Nerve (CN VII Branch — highest superior retractor danger zone) */}
          <g {...getLayerProps('marginal-mandibular')}>
            <path
              d="M 312 76 C 378 62 448 60 518 70"
              fill="none"
              stroke={
                isFocused('marginal-mandibular') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('marginal-mandibular') ? 4.2 : 2.8}
              strokeDasharray="6 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Delicate mandibular angle contour hint */}
            <path
              d="M 304 62 C 374 48 452 46 530 58"
              fill="none"
              stroke="var(--anat-fascia)"
              strokeWidth="1.25"
              strokeOpacity="0.35"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
