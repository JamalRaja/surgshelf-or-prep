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
    anchorX: 288,
    anchorY: 112,
    preferredY: 96,
    lines: ['Rectus Abdominis', '(Lateral Border)'],
  },
  {
    id: 'hesselbach-triangle',
    side: 'left',
    anchorX: 344,
    anchorY: 224,
    preferredY: 196,
    lines: ["Hesselbach's", 'Triangle (Direct)'],
  },
  {
    id: 'inguinal-ligament',
    side: 'left',
    anchorX: 312,
    anchorY: 284,
    preferredY: 296,
    lines: ['Inguinal Ligament', '/ Iliopubic Tract'],
  },
  {
    id: 'femoral-canal',
    side: 'left',
    anchorX: 344,
    anchorY: 326,
    preferredY: 392,
    lines: ['Femoral Canal'],
  },
  // Right Gutter (x: 635..824)
  {
    id: 'inferior-epigastric',
    side: 'right',
    anchorX: 374,
    anchorY: 136,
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
    anchorX: 552,
    anchorY: 312,
    preferredY: 306,
    lines: ['Triangle of Pain', '(LFCN / Genitofem.)'],
  },
  {
    id: 'triangle-of-doom',
    side: 'right',
    anchorX: 454,
    anchorY: 376,
    preferredY: 408,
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
          {/* Z1: Rectus Abdominis (Medial column) */}
          <g {...getLayerProps('rectus-abdominis')}>
            <path
              d="M 256 68 L 314 68 L 314 274 L 256 274 Z"
              fill="var(--anat-organ)"
              fillOpacity="0.32"
              stroke={isFocused('rectus-abdominis') ? 'var(--anat-active)' : 'var(--anat-organ)'}
              strokeWidth={isFocused('rectus-abdominis') ? 3 : 1.75}
            />
          </g>

          {/* Z2: Hesselbach's Triangle (Direct Hernia Zone) */}
          <g {...getLayerProps('hesselbach-triangle')}>
            <polygon
              points="316,134 410,240 316,274"
              fill="url(#safe-hatch)"
              stroke={
                isFocused('hesselbach-triangle') ? 'var(--anat-active)' : 'var(--anat-fascia)'
              }
              strokeWidth={isFocused('hesselbach-triangle') ? 2.8 : 1.6}
              strokeDasharray="5 4"
            />
          </g>

          {/* Z3: Triangle of Doom (Vas deferens medially, Gonadal vessels laterally — External Iliac Vessels) */}
          <g {...getLayerProps('triangle-of-doom')}>
            {/* External iliac artery & vein deep inside Triangle of Doom */}
            <path
              d="M 468 242 L 438 416"
              stroke="var(--anat-artery)"
              strokeWidth="8"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M 452 246 L 422 418"
              stroke="var(--anat-vein)"
              strokeWidth="8"
              strokeLinecap="round"
              opacity="0.72"
            />
            <polygon
              points="484,220 404,412 504,412"
              fill="url(#danger-hatch)"
              stroke={isFocused('triangle-of-doom') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('triangle-of-doom') ? 3 : 1.8}
            />
            {/* Vas deferens (medial border) */}
            <path
              d="M 484 220 L 404 412"
              stroke="var(--anat-fascia)"
              strokeWidth="2.2"
              strokeDasharray="5 3"
            />
            {/* Gonadal vessels (lateral border shared with Triangle of Pain) */}
            <path d="M 484 220 L 504 412" stroke="var(--anat-vein)" strokeWidth="2.4" />
          </g>

          {/* Z4: Triangle of Pain (Lateral to gonadal vessels, inferior to iliopubic tract) */}
          <g {...getLayerProps('triangle-of-pain')}>
            <polygon
              points="488,226 594,236 584,406 508,408"
              fill="url(#nerve-hatch)"
              stroke={isFocused('triangle-of-pain') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('triangle-of-pain') ? 3 : 1.8}
            />
            {/* Lateral femoral cutaneous & genitofemoral nerve fibers */}
            <path
              d="M 516 254 L 580 318"
              stroke="var(--anat-nerve)"
              strokeWidth="2.4"
              strokeDasharray="4 3"
            />
            <path
              d="M 512 276 L 572 378"
              stroke="var(--anat-nerve)"
              strokeWidth="2.4"
              strokeDasharray="4 3"
            />
          </g>

          {/* Z5: Femoral Canal (Below inguinal ligament, medial to femoral vein) */}
          <g {...getLayerProps('femoral-canal')}>
            <ellipse
              cx="350"
              cy="326"
              rx="32"
              ry="20"
              fill="var(--anat-duct)"
              fillOpacity="0.24"
              stroke={isFocused('femoral-canal') ? 'var(--anat-active)' : 'var(--anat-duct)'}
              strokeWidth={isFocused('femoral-canal') ? 3 : 1.8}
            />
          </g>

          {/* Z6: Inferior Epigastric Vessels */}
          <g {...getLayerProps('inferior-epigastric')}>
            <path
              d="M 424 252 L 332 94"
              fill="none"
              stroke={
                isFocused('inferior-epigastric') ? 'var(--anat-active)' : 'var(--anat-artery)'
              }
              strokeWidth={isFocused('inferior-epigastric') ? 8 : 5.5}
              strokeLinecap="round"
            />
            <path
              d="M 432 246 L 340 88"
              fill="none"
              stroke="var(--anat-vein)"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* Z7: Inguinal Ligament / Iliopubic Tract */}
          <g {...getLayerProps('inguinal-ligament')}>
            <path
              d="M 272 292 L 598 220"
              fill="none"
              stroke={isFocused('inguinal-ligament') ? 'var(--anat-active)' : 'var(--anat-fascia)'}
              strokeWidth={isFocused('inguinal-ligament') ? 10 : 7}
              strokeLinecap="round"
            />
          </g>

          {/* Z8: Internal (Deep) Inguinal Ring */}
          <g {...getLayerProps('internal-ring')}>
            <ellipse
              cx="484"
              cy="198"
              rx="28"
              ry="20"
              fill="var(--anat-fascia)"
              fillOpacity="0.18"
              stroke={isFocused('internal-ring') ? 'var(--anat-active)' : 'var(--anat-ink)'}
              strokeWidth={isFocused('internal-ring') ? 3 : 2}
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
