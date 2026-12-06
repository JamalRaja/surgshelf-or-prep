import type { SvgHotspot } from '../../types/clinical';

interface BreastSlnbSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

export function BreastSlnbSvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: BreastSlnbSvgProps) {
  const isSelected = (id: string) => selectedId === id;
  const labelFor = (id: string, fallback: string) => {
    const found = hotspots.find((h) => h.id === id);
    return found ? found.shortLabel : fallback;
  };
  const pillText = (id: string, num: string, fallback: string) =>
    quizMode ? `#${num}` : labelFor(id, fallback);

  return (
    <svg
      viewBox="0 0 760 460"
      role="img"
      aria-label="Interactive Breast Lumpectomy and Axillary SLNB Anatomy Schematic"
      className="h-auto w-full select-none rounded-xl bg-slate-950/90"
    >
      <rect x="0" y="0" width="760" height="460" fill="#090d16" />

      {/* Orientation headers */}
      <text x="20" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        ← MEDIAL (STERNUM / BREAST)
      </text>
      <text x="530" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        LATERAL (AXILLA / ARM) →
      </text>

      {/* Breast silhouette (medial-inferior) */}
      <circle
        cx="268"
        cy="308"
        r="92"
        fill="rgba(244, 114, 182, 0.10)"
        stroke="#475569"
        strokeWidth="2"
        strokeDasharray="5 4"
      />

      {/* 1. Lumpectomy Cavity (upper-outer quadrant of breast) */}
      <g onClick={() => onSelect('lumpectomy-cavity')} className="cursor-pointer">
        <circle
          cx="304"
          cy="268"
          r="24"
          fill={isSelected('lumpectomy-cavity') ? 'rgba(56, 189, 248, 0.30)' : 'rgba(244, 63, 94, 0.24)'}
          stroke={isSelected('lumpectomy-cavity') ? '#38bdf8' : '#f43f5e'}
          strokeWidth={isSelected('lumpectomy-cavity') ? 3 : 2}
        />
        {/* Localization wire / seed marker */}
        <circle cx="304" cy="268" r="5" fill="#fda4af" />
        {/* Lymphatic channel draining toward sentinel node */}
        <path
          d="M 326 254 C 362 232 396 206 432 192"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeDasharray="4 4"
        />
      </g>

      {/* 2. Pectoralis Minor Muscle (defines Levels I, II, III) */}
      <g onClick={() => onSelect('pec-minor-levels')} className="cursor-pointer">
        <polygon
          points="336,114 388,108 360,238 290,224"
          fill={isSelected('pec-minor-levels') ? 'rgba(56, 189, 248, 0.28)' : 'rgba(129, 140, 248, 0.24)'}
          stroke={isSelected('pec-minor-levels') ? '#38bdf8' : '#818cf8'}
          strokeWidth={isSelected('pec-minor-levels') ? 3 : 2}
        />
      </g>

      {/* 3. Clavipectoral Fascia (axillary entry plane along lateral pec border) */}
      <g onClick={() => onSelect('clavipectoral-fascia')} className="cursor-pointer">
        <path
          d="M 386 114 C 398 164 384 222 362 266"
          fill="none"
          stroke={isSelected('clavipectoral-fascia') ? '#38bdf8' : '#cbd5e1'}
          strokeWidth={isSelected('clavipectoral-fascia') ? 6 : 4}
          strokeDasharray="6 3"
        />
      </g>

      {/* 4. Axillary Vein (superior horizontal border of axilla) */}
      <g onClick={() => onSelect('axillary-vein')} className="cursor-pointer">
        <path
          d="M 276 92 C 364 82 468 92 554 114"
          fill="none"
          stroke={isSelected('axillary-vein') ? '#38bdf8' : '#3b82f6'}
          strokeWidth={isSelected('axillary-vein') ? 16 : 13}
          strokeLinecap="round"
        />
      </g>

      {/* 5. Sentinel Lymph Node (Level I, blue/hot node) */}
      <g onClick={() => onSelect('sentinel-node')} className="cursor-pointer">
        <ellipse
          cx="444"
          cy="184"
          rx="18"
          ry="13"
          fill="#0284c7"
          stroke={isSelected('sentinel-node') ? '#7dd3fc' : '#38bdf8'}
          strokeWidth={isSelected('sentinel-node') ? 3.5 : 2.2}
        />
        <circle cx="444" cy="184" r="4.5" fill="#e0f2fe" />
      </g>

      {/* 6. Long Thoracic Nerve (medial wall on serratus anterior) */}
      <g onClick={() => onSelect('long-thoracic-nerve')} className="cursor-pointer">
        <path
          d="M 412 108 C 408 182 404 264 398 354"
          fill="none"
          stroke={isSelected('long-thoracic-nerve') ? '#38bdf8' : '#facc15'}
          strokeWidth={isSelected('long-thoracic-nerve') ? 7.5 : 5}
          strokeLinecap="round"
        />
      </g>

      {/* 7. Thoracodorsal Neurovascular Bundle (lateral wall on latissimus dorsi) */}
      <g onClick={() => onSelect('thoracodorsal-bundle')} className="cursor-pointer">
        <path
          d="M 516 114 C 520 192 522 272 526 356"
          fill="none"
          stroke={isSelected('thoracodorsal-bundle') ? '#38bdf8' : '#f59e0b'}
          strokeWidth={isSelected('thoracodorsal-bundle') ? 7.5 : 5}
          strokeLinecap="round"
        />
        <path
          d="M 526 116 C 530 194 532 274 536 356"
          fill="none"
          stroke="#ef4444"
          strokeWidth="3"
          opacity="0.75"
        />
      </g>

      {/* 8. Intercostobrachial Nerve (T2 — transverse across mid-axilla) */}
      <g onClick={() => onSelect('intercostobrachial-nerve')} className="cursor-pointer">
        <path
          d="M 404 236 C 454 228 504 222 552 214"
          fill="none"
          stroke={isSelected('intercostobrachial-nerve') ? '#38bdf8' : '#fde047'}
          strokeWidth={isSelected('intercostobrachial-nerve') ? 7 : 4.5}
          strokeLinecap="round"
          strokeDasharray="6 3"
        />
      </g>

      {/* ==================== NON-OVERLAPPING CALLOUT PILLS ==================== */}
      {/* LEFT COLUMN (x: 16..196) */}
      {/* 1. Axillary Vein */}
      <g onClick={() => onSelect('axillary-vein')} className="cursor-pointer">
        <line x1="278" y1="90" x2="196" y2="78" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="64"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('axillary-vein') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('axillary-vein') ? '#7dd3fc' : '#3b82f6'}
          strokeWidth="1.5"
        />
        <text x="106" y="81" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('axillary-vein', '1', 'Axillary Vein')}
        </text>
      </g>

      {/* 2. Pectoralis Minor (Levels I-III) */}
      <g onClick={() => onSelect('pec-minor-levels')} className="cursor-pointer">
        <line x1="322" y1="166" x2="196" y2="162" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="148"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('pec-minor-levels') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('pec-minor-levels') ? '#7dd3fc' : '#818cf8'}
          strokeWidth="1.5"
        />
        <text x="106" y="165" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('pec-minor-levels', '2', 'Pec Minor (I–III)')}
        </text>
      </g>

      {/* 3. Lumpectomy Site */}
      <g onClick={() => onSelect('lumpectomy-cavity')} className="cursor-pointer">
        <line x1="280" y1="268" x2="196" y2="262" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="248"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('lumpectomy-cavity') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('lumpectomy-cavity') ? '#7dd3fc' : '#f43f5e'}
          strokeWidth="1.5"
        />
        <text x="106" y="265" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('lumpectomy-cavity', '3', 'Lumpectomy Site')}
        </text>
      </g>

      {/* 4. Clavipectoral Fascia */}
      <g onClick={() => onSelect('clavipectoral-fascia')} className="cursor-pointer">
        <line x1="370" y1="256" x2="196" y2="356" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="344"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('clavipectoral-fascia') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('clavipectoral-fascia') ? '#7dd3fc' : '#cbd5e1'}
          strokeWidth="1.5"
        />
        <text x="106" y="361" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('clavipectoral-fascia', '4', 'Clavipectoral F.')}
        </text>
      </g>

      {/* RIGHT COLUMN (x: 564..744) */}
      {/* 5. Sentinel Node */}
      <g onClick={() => onSelect('sentinel-node')} className="cursor-pointer">
        <line x1="462" y1="180" x2="564" y2="144" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="130"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('sentinel-node') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('sentinel-node') ? '#7dd3fc' : '#38bdf8'}
          strokeWidth="1.5"
        />
        <text x="654" y="147" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('sentinel-node', '5', 'Sentinel Node')}
        </text>
      </g>

      {/* 6. Intercostobrachial Nerve */}
      <g onClick={() => onSelect('intercostobrachial-nerve')} className="cursor-pointer">
        <line x1="544" y1="216" x2="564" y2="216" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="202"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('intercostobrachial-nerve') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('intercostobrachial-nerve') ? '#7dd3fc' : '#fde047'}
          strokeWidth="1.5"
        />
        <text x="654" y="219" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('intercostobrachial-nerve', '6', 'Intercostobrachial')}
        </text>
      </g>

      {/* 7. Thoracodorsal Bundle */}
      <g onClick={() => onSelect('thoracodorsal-bundle')} className="cursor-pointer">
        <line x1="528" y1="304" x2="564" y2="304" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="290"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('thoracodorsal-bundle') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('thoracodorsal-bundle') ? '#7dd3fc' : '#f59e0b'}
          strokeWidth="1.5"
        />
        <text x="654" y="307" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('thoracodorsal-bundle', '7', 'Thoracodorsal N.')}
        </text>
      </g>

      {/* BOTTOM CENTER: 8. Long Thoracic Nerve */}
      <g onClick={() => onSelect('long-thoracic-nerve')} className="cursor-pointer">
        <line x1="398" y1="354" x2="398" y2="404" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="308"
          y="404"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('long-thoracic-nerve') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('long-thoracic-nerve') ? '#7dd3fc' : '#facc15'}
          strokeWidth="1.5"
        />
        <text x="398" y="421" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('long-thoracic-nerve', '8', 'Long Thoracic N.')}
        </text>
      </g>
    </svg>
  );
}
