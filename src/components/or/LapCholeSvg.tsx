import type { SvgHotspot } from '../../types/clinical';

interface LapCholeSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

export function LapCholeSvg({ hotspots, selectedId, onSelect, quizMode }: LapCholeSvgProps) {
  const isSelected = (id: string) => selectedId === id;
  const labelFor = (id: string, fallback: string) => {
    const found = hotspots.find((h) => h.id === id);
    return found ? found.shortLabel : fallback;
  };

  const pillText = (id: string, num: string, fallback: string) =>
    quizMode ? `#${num}` : labelFor(id, fallback);

  return (
    <svg
      viewBox="0 0 760 450"
      role="img"
      aria-label="Interactive Laparoscopic Cholecystectomy Hepatocystic Triangle Schematic"
      className="h-auto w-full select-none rounded-xl bg-slate-950/90"
    >
      <defs>
        <linearGradient id="liverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7c2d12" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#451a03" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="gbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#15803d" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#14532d" stopOpacity="0.95" />
        </linearGradient>
        <pattern id="cvsHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#22d3ee" strokeWidth="1.5" strokeOpacity="0.35" />
        </pattern>
      </defs>

      {/* Subtle grid background */}
      <rect x="0" y="0" width="760" height="450" fill="#090d16" />

      {/* Orientation Markers */}
      <text x="20" y="26" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        SUPERIOR (CEPHALAD) ↑
      </text>
      <text x="585" y="26" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        PATIENT&apos;S LEFT →
      </text>

      {/* 1. Liver Edge (Superior border of Hepatocystic Triangle) */}
      <g
        onClick={() => onSelect('liver-edge')}
        className="cursor-pointer transition-opacity hover:opacity-95"
      >
        <path
          d="M 70 46 Q 230 34 420 48 Q 570 60 660 112 Q 615 154 510 148 Q 375 140 245 156 Q 130 168 70 132 Z"
          fill="url(#liverGrad)"
          stroke={isSelected('liver-edge') ? '#38bdf8' : '#b45309'}
          strokeWidth={isSelected('liver-edge') ? 3.5 : 2}
        />
      </g>

      {/* 2. Hepatocystic Triangle Highlight Region */}
      <g
        onClick={() => onSelect('hepatocystic-triangle')}
        className="cursor-pointer"
      >
        <polygon
          points="275,152 448,146 448,278"
          fill={isSelected('hepatocystic-triangle') ? 'rgba(56, 189, 248, 0.28)' : 'rgba(99, 102, 241, 0.16)'}
          stroke={isSelected('hepatocystic-triangle') ? '#38bdf8' : '#818cf8'}
          strokeWidth={isSelected('hepatocystic-triangle') ? 3 : 1.75}
          strokeDasharray="6 4"
        />
      </g>

      {/* 3. Critical View of Safety (CVS) Cleared Window */}
      <g
        onClick={() => onSelect('cvs-window')}
        className="cursor-pointer"
      >
        <polygon
          points="250,164 368,160 356,225 270,224"
          fill="url(#cvsHatch)"
          stroke={isSelected('cvs-window') ? '#22d3ee' : '#06b6d4'}
          strokeWidth={isSelected('cvs-window') ? 3 : 1.5}
        />
      </g>

      {/* 4. Gallbladder Body + Infundibulum (Hartmann's Pouch) */}
      <g
        onClick={() => onSelect('infundibulum')}
        className="cursor-pointer"
      >
        {/* Gallbladder fundus/body retracted superolaterally */}
        <path
          d="M 108 210 C 86 176 112 138 158 148 C 194 156 226 184 246 218 C 258 240 248 272 222 282 C 190 294 134 252 108 210 Z"
          fill="url(#gbGrad)"
          stroke={isSelected('infundibulum') ? '#38bdf8' : '#4ade80'}
          strokeWidth={isSelected('infundibulum') ? 3.5 : 2}
        />
        {/* Inferolateral traction arrow */}
        <path
          d="M 164 268 L 122 308"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeDasharray="4 3"
        />
        <polygon points="116,314 128,310 120,300" fill="#38bdf8" />
        <text x="48" y="330" fill="#38bdf8" fontSize="11" fontWeight="600">
          {quizMode ? 'Traction vector' : 'Inferolateral traction'}
        </text>
      </g>

      {/* 5. Hepatic Ducts + Common Hepatic Duct (CHD) */}
      <g
        onClick={() => onSelect('common-hepatic-duct')}
        className="cursor-pointer"
      >
        {/* Right & Left hepatic branches */}
        <path
          d="M 412 110 L 450 156 M 492 112 L 450 156"
          fill="none"
          stroke={isSelected('common-hepatic-duct') ? '#38bdf8' : '#eab308'}
          strokeWidth={isSelected('common-hepatic-duct') ? 13 : 10}
          strokeLinecap="round"
        />
        {/* CHD trunk */}
        <path
          d="M 450 156 L 450 278"
          fill="none"
          stroke={isSelected('common-hepatic-duct') ? '#38bdf8' : '#eab308'}
          strokeWidth={isSelected('common-hepatic-duct') ? 16 : 13}
          strokeLinecap="round"
        />
      </g>

      {/* 6. Cystic Duct */}
      <g
        onClick={() => onSelect('cystic-duct')}
        className="cursor-pointer"
      >
        <path
          d="M 244 254 C 296 258 345 276 444 278"
          fill="none"
          stroke={isSelected('cystic-duct') ? '#38bdf8' : '#84cc16'}
          strokeWidth={isSelected('cystic-duct') ? 13 : 10}
          strokeLinecap="round"
        />
      </g>

      {/* 7. Common Bile Duct (CBD) */}
      <g
        onClick={() => onSelect('common-bile-duct')}
        className="cursor-pointer"
      >
        <path
          d="M 450 278 L 450 404"
          fill="none"
          stroke={isSelected('common-bile-duct') ? '#38bdf8' : '#f59e0b'}
          strokeWidth={isSelected('common-bile-duct') ? 18 : 15}
          strokeLinecap="round"
        />
        {/* Duodenum silhouette at bottom */}
        <path
          d="M 424 396 Q 450 426 488 416"
          fill="none"
          stroke="#64748b"
          strokeWidth="3"
          strokeDasharray="4 4"
        />
      </g>

      {/* 8. Right Hepatic Artery & Cystic Artery */}
      <g
        onClick={() => onSelect('cystic-artery')}
        className="cursor-pointer"
      >
        {/* Proper / Right hepatic artery ascending behind CHD */}
        <path
          d="M 498 394 C 496 310 492 246 472 204 C 464 188 446 184 426 188"
          fill="none"
          stroke="#ef4444"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.75"
        />
        {/* Cystic artery crossing hepatocystic triangle to gallbladder */}
        <path
          d="M 430 188 C 378 192 316 196 246 218"
          fill="none"
          stroke={isSelected('cystic-artery') ? '#38bdf8' : '#f43f5e'}
          strokeWidth={isSelected('cystic-artery') ? 9 : 6.5}
          strokeLinecap="round"
        />
      </g>

      {/* ==================== NON-OVERLAPPING CALLOUT PILLS ==================== */}
      {/* Pill 1: Liver Edge (top left) */}
      <g onClick={() => onSelect('liver-edge')} className="cursor-pointer">
        <line x1="215" y1="84" x2="215" y2="56" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="130"
          y="36"
          width="170"
          height="26"
          rx="13"
          fill={isSelected('liver-edge') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('liver-edge') ? '#7dd3fc' : '#475569'}
          strokeWidth="1.5"
        />
        <text x="215" y="53" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('liver-edge', '1', 'Liver Edge')}
        </text>
      </g>

      {/* Pill 2: CHD (top right) */}
      <g onClick={() => onSelect('common-hepatic-duct')} className="cursor-pointer">
        <line x1="458" y1="196" x2="548" y2="178" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="548"
          y="164"
          width="174"
          height="26"
          rx="13"
          fill={isSelected('common-hepatic-duct') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('common-hepatic-duct') ? '#7dd3fc' : '#eab308'}
          strokeWidth="1.5"
        />
        <text x="635" y="181" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('common-hepatic-duct', '2', 'CHD')}
        </text>
      </g>

      {/* Pill 3: Cystic Artery (upper right-mid) */}
      <g onClick={() => onSelect('cystic-artery')} className="cursor-pointer">
        <line x1="398" y1="192" x2="548" y2="232" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="548"
          y="218"
          width="174"
          height="26"
          rx="13"
          fill={isSelected('cystic-artery') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('cystic-artery') ? '#7dd3fc' : '#f43f5e'}
          strokeWidth="1.5"
        />
        <text x="635" y="235" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('cystic-artery', '3', 'Cystic Artery')}
        </text>
      </g>

      {/* Pill 4: Hepatocystic Triangle (mid right) */}
      <g onClick={() => onSelect('hepatocystic-triangle')} className="cursor-pointer">
        <line x1="418" y1="242" x2="548" y2="288" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="548"
          y="274"
          width="174"
          height="26"
          rx="13"
          fill={isSelected('hepatocystic-triangle') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('hepatocystic-triangle') ? '#7dd3fc' : '#818cf8'}
          strokeWidth="1.5"
        />
        <text x="635" y="291" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('hepatocystic-triangle', '4', 'Hepatocystic Δ')}
        </text>
      </g>

      {/* Pill 5: CBD (lower right) */}
      <g onClick={() => onSelect('common-bile-duct')} className="cursor-pointer">
        <line x1="460" y1="354" x2="548" y2="354" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="548"
          y="340"
          width="174"
          height="26"
          rx="13"
          fill={isSelected('common-bile-duct') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('common-bile-duct') ? '#7dd3fc' : '#f59e0b'}
          strokeWidth="1.5"
        />
        <text x="635" y="357" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('common-bile-duct', '5', 'CBD')}
        </text>
      </g>

      {/* Pill 6: CVS Window (bottom center-left) */}
      <g onClick={() => onSelect('cvs-window')} className="cursor-pointer">
        <line x1="305" y1="224" x2="290" y2="348" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="198"
          y="348"
          width="180"
          height="26"
          rx="13"
          fill={isSelected('cvs-window') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('cvs-window') ? '#7dd3fc' : '#22d3ee'}
          strokeWidth="1.5"
        />
        <text x="288" y="365" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('cvs-window', '6', 'CVS Window')}
        </text>
      </g>

      {/* Pill 7: Cystic Duct (bottom center-right) */}
      <g onClick={() => onSelect('cystic-duct')} className="cursor-pointer">
        <line x1="364" y1="276" x2="364" y2="404" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="274"
          y="404"
          width="160"
          height="26"
          rx="13"
          fill={isSelected('cystic-duct') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('cystic-duct') ? '#7dd3fc' : '#84cc16'}
          strokeWidth="1.5"
        />
        <text x="354" y="421" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('cystic-duct', '7', 'Cystic Duct')}
        </text>
      </g>

      {/* Pill 8: Infundibulum (left margin) */}
      <g onClick={() => onSelect('infundibulum')} className="cursor-pointer">
        <line x1="150" y1="252" x2="112" y2="386" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="24"
          y="386"
          width="174"
          height="26"
          rx="13"
          fill={isSelected('infundibulum') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('infundibulum') ? '#7dd3fc' : '#4ade80'}
          strokeWidth="1.5"
        />
        <text x="111" y="403" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
          {pillText('infundibulum', '8', 'Infundibulum')}
        </text>
      </g>
    </svg>
  );
}
