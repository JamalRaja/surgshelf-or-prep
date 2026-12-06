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
  // Left Gutter
  {
    id: 'axillary-vein',
    side: 'left',
    anchorX: 342,
    anchorY: 102,
    preferredY: 94,
    lines: ['Axillary Vein', '(Superior Border)'],
  },
  {
    id: 'pec-minor-levels',
    side: 'left',
    anchorX: 368,
    anchorY: 178,
    preferredY: 184,
    lines: ['Pectoralis Minor', '(LN Levels I–III)'],
  },
  {
    id: 'lumpectomy-cavity',
    side: 'left',
    anchorX: 332,
    anchorY: 294,
    preferredY: 288,
    lines: ['Lumpectomy Site', '& Margin Clips'],
  },
  {
    id: 'clavipectoral-fascia',
    side: 'left',
    anchorX: 404,
    anchorY: 266,
    preferredY: 392,
    lines: ['Clavipectoral', 'Fascia'],
  },
  // Right Gutter
  {
    id: 'sentinel-node',
    side: 'right',
    anchorX: 484,
    anchorY: 196,
    preferredY: 120,
    lines: ['Sentinel Lymph', 'Node (Dual Tracer)'],
  },
  {
    id: 'intercostobrachial-nerve',
    side: 'right',
    anchorX: 548,
    anchorY: 236,
    preferredY: 222,
    lines: ['Intercostobrachial', 'Nerve (T2)'],
  },
  {
    id: 'thoracodorsal-bundle',
    side: 'right',
    anchorX: 556,
    anchorY: 320,
    preferredY: 316,
    lines: ['Thoracodorsal', 'Bundle (C6–C8)'],
  },
  {
    id: 'long-thoracic-nerve',
    side: 'right',
    anchorX: 440,
    anchorY: 386,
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
          {/* Reference Breast Silhouette */}
          <circle
            cx="306"
            cy="332"
            r="84"
            fill="var(--anat-organ)"
            fillOpacity="0.12"
            stroke="var(--anat-fascia)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {/* Z1: Pectoralis Minor Muscle (Defines Axillary Levels I, II, III) */}
          <g {...getLayerProps('pec-minor-levels')}>
            <polygon
              points="366,126 416,120 390,254 324,240"
              fill="url(#safe-hatch)"
              stroke={isFocused('pec-minor-levels') ? 'var(--anat-active)' : 'var(--anat-organ)'}
              strokeWidth={isFocused('pec-minor-levels') ? 2.8 : 1.7}
            />
          </g>

          {/* Z2: Lumpectomy Site & Lymphatic Drainage Channel */}
          <g {...getLayerProps('lumpectomy-cavity')}>
            <circle
              cx="336"
              cy="294"
              r="24"
              fill="url(#danger-hatch)"
              stroke={isFocused('lumpectomy-cavity') ? 'var(--anat-active)' : 'var(--anat-artery)'}
              strokeWidth={isFocused('lumpectomy-cavity') ? 3 : 1.8}
            />
            <circle cx="336" cy="294" r="4.5" fill="var(--anat-artery)" />
            <path
              d="M 358 280 C 394 256 432 224 468 206"
              fill="none"
              stroke="var(--anat-active)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>

          {/* Z3: Clavipectoral Fascia */}
          <g {...getLayerProps('clavipectoral-fascia')}>
            <path
              d="M 416 126 C 426 178 414 236 394 282"
              fill="none"
              stroke={
                isFocused('clavipectoral-fascia') ? 'var(--anat-active)' : 'var(--anat-fascia)'
              }
              strokeWidth={isFocused('clavipectoral-fascia') ? 5.5 : 3.5}
              strokeDasharray="6 3"
            />
          </g>

          {/* Z4: Axillary Vein (Superior Border) */}
          <g {...getLayerProps('axillary-vein')}>
            <path
              d="M 308 104 C 394 94 494 104 584 128"
              fill="none"
              stroke={isFocused('axillary-vein') ? 'var(--anat-active)' : 'var(--anat-vein)'}
              strokeWidth={isFocused('axillary-vein') ? 15 : 12}
              strokeLinecap="round"
            />
          </g>

          {/* Z5: Sentinel Lymph Node */}
          <g {...getLayerProps('sentinel-node')}>
            <ellipse
              cx="482"
              cy="198"
              rx="18"
              ry="13"
              fill="var(--anat-vein)"
              fillOpacity="0.82"
              stroke={isFocused('sentinel-node') ? 'var(--anat-active)' : 'var(--anat-ink)'}
              strokeWidth={isFocused('sentinel-node') ? 3 : 1.8}
            />
            <circle cx="482" cy="198" r="4" fill="var(--anat-frame-bg)" />
          </g>

          {/* Z6: Long Thoracic Nerve (Medial wall — Serratus Anterior) */}
          <g {...getLayerProps('long-thoracic-nerve')}>
            <path
              d="M 444 122 C 442 198 440 288 436 398"
              fill="none"
              stroke={isFocused('long-thoracic-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'}
              strokeWidth={isFocused('long-thoracic-nerve') ? 7.5 : 4.8}
              strokeLinecap="round"
            />
          </g>

          {/* Z7: Thoracodorsal Neurovascular Bundle (Lateral wall — Latissimus Dorsi) */}
          <g {...getLayerProps('thoracodorsal-bundle')}>
            <path
              d="M 548 128 C 552 212 554 300 558 398"
              fill="none"
              stroke={
                isFocused('thoracodorsal-bundle') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('thoracodorsal-bundle') ? 7.5 : 4.8}
              strokeLinecap="round"
            />
            <path
              d="M 558 130 C 562 214 564 302 568 398"
              fill="none"
              stroke="var(--anat-artery)"
              strokeWidth="2.8"
              opacity="0.78"
            />
          </g>

          {/* Z8: Intercostobrachial Nerve (T2 — Transverse across mid-axilla) */}
          <g {...getLayerProps('intercostobrachial-nerve')}>
            <path
              d="M 442 256 C 488 248 534 242 582 232"
              fill="none"
              stroke={
                isFocused('intercostobrachial-nerve') ? 'var(--anat-active)' : 'var(--anat-nerve)'
              }
              strokeWidth={isFocused('intercostobrachial-nerve') ? 6.5 : 4.2}
              strokeLinecap="round"
              strokeDasharray="6 3"
            />
          </g>
        </>
      )}
    </AnatomicalDiagramFrame>
  );
}
