import type { SvgHotspot } from '../../types/clinical';

interface ThyroidectomySvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

export function ThyroidectomySvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: ThyroidectomySvgProps) {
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
      aria-label="Interactive Thyroidectomy Anatomy Schematic — RLN, EBSLN, and Parathyroids"
      className="h-auto w-full select-none rounded-xl bg-slate-950/90"
    >
      <defs>
        <linearGradient id="thyroidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#be123c" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#881337" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="760" height="460" fill="#090d16" />

      {/* Orientation headers */}
      <text x="20" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        SUPERIOR (CRICOID / LARYNX) ↑
      </text>
      <text x="530" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        POSTEROLATERAL BED VIEW →
      </text>

      {/* 1. Trachea, Cricoid Cartilage & Midline Isthmus */}
      <g onClick={() => onSelect('trachea-cricoid')} className="cursor-pointer">
        {/* Cricoid cartilage */}
        <rect
          x="336"
          y="74"
          width="88"
          height="32"
          rx="10"
          fill="#1e293b"
          stroke={isSelected('trachea-cricoid') ? '#38bdf8' : '#64748b'}
          strokeWidth={isSelected('trachea-cricoid') ? 3 : 2}
        />
        {/* Tracheal rings */}
        <rect
          x="342"
          y="108"
          width="76"
          height="292"
          rx="12"
          fill="#0f172a"
          stroke={isSelected('trachea-cricoid') ? '#38bdf8' : '#475569'}
          strokeWidth={isSelected('trachea-cricoid') ? 3 : 2}
        />
        {[130, 162, 194, 226, 258, 290, 322, 354, 382].map((y) => (
          <line
            key={y}
            x1="348"
            y1={y}
            x2="412"
            y2={y}
            stroke="#334155"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
        {/* Thyroid Left Lobe (intact reference) + Isthmus */}
        <path
          d="M 336 226 C 304 226 276 210 274 172 C 272 134 294 114 316 124 C 334 134 342 174 342 214 L 418 214 L 418 260 L 342 260 C 338 294 318 322 296 312 C 274 302 272 264 294 242"
          fill="url(#thyroidGrad)"
          stroke="#fb7185"
          strokeWidth="1.5"
          opacity="0.55"
        />
        {/* Right Thyroid Lobe retracted medially/anteriorly to expose posterior bed */}
        <path
          d="M 418 142 C 446 124 476 142 478 192 C 480 248 474 312 442 322 C 424 328 418 296 418 260 Z"
          fill="url(#thyroidGrad)"
          stroke="#fb7185"
          strokeWidth="2"
        />
      </g>

      {/* 2. Ligament of Berry (dense suspensory condensation at posteromedial lobe) */}
      <g onClick={() => onSelect('berry-ligament')} className="cursor-pointer">
        <polygon
          points="414,132 454,142 446,184 414,178"
          fill={isSelected('berry-ligament') ? 'rgba(56, 189, 248, 0.35)' : 'rgba(129, 140, 248, 0.28)'}
          stroke={isSelected('berry-ligament') ? '#38bdf8' : '#818cf8'}
          strokeWidth={isSelected('berry-ligament') ? 3 : 2}
          strokeDasharray="5 3"
        />
      </g>

      {/* 3. Superior Thyroid Artery & Vein (entering superior pole) */}
      <g onClick={() => onSelect('superior-thyroid-vessels')} className="cursor-pointer">
        <path
          d="M 526 58 C 492 78 468 106 452 138"
          fill="none"
          stroke={isSelected('superior-thyroid-vessels') ? '#38bdf8' : '#ef4444'}
          strokeWidth={isSelected('superior-thyroid-vessels') ? 9 : 6.5}
          strokeLinecap="round"
        />
        <path
          d="M 538 66 C 504 86 478 114 462 144"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>

      {/* 4. External Branch of Superior Laryngeal Nerve (EBSLN) */}
      <g onClick={() => onSelect('ebsln')} className="cursor-pointer">
        <path
          d="M 484 48 C 454 68 432 84 416 96"
          fill="none"
          stroke={isSelected('ebsln') ? '#38bdf8' : '#facc15'}
          strokeWidth={isSelected('ebsln') ? 7 : 4.5}
          strokeLinecap="round"
          strokeDasharray="6 3"
        />
        <circle cx="416" cy="96" r="5" fill="#facc15" />
      </g>

      {/* 5. Inferior Thyroid Artery (ITA) coming medially behind carotid to intersect RLN */}
      <g onClick={() => onSelect('inferior-thyroid-artery')} className="cursor-pointer">
        <path
          d="M 564 338 C 538 308 518 282 468 268"
          fill="none"
          stroke={isSelected('inferior-thyroid-artery') ? '#38bdf8' : '#ef4444'}
          strokeWidth={isSelected('inferior-thyroid-artery') ? 9 : 6.5}
          strokeLinecap="round"
        />
        {/* Terminal capsular branches to parathyroids */}
        <path d="M 498 276 L 478 214" fill="none" stroke="#ef4444" strokeWidth="3" opacity="0.85" />
        <path d="M 496 278 L 486 312" fill="none" stroke="#ef4444" strokeWidth="3" opacity="0.85" />
      </g>

      {/* 6. Recurrent Laryngeal Nerve (RLN) ascending in TE groove, crossing ITA, entering at Berry's */}
      <g onClick={() => onSelect('rln')} className="cursor-pointer">
        <path
          d="M 434 402 C 436 340 442 290 442 246 C 442 204 436 176 426 146"
          fill="none"
          stroke={isSelected('rln') ? '#38bdf8' : '#fde047'}
          strokeWidth={isSelected('rln') ? 8.5 : 5.5}
          strokeLinecap="round"
        />
      </g>

      {/* 7. Superior Parathyroid Gland (posterior/dorsal to RLN, ~1 cm above ITA-RLN junction) */}
      <g onClick={() => onSelect('superior-parathyroid')} className="cursor-pointer">
        <ellipse
          cx="478"
          cy="208"
          rx="12"
          ry="9"
          fill="#f59e0b"
          stroke={isSelected('superior-parathyroid') ? '#38bdf8' : '#fef08a'}
          strokeWidth={isSelected('superior-parathyroid') ? 3.5 : 2}
        />
      </g>

      {/* 8. Inferior Parathyroid Gland (anterior/ventral to RLN near inferior pole) */}
      <g onClick={() => onSelect('inferior-parathyroid')} className="cursor-pointer">
        <ellipse
          cx="486"
          cy="318"
          rx="12"
          ry="9"
          fill="#d97706"
          stroke={isSelected('inferior-parathyroid') ? '#38bdf8' : '#fde68a'}
          strokeWidth={isSelected('inferior-parathyroid') ? 3.5 : 2}
        />
      </g>

      {/* ==================== NON-OVERLAPPING CALLOUT PILLS ==================== */}
      {/* LEFT COLUMN (x: 16..196) */}
      {/* 1. EBSLN */}
      <g onClick={() => onSelect('ebsln')} className="cursor-pointer">
        <line x1="416" y1="88" x2="196" y2="74" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="60"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('ebsln') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('ebsln') ? '#7dd3fc' : '#facc15'}
          strokeWidth="1.5"
        />
        <text x="106" y="77" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('ebsln', '1', 'EBSLN')}
        </text>
      </g>

      {/* 2. Berry's Ligament */}
      <g onClick={() => onSelect('berry-ligament')} className="cursor-pointer">
        <line x1="414" y1="158" x2="196" y2="158" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="144"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('berry-ligament') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('berry-ligament') ? '#7dd3fc' : '#818cf8'}
          strokeWidth="1.5"
        />
        <text x="106" y="161" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('berry-ligament', '2', "Berry's Ligament")}
        </text>
      </g>

      {/* 3. Trachea / Isthmus */}
      <g onClick={() => onSelect('trachea-cricoid')} className="cursor-pointer">
        <line x1="342" y1="242" x2="196" y2="242" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="228"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('trachea-cricoid') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('trachea-cricoid') ? '#7dd3fc' : '#38bdf8'}
          strokeWidth="1.5"
        />
        <text x="106" y="245" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('trachea-cricoid', '3', 'Trachea / Isthmus')}
        </text>
      </g>

      {/* 4. RLN */}
      <g onClick={() => onSelect('rln')} className="cursor-pointer">
        <line x1="434" y1="364" x2="196" y2="348" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="334"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('rln') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('rln') ? '#7dd3fc' : '#fde047'}
          strokeWidth="1.5"
        />
        <text x="106" y="351" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('rln', '4', 'RLN')}
        </text>
      </g>

      {/* RIGHT COLUMN (x: 564..744) */}
      {/* 5. Superior Thyroid Vessels */}
      <g onClick={() => onSelect('superior-thyroid-vessels')} className="cursor-pointer">
        <line x1="504" y1="84" x2="564" y2="84" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="70"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('superior-thyroid-vessels') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('superior-thyroid-vessels') ? '#7dd3fc' : '#ef4444'}
          strokeWidth="1.5"
        />
        <text x="654" y="87" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('superior-thyroid-vessels', '5', 'Sup. Thyroid V.')}
        </text>
      </g>

      {/* 6. Superior Parathyroid */}
      <g onClick={() => onSelect('superior-parathyroid')} className="cursor-pointer">
        <line x1="490" y1="206" x2="564" y2="196" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="182"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('superior-parathyroid') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('superior-parathyroid') ? '#7dd3fc' : '#f59e0b'}
          strokeWidth="1.5"
        />
        <text x="654" y="199" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('superior-parathyroid', '6', 'Sup. Parathyroid')}
        </text>
      </g>

      {/* 7. Inferior Thyroid Artery */}
      <g onClick={() => onSelect('inferior-thyroid-artery')} className="cursor-pointer">
        <line x1="534" y1="302" x2="564" y2="286" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="272"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('inferior-thyroid-artery') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('inferior-thyroid-artery') ? '#7dd3fc' : '#ef4444'}
          strokeWidth="1.5"
        />
        <text x="654" y="289" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('inferior-thyroid-artery', '7', 'Inf. Thyroid Art.')}
        </text>
      </g>

      {/* 8. Inferior Parathyroid */}
      <g onClick={() => onSelect('inferior-parathyroid')} className="cursor-pointer">
        <line x1="498" y1="322" x2="564" y2="366" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="352"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('inferior-parathyroid') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('inferior-parathyroid') ? '#7dd3fc' : '#d97706'}
          strokeWidth="1.5"
        />
        <text x="654" y="369" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('inferior-parathyroid', '8', 'Inf. Parathyroid')}
        </text>
      </g>
    </svg>
  );
}
