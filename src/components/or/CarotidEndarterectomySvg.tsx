import type { SvgHotspot } from '../../types/clinical';

interface CarotidEndarterectomySvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

export function CarotidEndarterectomySvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: CarotidEndarterectomySvgProps) {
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
      aria-label="Interactive Carotid Endarterectomy Bifurcation and Cranial Nerve Schematic"
      className="h-auto w-full select-none rounded-xl bg-slate-950/90"
    >
      <rect x="0" y="0" width="760" height="460" fill="#090d16" />

      {/* Orientation headers */}
      <text x="20" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        ← ANTERIOR / MEDIAL (TRACHEA)
      </text>
      <text x="530" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        POSTERIOR / LATERAL (SCM) →
      </text>

      {/* 1. Posterior Belly of Digastric & CN IX / SLN (superior limit) */}
      <g onClick={() => onSelect('glossopharyngeal-digastric')} className="cursor-pointer">
        <path
          d="M 280 94 Q 390 112 516 74"
          fill="none"
          stroke={isSelected('glossopharyngeal-digastric') ? '#38bdf8' : '#b45309'}
          strokeWidth={isSelected('glossopharyngeal-digastric') ? 16 : 13}
          strokeLinecap="round"
          opacity="0.78"
        />
      </g>

      {/* 2. Marginal Mandibular Nerve (CN VII — superior retractor danger zone) */}
      <g onClick={() => onSelect('marginal-mandibular')} className="cursor-pointer">
        <path
          d="M 272 64 Q 360 52 478 58"
          fill="none"
          stroke={isSelected('marginal-mandibular') ? '#38bdf8' : '#fde047'}
          strokeWidth={isSelected('marginal-mandibular') ? 7 : 4.5}
          strokeLinecap="round"
          strokeDasharray="6 3"
        />
      </g>

      {/* 3. Internal Jugular Vein & Common Facial Vein (lateral + crossing bifurcation) */}
      <g onClick={() => onSelect('facial-vein-ijv')} className="cursor-pointer">
        {/* IJV vertical lateral trunk */}
        <path
          d="M 488 92 L 494 408"
          fill="none"
          stroke={isSelected('facial-vein-ijv') ? '#38bdf8' : '#3b82f6'}
          strokeWidth={isSelected('facial-vein-ijv') ? 22 : 18}
          strokeLinecap="round"
          opacity="0.78"
        />
        {/* Common Facial Vein crossing anteriorly over carotid bifurcation */}
        <path
          d="M 332 232 C 396 238 446 254 490 272"
          fill="none"
          stroke={isSelected('facial-vein-ijv') ? '#38bdf8' : '#60a5fa'}
          strokeWidth={isSelected('facial-vein-ijv') ? 10 : 7.5}
          strokeLinecap="round"
          strokeDasharray="5 3"
        />
      </g>

      {/* 4. Vagus Nerve (CN X — posterior in carotid sheath between IJV & CCA) */}
      <g onClick={() => onSelect('vagus-nerve')} className="cursor-pointer">
        <path
          d="M 454 96 L 454 408"
          fill="none"
          stroke={isSelected('vagus-nerve') ? '#38bdf8' : '#facc15'}
          strokeWidth={isSelected('vagus-nerve') ? 8 : 5.5}
          strokeLinecap="round"
        />
      </g>

      {/* 5. Common Carotid Artery (CCA) trunk */}
      <path
        d="M 386 410 L 386 286"
        fill="none"
        stroke="#ef4444"
        strokeWidth="22"
        strokeLinecap="round"
      />

      {/* 6. External Carotid Artery (ECA — anteromedial, WITH branches!) */}
      <g onClick={() => onSelect('eca')} className="cursor-pointer">
        <path
          d="M 378 270 C 344 218 334 156 326 98"
          fill="none"
          stroke={isSelected('eca') ? '#38bdf8' : '#f43f5e'}
          strokeWidth={isSelected('eca') ? 17 : 14}
          strokeLinecap="round"
        />
        {/* Superior Thyroid Artery (1st branch of ECA) & Lingual/Facial branches */}
        <path d="M 352 222 L 298 258" fill="none" stroke="#f43f5e" strokeWidth="6" strokeLinecap="round" />
        <path d="M 338 176 L 288 184" fill="none" stroke="#f43f5e" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* 7. Internal Carotid Artery (ICA — posterolateral, NO cervical branches!) */}
      <g onClick={() => onSelect('ica')} className="cursor-pointer">
        <path
          d="M 396 266 C 416 218 424 162 426 92"
          fill="none"
          stroke={isSelected('ica') ? '#38bdf8' : '#dc2626'}
          strokeWidth={isSelected('ica') ? 19 : 16}
          strokeLinecap="round"
        />
      </g>

      {/* 8. Carotid Bulb / Bifurcation Plaque & Carotid Sinus */}
      <g onClick={() => onSelect('carotid-bulb')} className="cursor-pointer">
        <ellipse
          cx="392"
          cy="262"
          rx="26"
          ry="34"
          fill={isSelected('carotid-bulb') ? 'rgba(56, 189, 248, 0.34)' : 'rgba(250, 204, 21, 0.28)'}
          stroke={isSelected('carotid-bulb') ? '#38bdf8' : '#fbbf24'}
          strokeWidth={isSelected('carotid-bulb') ? 3.5 : 2.5}
          strokeDasharray="5 3"
        />
      </g>

      {/* 9. Hypoglossal Nerve (CN XII — horizontal high across ICA/ECA + ansa cervicalis) */}
      <g onClick={() => onSelect('hypoglossal-nerve')} className="cursor-pointer">
        <path
          d="M 468 134 C 424 148 364 152 288 138"
          fill="none"
          stroke={isSelected('hypoglossal-nerve') ? '#38bdf8' : '#fef08a'}
          strokeWidth={isSelected('hypoglossal-nerve') ? 8 : 5.5}
          strokeLinecap="round"
        />
        {/* Descending ansa cervicalis */}
        <path
          d="M 394 148 L 386 226"
          fill="none"
          stroke="#fef08a"
          strokeWidth="2.5"
          strokeDasharray="3 3"
          opacity="0.85"
        />
      </g>

      {/* ==================== NON-OVERLAPPING CALLOUT PILLS ==================== */}
      {/* LEFT COLUMN (x: 16..196) */}
      {/* 1. Marginal Mandibular Nerve */}
      <g onClick={() => onSelect('marginal-mandibular')} className="cursor-pointer">
        <line x1="274" y1="64" x2="196" y2="74" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="60"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('marginal-mandibular') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('marginal-mandibular') ? '#7dd3fc' : '#fde047'}
          strokeWidth="1.5"
        />
        <text x="106" y="77" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('marginal-mandibular', '1', 'Marginal Mandib. N.')}
        </text>
      </g>

      {/* 2. CN XII (Hypoglossal) */}
      <g onClick={() => onSelect('hypoglossal-nerve')} className="cursor-pointer">
        <line x1="288" y1="138" x2="196" y2="152" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="138"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('hypoglossal-nerve') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('hypoglossal-nerve') ? '#7dd3fc' : '#fef08a'}
          strokeWidth="1.5"
        />
        <text x="106" y="155" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('hypoglossal-nerve', '2', 'CN XII (Hypoglossal)')}
        </text>
      </g>

      {/* 3. ECA (with branches) */}
      <g onClick={() => onSelect('eca')} className="cursor-pointer">
        <line x1="336" y1="204" x2="196" y2="236" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="222"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('eca') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('eca') ? '#7dd3fc' : '#f43f5e'}
          strokeWidth="1.5"
        />
        <text x="106" y="239" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('eca', '3', 'ECA')}
        </text>
      </g>

      {/* 4. Carotid Bulb / Sinus */}
      <g onClick={() => onSelect('carotid-bulb')} className="cursor-pointer">
        <line x1="366" y1="274" x2="196" y2="334" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="320"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('carotid-bulb') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('carotid-bulb') ? '#7dd3fc' : '#fbbf24'}
          strokeWidth="1.5"
        />
        <text x="106" y="337" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('carotid-bulb', '4', 'Carotid Bulb')}
        </text>
      </g>

      {/* RIGHT COLUMN (x: 564..744) */}
      {/* 5. Digastric / CN IX */}
      <g onClick={() => onSelect('glossopharyngeal-digastric')} className="cursor-pointer">
        <line x1="516" y1="76" x2="564" y2="76" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="62"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('glossopharyngeal-digastric') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('glossopharyngeal-digastric') ? '#7dd3fc' : '#b45309'}
          strokeWidth="1.5"
        />
        <text x="654" y="79" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('glossopharyngeal-digastric', '5', 'Digastric / CN IX')}
        </text>
      </g>

      {/* 6. ICA (no cervical branches) */}
      <g onClick={() => onSelect('ica')} className="cursor-pointer">
        <line x1="432" y1="184" x2="564" y2="164" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="150"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('ica') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('ica') ? '#7dd3fc' : '#dc2626'}
          strokeWidth="1.5"
        />
        <text x="654" y="167" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('ica', '6', 'ICA')}
        </text>
      </g>

      {/* 7. IJV / Common Facial Vein */}
      <g onClick={() => onSelect('facial-vein-ijv')} className="cursor-pointer">
        <line x1="504" y1="264" x2="564" y2="256" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="242"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('facial-vein-ijv') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('facial-vein-ijv') ? '#7dd3fc' : '#3b82f6'}
          strokeWidth="1.5"
        />
        <text x="654" y="259" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('facial-vein-ijv', '7', 'IJV / Facial Vein')}
        </text>
      </g>

      {/* 8. CN X (Vagus Nerve) */}
      <g onClick={() => onSelect('vagus-nerve')} className="cursor-pointer">
        <line x1="458" y1="358" x2="564" y2="358" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="344"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('vagus-nerve') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('vagus-nerve') ? '#7dd3fc' : '#facc15'}
          strokeWidth="1.5"
        />
        <text x="654" y="361" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('vagus-nerve', '8', 'CN X (Vagus)')}
        </text>
      </g>
    </svg>
  );
}
