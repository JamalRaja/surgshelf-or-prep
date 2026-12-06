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
      ariaLabel="Carotid Endarterectomy — 2.5D Carotid Bifurcation and Cranial Nerve Danger Zones"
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
          {/* ==================== LAYER 0: DEEP CAROTID SHEATH & PREVERTEBRAL BED ==================== */}
          <path
            d="M 225 35 L 615 35 L 615 485 L 225 485 Z"
            fill="url(#bed-vignette)"
          />

          {/* ==================== LAYER 1 (POSTERIOR): VAGUS NERVE (CN X) & IJV ==================== */}
          {/* Vagus Nerve (CN X) tucked POSTERIOR in carotid sheath between CCA/ICA and IJV */}
          <g {...getLayerProps('vagus-nerve')}>
            <path
              d="M 489 98 C 487 212 487 332 489 458 L 495 458 C 493 332 493 212 495 98 Z"
              fill="url(#nerve-cyl-v)"
              stroke={isFocused('vagus-nerve') ? 'var(--anat-active)' : 'rgba(24,24,27,0.5)'}
              strokeWidth={isFocused('vagus-nerve') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Superior laryngeal nerve crossing deep/posterior behind ICA */}
            <path
              d="M 491 138 C 464 148 436 164 410 184"
              fill="none"
              stroke="#D9A826"
              strokeWidth="1.5"
              strokeOpacity="0.65"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            <path
              d="M 492 98 L 492 458"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Internal Jugular Vein (Posterolateral cylindrical venous trunk) */}
          <g {...getLayerProps('facial-vein-ijv')}>
            <path
              d="M 516 96 C 518 214 522 336 524 458 L 546 458 C 544 336 540 214 538 96 Z"
              fill="url(#vein-cyl-v)"
              stroke={isFocused('facial-vein-ijv') ? 'var(--anat-active)' : 'rgba(15,23,42,0.52)'}
              strokeWidth={isFocused('facial-vein-ijv') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* ==================== LAYER 2 (MID-PLANE WITH CAST SHADOWS): CCA, ECA, ICA & CAROTID BULB ==================== */}
          {/* Common Carotid Artery (CCA) Cylindrical Trunk */}
          <g filter="url(#plane-shadow)">
            <path
              d="M 412 458 C 412 406 412 358 414 316 L 438 316 C 436 358 436 406 436 458 Z"
              fill="url(#artery-cyl-v)"
              stroke="rgba(24,24,27,0.52)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* External Carotid Artery (ECA — anteromedial WITH Superior Thyroid, Lingual & Facial branches) */}
          <g {...getLayerProps('eca')} filter="url(#plane-shadow)">
            {/* Branches: Superior Thyroid, Lingual, Facial */}
            <path
              d="M 396 254 C 374 264 352 276 332 292 L 336 298 C 356 282 376 270 398 261 Z M 385 212 C 364 212 346 216 328 222 L 330 227 C 348 221 366 218 386 218 Z M 377 172 C 356 168 340 170 324 174 L 325 179 C 341 175 357 174 378 178 Z"
              fill="url(#artery-cyl-h)"
              stroke="rgba(24,24,27,0.45)"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Main ECA cylindrical trunk */}
            <path
              d="M 414 316 C 392 268 378 210 368 106 L 383 106 C 393 204 406 258 426 306 Z"
              fill="url(#artery-cyl-v)"
              stroke={isFocused('eca') ? 'var(--anat-active)' : 'rgba(24,24,27,0.52)'}
              strokeWidth={isFocused('eca') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 418 310 C 396 258 384 202 375 108"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Internal Carotid Artery (ICA — posterolateral, ZERO cervical branches) */}
          <g {...getLayerProps('ica')} filter="url(#plane-shadow)">
            <path
              d="M 426 308 C 446 266 456 208 456 104 L 474 104 C 474 212 464 274 438 318 Z"
              fill="url(#artery-cyl-v)"
              stroke={isFocused('ica') ? 'var(--anat-active)' : 'rgba(24,24,27,0.52)'}
              strokeWidth={isFocused('ica') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 434 312 C 454 266 464 208 465 106"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Carotid Bulb / Bifurcation Plaque & Carotid Sinus */}
          <g {...getLayerProps('carotid-bulb')}>
            <path
              d="M 414 276 C 428 258 452 262 458 286 C 464 310 450 334 428 334 C 410 334 402 308 414 276 Z"
              fill="url(#danger-hatch)"
              stroke={isFocused('carotid-bulb') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('carotid-bulb') ? 2.2 : 1.4}
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 446 274 C 454 290 450 312 436 324"
              fill="none"
              stroke="#F0C442"
              strokeWidth="1.8"
              strokeOpacity="0.85"
              strokeLinecap="round"
            />
          </g>

          {/* ==================== LAYER 3 (ANTERIOR WITH CAST SHADOWS): COMMON FACIAL VEIN, DIGASTRIC, CN XII & VII ==================== */}
          {/* Common Facial Vein crossing ANTERIOR to Carotid Bifurcation (key ligation landmark!) */}
          <g {...getLayerProps('facial-vein-ijv')} filter="url(#plane-shadow)">
            <path
              d="M 358 255 C 418 259 472 273 524 293 L 520 304 C 468 284 416 270 356 266 Z"
              fill="url(#vein-cyl-h)"
              stroke={isFocused('facial-vein-ijv') ? 'var(--anat-active)' : 'rgba(15,23,42,0.52)'}
              strokeWidth={isFocused('facial-vein-ijv') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 358 260 C 420 266 474 280 522 298"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Posterior Belly of Digastric (Superior anterior muscular boundary) */}
          <g {...getLayerProps('glossopharyngeal-digastric')} filter="url(#plane-shadow)">
            <path
              d="M 314 106 C 392 126 472 118 552 84 L 558 98 C 474 134 390 142 310 120 Z"
              fill="url(#organ-muscle-rad)"
              stroke={
                isFocused('glossopharyngeal-digastric')
                  ? 'var(--anat-active)'
                  : 'rgba(24,24,27,0.52)'
              }
              strokeWidth={isFocused('glossopharyngeal-digastric') ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 326 113 C 398 131 472 123 546 91"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* Hypoglossal Nerve (CN XII) crossing ANTERIOR to ICA/ECA with Ansa Cervicalis */}
          <g {...getLayerProps('hypoglossal-nerve')} filter="url(#vessel-shadow)">
            <path
              d="M 514 145 C 466 165 402 171 328 155 L 326 162 C 402 178 468 172 516 152 Z"
              fill="url(#nerve-cyl-h)"
              stroke={
                isFocused('hypoglossal-nerve') ? 'var(--anat-active)' : 'rgba(24,24,27,0.52)'
              }
              strokeWidth={isFocused('hypoglossal-nerve') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Descending Ansa Cervicalis */}
            <path
              d="M 438 168 C 434 198 430 226 426 254"
              fill="none"
              stroke="#D9A826"
              strokeWidth="2"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            <path
              d="M 514 148 C 466 168 402 174 328 158"
              fill="none"
              stroke="transparent"
              strokeWidth="14"
            />
          </g>

          {/* Marginal Mandibular Nerve (CN VII — superior retractor danger zone) */}
          <g {...getLayerProps('marginal-mandibular')} filter="url(#vessel-shadow)">
            <path
              d="M 312 74 C 378 60 448 58 518 68 L 517 73 C 448 63 378 65 313 79 Z"
              fill="url(#nerve-cyl-h)"
              stroke={
                isFocused('marginal-mandibular') ? 'var(--anat-active)' : 'rgba(24,24,27,0.48)'
              }
              strokeWidth={isFocused('marginal-mandibular') ? 2.2 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 312 76 C 378 62 448 60 518 70"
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
