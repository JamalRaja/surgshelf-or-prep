import type { SvgHotspot } from '../../types/clinical';

interface AvFistulaSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

export function AvFistulaSvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: AvFistulaSvgProps) {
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
      aria-label="Interactive Upper-Extremity AV Fistula Creation Anatomy Schematic"
      className="h-auto w-full select-none rounded-xl bg-slate-950/90"
    >
      <rect x="0" y="0" width="760" height="460" fill="#090d16" />

      {/* Orientation headers */}
      <text x="20" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        PROXIMAL (AXILLA / UPPER ARM) ↑
      </text>
      <text x="530" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        DISTAL (WRIST / HAND) ↓
      </text>

      {/* Subtle arm silhouette (anatomical right/left volar view: lateral on left, medial on right) */}
      <path
        d="M 278 46 L 478 46 L 464 218 L 444 416 L 314 416 L 296 218 Z"
        fill="rgba(30, 41, 59, 0.35)"
        stroke="#334155"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      {/* Antecubital crease reference line */}
      <line x1="296" y1="218" x2="464" y2="218" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />
      <text x="380" y="211" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="600">
        ANTECUBITAL FOSSA
      </text>

      {/* 1. Brachial Artery (upper arm medial-central → bifurcates at antecubital fossa) */}
      <g onClick={() => onSelect('brachial-artery')} className="cursor-pointer">
        <path
          d="M 388 56 L 384 222"
          fill="none"
          stroke={isSelected('brachial-artery') ? '#38bdf8' : '#ef4444'}
          strokeWidth={isSelected('brachial-artery') ? 14 : 11}
          strokeLinecap="round"
        />
      </g>

      {/* Ulnar Artery (medial forearm reference) */}
      <path
        d="M 384 222 C 406 260 416 324 416 402"
        fill="none"
        stroke="#ef4444"
        strokeWidth="6.5"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* 2. Radial Artery (lateral forearm → wrist Brescia-Cimino inflow) */}
      <g onClick={() => onSelect('radial-artery')} className="cursor-pointer">
        <path
          d="M 384 222 C 362 258 352 320 352 404"
          fill="none"
          stroke={isSelected('radial-artery') ? '#38bdf8' : '#f43f5e'}
          strokeWidth={isSelected('radial-artery') ? 11 : 8.5}
          strokeLinecap="round"
        />
      </g>

      {/* 3. Upper-Arm Cephalic Vein (lateral upper arm — Brachiocephalic site) */}
      <g onClick={() => onSelect('cephalic-vein-arm')} className="cursor-pointer">
        <path
          d="M 308 56 C 310 116 318 172 326 220"
          fill="none"
          stroke={isSelected('cephalic-vein-arm') ? '#38bdf8' : '#3b82f6'}
          strokeWidth={isSelected('cephalic-vein-arm') ? 12 : 9.5}
          strokeLinecap="round"
        />
        {/* Median cubital bridge toward brachial artery */}
        <path
          d="M 326 220 C 348 212 368 206 382 204"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="5"
          strokeDasharray="4 3"
          opacity="0.8"
        />
      </g>

      {/* 4. Distal Cephalic Vein (lateral forearm curving to radial artery at wrist) */}
      <g onClick={() => onSelect('cephalic-vein-wrist')} className="cursor-pointer">
        <path
          d="M 326 220 C 322 276 320 326 328 358 C 332 372 340 378 350 378"
          fill="none"
          stroke={isSelected('cephalic-vein-wrist') ? '#38bdf8' : '#60a5fa'}
          strokeWidth={isSelected('cephalic-vein-wrist') ? 11 : 8.5}
          strokeLinecap="round"
        />
      </g>

      {/* 5. Basilic Vein (medial deep upper arm — Brachiobasilic transposition) */}
      <g onClick={() => onSelect('basilic-vein')} className="cursor-pointer">
        <path
          d="M 454 56 C 452 118 446 172 440 220"
          fill="none"
          stroke={isSelected('basilic-vein') ? '#38bdf8' : '#2563eb'}
          strokeWidth={isSelected('basilic-vein') ? 12 : 9.5}
          strokeLinecap="round"
        />
      </g>

      {/* 6. Median Nerve (immediately medial to brachial artery in antecubital fossa) */}
      <g onClick={() => onSelect('median-nerve')} className="cursor-pointer">
        <path
          d="M 412 58 L 408 230 C 402 276 392 332 388 402"
          fill="none"
          stroke={isSelected('median-nerve') ? '#38bdf8' : '#facc15'}
          strokeWidth={isSelected('median-nerve') ? 7.5 : 5}
          strokeLinecap="round"
        />
      </g>

      {/* 7. Superficial Branch of Radial Nerve (wrist, alongside distal cephalic vein) */}
      <g onClick={() => onSelect('sbrn')} className="cursor-pointer">
        <path
          d="M 338 286 C 326 318 314 352 308 398"
          fill="none"
          stroke={isSelected('sbrn') ? '#38bdf8' : '#fde047'}
          strokeWidth={isSelected('sbrn') ? 7 : 4.5}
          strokeLinecap="round"
          strokeDasharray="5 3"
        />
      </g>

      {/* 8. End-to-Side AV Anastomosis (Wrist Radiocephalic Thrill & Bruit Zone) */}
      <g onClick={() => onSelect('anastomosis-thrill')} className="cursor-pointer">
        <circle
          cx="350"
          cy="378"
          r="18"
          fill={isSelected('anastomosis-thrill') ? 'rgba(56, 189, 248, 0.35)' : 'rgba(168, 85, 247, 0.28)'}
          stroke={isSelected('anastomosis-thrill') ? '#38bdf8' : '#c084fc'}
          strokeWidth={isSelected('anastomosis-thrill') ? 3.5 : 2.5}
        />
        <circle cx="350" cy="378" r="5" fill="#e9d5ff" />
      </g>

      {/* ==================== NON-OVERLAPPING CALLOUT PILLS ==================== */}
      {/* LEFT COLUMN (x: 16..196) */}
      {/* 1. Upper Cephalic Vein */}
      <g onClick={() => onSelect('cephalic-vein-arm')} className="cursor-pointer">
        <line x1="308" y1="110" x2="196" y2="86" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="72"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('cephalic-vein-arm') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('cephalic-vein-arm') ? '#7dd3fc' : '#3b82f6'}
          strokeWidth="1.5"
        />
        <text x="106" y="89" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('cephalic-vein-arm', '1', 'Upper Cephalic V.')}
        </text>
      </g>

      {/* 2. Distal Cephalic Vein */}
      <g onClick={() => onSelect('cephalic-vein-wrist')} className="cursor-pointer">
        <line x1="322" y1="274" x2="196" y2="196" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="182"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('cephalic-vein-wrist') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('cephalic-vein-wrist') ? '#7dd3fc' : '#60a5fa'}
          strokeWidth="1.5"
        />
        <text x="106" y="199" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('cephalic-vein-wrist', '2', 'Distal Cephalic V.')}
        </text>
      </g>

      {/* 3. Superficial Radial Nerve */}
      <g onClick={() => onSelect('sbrn')} className="cursor-pointer">
        <line x1="316" y1="346" x2="196" y2="296" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="282"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('sbrn') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('sbrn') ? '#7dd3fc' : '#fde047'}
          strokeWidth="1.5"
        />
        <text x="106" y="299" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('sbrn', '3', 'Sup. Radial N.')}
        </text>
      </g>

      {/* 4. End-to-Side AV Anastomosis */}
      <g onClick={() => onSelect('anastomosis-thrill')} className="cursor-pointer">
        <line x1="332" y1="380" x2="196" y2="386" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="372"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('anastomosis-thrill') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('anastomosis-thrill') ? '#7dd3fc' : '#c084fc'}
          strokeWidth="1.5"
        />
        <text x="106" y="389" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('anastomosis-thrill', '4', 'AV Anastomosis')}
        </text>
      </g>

      {/* RIGHT COLUMN (x: 564..744) */}
      {/* 5. Basilic Vein */}
      <g onClick={() => onSelect('basilic-vein')} className="cursor-pointer">
        <line x1="452" y1="106" x2="564" y2="86" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="72"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('basilic-vein') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('basilic-vein') ? '#7dd3fc' : '#2563eb'}
          strokeWidth="1.5"
        />
        <text x="654" y="89" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('basilic-vein', '5', 'Basilic Vein')}
        </text>
      </g>

      {/* 6. Brachial Artery */}
      <g onClick={() => onSelect('brachial-artery')} className="cursor-pointer">
        <line x1="392" y1="158" x2="564" y2="178" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="164"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('brachial-artery') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('brachial-artery') ? '#7dd3fc' : '#ef4444'}
          strokeWidth="1.5"
        />
        <text x="654" y="181" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('brachial-artery', '6', 'Brachial Artery')}
        </text>
      </g>

      {/* 7. Median Nerve */}
      <g onClick={() => onSelect('median-nerve')} className="cursor-pointer">
        <line x1="406" y1="264" x2="564" y2="274" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="260"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('median-nerve') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('median-nerve') ? '#7dd3fc' : '#facc15'}
          strokeWidth="1.5"
        />
        <text x="654" y="277" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('median-nerve', '7', 'Median Nerve')}
        </text>
      </g>

      {/* 8. Radial Artery */}
      <g onClick={() => onSelect('radial-artery')} className="cursor-pointer">
        <line x1="358" y1="330" x2="564" y2="366" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="564"
          y="352"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('radial-artery') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('radial-artery') ? '#7dd3fc' : '#f43f5e'}
          strokeWidth="1.5"
        />
        <text x="654" y="369" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('radial-artery', '8', 'Radial Artery')}
        </text>
      </g>
    </svg>
  );
}
