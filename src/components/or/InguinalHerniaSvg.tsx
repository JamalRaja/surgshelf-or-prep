import type { SvgHotspot } from '../../types/clinical';

interface InguinalHerniaSvgProps {
  hotspots: SvgHotspot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  quizMode: boolean;
}

export function InguinalHerniaSvg({
  hotspots,
  selectedId,
  onSelect,
  quizMode,
}: InguinalHerniaSvgProps) {
  const isSelected = (id: string) => selectedId === id;
  const labelFor = (id: string, fallback: string) => {
    const found = hotspots.find((h) => h.id === id);
    return found ? found.shortLabel : fallback;
  };
  const pillText = (id: string, num: string, fallback: string) =>
    quizMode ? `#${num}` : labelFor(id, fallback);

  return (
    <svg
      viewBox="0 0 760 470"
      role="img"
      aria-label="Interactive Inguinal Hernia Repair Myopectineal Orifice Schematic"
      className="h-auto w-full select-none rounded-xl bg-slate-950/90"
    >
      <rect x="0" y="0" width="760" height="470" fill="#090d16" />

      {/* Orientation headers */}
      <text x="20" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        ← MEDIAL (MIDLINE / PUBIS)
      </text>
      <text x="560" y="24" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.2">
        LATERAL (ASIS) →
      </text>

      {/* 1. Rectus Abdominis (Medial column) */}
      <g onClick={() => onSelect('rectus-abdominis')} className="cursor-pointer">
        <path
          d="M 155 58 L 222 58 L 222 252 L 155 252 Z"
          fill="rgba(180, 83, 9, 0.32)"
          stroke={isSelected('rectus-abdominis') ? '#38bdf8' : '#d97706'}
          strokeWidth={isSelected('rectus-abdominis') ? 3 : 2}
        />
      </g>

      {/* 2. Hesselbach's Triangle (Direct Hernia Zone) */}
      <g onClick={() => onSelect('hesselbach-triangle')} className="cursor-pointer">
        <polygon
          points="224,116 334,218 224,252"
          fill={isSelected('hesselbach-triangle') ? 'rgba(56, 189, 248, 0.30)' : 'rgba(99, 102, 241, 0.22)'}
          stroke={isSelected('hesselbach-triangle') ? '#38bdf8' : '#818cf8'}
          strokeWidth={isSelected('hesselbach-triangle') ? 3 : 2}
          strokeDasharray="6 4"
        />
      </g>

      {/* 3. Inferior Epigastric Vessels */}
      <g onClick={() => onSelect('inferior-epigastric')} className="cursor-pointer">
        <path
          d="M 358 232 L 246 84"
          fill="none"
          stroke={isSelected('inferior-epigastric') ? '#38bdf8' : '#ef4444'}
          strokeWidth={isSelected('inferior-epigastric') ? 9 : 6.5}
          strokeLinecap="round"
        />
        <path
          d="M 366 226 L 254 78"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>

      {/* 4. Inguinal Ligament / Iliopubic Tract (diagonal band) */}
      <g onClick={() => onSelect('inguinal-ligament')} className="cursor-pointer">
        <path
          d="M 176 266 L 566 198"
          fill="none"
          stroke={isSelected('inguinal-ligament') ? '#38bdf8' : '#e2e8f0'}
          strokeWidth={isSelected('inguinal-ligament') ? 11 : 8}
          strokeLinecap="round"
        />
      </g>

      {/* 5. Internal (Deep) Inguinal Ring (Lateral to Inferior Epigastric, above ligament) */}
      <g onClick={() => onSelect('internal-ring')} className="cursor-pointer">
        <ellipse
          cx="432"
          cy="176"
          rx="32"
          ry="22"
          fill={isSelected('internal-ring') ? 'rgba(56, 189, 248, 0.30)' : 'rgba(16, 185, 129, 0.22)'}
          stroke={isSelected('internal-ring') ? '#38bdf8' : '#34d399'}
          strokeWidth={isSelected('internal-ring') ? 3 : 2.2}
        />
      </g>

      {/* 6. Femoral Canal (Below inguinal ligament, medial to iliac/femoral vessels) */}
      <g onClick={() => onSelect('femoral-canal')} className="cursor-pointer">
        <ellipse
          cx="268"
          cy="296"
          rx="34"
          ry="20"
          fill={isSelected('femoral-canal') ? 'rgba(56, 189, 248, 0.30)' : 'rgba(245, 158, 11, 0.22)'}
          stroke={isSelected('femoral-canal') ? '#38bdf8' : '#fbbf24'}
          strokeWidth={isSelected('femoral-canal') ? 3 : 2}
        />
      </g>

      {/* 7. Triangle of Doom (Vas deferens medially, Gonadal vessels laterally — over External Iliac Vessels) */}
      <g onClick={() => onSelect('triangle-of-doom')} className="cursor-pointer">
        {/* External iliac vessels inside Triangle of Doom */}
        <path
          d="M 412 222 L 382 374"
          stroke="#ef4444"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M 396 226 L 366 376"
          stroke="#3b82f6"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.65"
        />
        <polygon
          points="432,198 342,368 456,368"
          fill={isSelected('triangle-of-doom') ? 'rgba(244, 63, 94, 0.36)' : 'rgba(244, 63, 94, 0.20)'}
          stroke={isSelected('triangle-of-doom') ? '#38bdf8' : '#f43f5e'}
          strokeWidth={isSelected('triangle-of-doom') ? 3 : 2}
        />
        {/* Vas deferens (medial border) */}
        <path d="M 432 198 L 342 368" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="5 3" />
        {/* Gonadal vessels (shared border with Triangle of Pain) */}
        <path d="M 432 198 L 456 368" stroke="#c084fc" strokeWidth="2.5" />
      </g>

      {/* 8. Triangle of Pain (Lateral to gonadal vessels, inferior to iliopubic tract) */}
      <g onClick={() => onSelect('triangle-of-pain')} className="cursor-pointer">
        <polygon
          points="436,204 562,216 552,362 460,364"
          fill={isSelected('triangle-of-pain') ? 'rgba(250, 204, 21, 0.32)' : 'rgba(250, 204, 21, 0.16)'}
          stroke={isSelected('triangle-of-pain') ? '#38bdf8' : '#facc15'}
          strokeWidth={isSelected('triangle-of-pain') ? 3 : 2}
        />
        {/* Lateral femoral cutaneous & genitofemoral nerve fibers */}
        <path d="M 468 232 L 542 290" stroke="#fde047" strokeWidth="2.2" strokeDasharray="3 3" />
        <path d="M 462 252 L 534 342" stroke="#fde047" strokeWidth="2.2" strokeDasharray="3 3" />
      </g>

      {/* ==================== NON-OVERLAPPING CALLOUT PILLS ==================== */}
      {/* Left column (x: 16..182) */}
      {/* 1. Rectus Abdominis */}
      <g onClick={() => onSelect('rectus-abdominis')} className="cursor-pointer">
        <line x1="155" y1="88" x2="128" y2="88" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="74"
          width="118"
          height="26"
          rx="13"
          fill={isSelected('rectus-abdominis') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('rectus-abdominis') ? '#7dd3fc' : '#d97706'}
          strokeWidth="1.5"
        />
        <text x="75" y="91" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('rectus-abdominis', '1', 'Rectus Border')}
        </text>
      </g>

      {/* 2. Hesselbach's Triangle */}
      <g onClick={() => onSelect('hesselbach-triangle')} className="cursor-pointer">
        <line x1="252" y1="184" x2="144" y2="184" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="170"
          width="130"
          height="26"
          rx="13"
          fill={isSelected('hesselbach-triangle') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('hesselbach-triangle') ? '#7dd3fc' : '#818cf8'}
          strokeWidth="1.5"
        />
        <text x="81" y="187" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('hesselbach-triangle', '2', "Hesselbach's Δ")}
        </text>
      </g>

      {/* 3. Inguinal Ligament */}
      <g onClick={() => onSelect('inguinal-ligament')} className="cursor-pointer">
        <line x1="186" y1="264" x2="144" y2="264" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="250"
          width="130"
          height="26"
          rx="13"
          fill={isSelected('inguinal-ligament') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('inguinal-ligament') ? '#7dd3fc' : '#cbd5e1'}
          strokeWidth="1.5"
        />
        <text x="81" y="267" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('inguinal-ligament', '3', 'Inguinal Lig.')}
        </text>
      </g>

      {/* 4. Femoral Canal */}
      <g onClick={() => onSelect('femoral-canal')} className="cursor-pointer">
        <line x1="234" y1="298" x2="144" y2="338" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="16"
          y="326"
          width="130"
          height="26"
          rx="13"
          fill={isSelected('femoral-canal') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('femoral-canal') ? '#7dd3fc' : '#fbbf24'}
          strokeWidth="1.5"
        />
        <text x="81" y="343" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('femoral-canal', '4', 'Femoral Canal')}
        </text>
      </g>

      {/* Top center: 5. Inferior Epigastric */}
      <g onClick={() => onSelect('inferior-epigastric')} className="cursor-pointer">
        <line x1="286" y1="120" x2="316" y2="66" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="248"
          y="40"
          width="152"
          height="26"
          rx="13"
          fill={isSelected('inferior-epigastric') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('inferior-epigastric') ? '#7dd3fc' : '#ef4444'}
          strokeWidth="1.5"
        />
        <text x="324" y="57" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('inferior-epigastric', '5', 'Inf. Epigastric')}
        </text>
      </g>

      {/* Right column (x: 586..742) */}
      {/* 6. Internal Inguinal Ring */}
      <g onClick={() => onSelect('internal-ring')} className="cursor-pointer">
        <line x1="464" y1="168" x2="586" y2="124" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="586"
          y="110"
          width="156"
          height="26"
          rx="13"
          fill={isSelected('internal-ring') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('internal-ring') ? '#7dd3fc' : '#34d399'}
          strokeWidth="1.5"
        />
        <text x="664" y="127" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('internal-ring', '6', 'Internal Ring')}
        </text>
      </g>

      {/* 7. Triangle of Pain */}
      <g onClick={() => onSelect('triangle-of-pain')} className="cursor-pointer">
        <line x1="540" y1="284" x2="586" y2="284" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="586"
          y="270"
          width="156"
          height="26"
          rx="13"
          fill={isSelected('triangle-of-pain') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('triangle-of-pain') ? '#7dd3fc' : '#facc15'}
          strokeWidth="1.5"
        />
        <text x="664" y="287" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('triangle-of-pain', '7', 'Triangle of Pain')}
        </text>
      </g>

      {/* Bottom center: 8. Triangle of Doom */}
      <g onClick={() => onSelect('triangle-of-doom')} className="cursor-pointer">
        <line x1="402" y1="368" x2="402" y2="412" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x="320"
          y="412"
          width="164"
          height="26"
          rx="13"
          fill={isSelected('triangle-of-doom') ? '#0284c7' : '#0f172a'}
          stroke={isSelected('triangle-of-doom') ? '#7dd3fc' : '#f43f5e'}
          strokeWidth="1.5"
        />
        <text x="402" y="429" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {pillText('triangle-of-doom', '8', 'Triangle of Doom')}
        </text>
      </g>
    </svg>
  );
}
