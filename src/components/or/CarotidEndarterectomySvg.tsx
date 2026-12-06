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
  // Left Gutter
  {
    id: 'marginal-mandibular',
    side: 'left',
    anchorX: 332,
    anchorY: 74,
    preferredY: 88,
    lines: ['Marginal Mandibular', 'Nerve (CN VII)'],
  },
  {
    id: 'hypoglossal-nerve',
    side: 'left',
    anchorX: 338,
    anchorY: 162,
    preferredY: 178,
    lines: ['Hypoglossal Nerve', '(CN XII) & Ansa'],
  },
  {
    id: 'eca',
    side: 'left',
    anchorX: 376,
    anchorY: 222,
    preferredY: 274,
    lines: ['External Carotid', 'Artery (ECA)'],
  },
  {
    id: 'carotid-bulb',
    side: 'left',
    anchorX: 408,
    anchorY: 298,
    preferredY: 378,
    lines: ['Carotid Bulb /', 'Sinus Plaque'],
  },
  // Right Gutter
  {
    id: 'glossopharyngeal-digastric',
    side: 'right',
    anchorX: 526,
    anchorY: 94,
    preferredY: 94,
    lines: ['Post. Digastric &', 'CN IX / SLN'],
  },
  {
    id: 'ica',
    side: 'right',
    anchorX: 464,
    anchorY: 196,
    preferredY: 192,
    lines: ['Internal Carotid', 'Artery (ICA)'],
  },
  {
    id: 'facial-vein-ijv',
    side: 'right',
    anchorX: 530,
    anchorY: 294,
    preferredY: 292,
    lines: ['IJV & Common', 'Facial Vein'],
  },
  {
    id: 'vagus-nerve',
    side: 'right',
    anchorX: 492,
    anchorY: 386,
    preferredY: 392,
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
          {/* Z1: Posterior Belly of Digastric & CN IX / SLN */}
          <g {...getLayerProps('glossopharyngeal-digastric')}>
            <path
              d="M 314 112 Q 422 130 548 90"
              fill="none"
              stroke={
                isFocused('glossopharyngeal-digastric')
                  ? 'var(--anat-active)'
                  : 'var(--anat-organ)'
              }
              strokeWidth={isFocused('glossopharyngeal-digastric') ? 15 : 12}
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>

          {/* Z2: Marginal Mandibular Nerve (CN VII) */}
          <g {...getLayerProps('marginal-mandibular')}>
            <path
              d="M 312 76 Q 402 62 514 70"
              fill="none"
              stroke={
                isFocused('marginal-mandibular') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('marginal-mandibular') ? 6.5 : 4.2}
              strokeLinecap="round"
              strokeDasharray="6 3"
            />
          </g>

          {/* Z3: Internal Jugular Vein & Common Facial Vein */}
          <g {...getLayerProps('facial-vein-ijv')}>
            <path
              d="M 526 108 L 532 454"
              fill="none"
              stroke={isFocused('facial-vein-ijv') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('facial-vein-ijv') ? 20 : 16}
              strokeLinecap="round"
              opacity="0.76"
            />
            <path
              d="M 372 260 C 434 266 484 282 528 302"
              fill="none"
              stroke={isFocused('facial-vein-ijv') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('facial-vein-ijv') ? 9.5 : 7}
              strokeLinecap="round"
              strokeDasharray="5 3"
            />
          </g>

          {/* Z4: Vagus Nerve (CN X — posterior in carotid sheath) */}
          <g {...getLayerProps('vagus-nerve')}>
            <path
              d="M 492 112 L 492 454"
              fill="none"
              stroke={isFocused('vagus-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('vagus-nerve') ? 7.5 : 5}
              strokeLinecap="round"
            />
          </g>

          {/* Z5: Common Carotid Artery (CCA) trunk */}
          <path
            d="M 424 456 L 424 316"
            fill="none"
            stroke="var(--anat-artery)"
            strokeWidth="20"
            strokeLinecap="round"
          />

          {/* Z6: External Carotid Artery (ECA — anteromedial WITH branches) */}
          <g {...getLayerProps('eca')}>
            <path
              d="M 416 300 C 384 244 374 176 366 112"
              fill="none"
              stroke={isFocused('eca') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('eca') ? 16 : 13}
              strokeLinecap="round"
            />
            <path
              d="M 392 248 L 336 286"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M 378 198 L 328 206"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </g>

          {/* Z7: Internal Carotid Artery (ICA — posterolateral, NO cervical branches) */}
          <g {...getLayerProps('ica')}>
            <path
              d="M 434 296 C 454 244 462 182 464 108"
              fill="none"
              stroke={isFocused('ica') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('ica') ? 18 : 15}
              strokeLinecap="round"
            />
          </g>

          {/* Z8: Carotid Bulb / Bifurcation Plaque & Carotid Sinus */}
          <g {...getLayerProps('carotid-bulb')}>
            <ellipse
              cx="430"
              cy="292"
              rx="25"
              ry="34"
              fill="url(#danger-hatch)"
              stroke={isFocused('carotid-bulb') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('carotid-bulb') ? 3.2 : 2.2}
              strokeDasharray="5 3"
            />
          </g>

          {/* Z9: Hypoglossal Nerve (CN XII) & Ansa Cervicalis */}
          <g {...getLayerProps('hypoglossal-nerve')}>
            <path
              d="M 508 152 C 464 166 404 170 330 158"
              fill="none"
              stroke={isFocused('hypoglossal-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('hypoglossal-nerve') ? 7.5 : 5}
              strokeLinecap="round"
            />
            <path
              d="M 434 166 L 424 252"
              fill="none"
              stroke="var(--anat-nerve)"
              strokeWidth="2.4"
              strokeDasharray="3 3"
              opacity="0.85"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
