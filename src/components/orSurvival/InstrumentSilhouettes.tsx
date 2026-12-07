import type { SilhouetteId } from '../../data/orSurvival';

interface InstrumentSilhouetteProps {
  id: SilhouetteId;
}

/**
 * Minimal monochrome surgical tip silhouettes (strokeWidth=1.5)
 * with deep teal highlight on the distinguishing jaw/tip anatomy.
 */
export function InstrumentSilhouette({ id }: InstrumentSilhouetteProps) {
  const baseStroke = 'stroke-[#52525B] dark:stroke-[#A1A1AA]';
  const accentStroke = 'stroke-[#0F766E] dark:stroke-[#14B8A6]';
  const accentFill = 'fill-[#0F766E]/15 dark:fill-[#14B8A6]/20';

  return (
    <svg
      viewBox="0 0 120 44"
      className="h-10 w-[112px] shrink-0 overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      {/* Box lock / shaft baseline for clamp-type tips */}
      {id === 'mosquito' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 18 L48 20 L84 21.5" className={baseStroke} />
          <path d="M10 26 L48 24 L84 22.5" className={baseStroke} />
          <circle cx="48" cy="22" r="2.2" className={baseStroke} />
          {/* Full fine serrations along short delicate jaw */}
          {[54, 59, 64, 69, 74, 79].map((x) => (
            <line key={x} x1={x} y1="19.5" x2={x} y2="24.5" className={accentStroke} />
          ))}
        </g>
      )}

      {id === 'crile' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 16 L40 19 L104 20.5" className={baseStroke} />
          <path d="M8 28 L40 25 L104 23.5" className={baseStroke} />
          <circle cx="40" cy="22" r="2.5" className={baseStroke} />
          {/* Full transverse serrations across entire medium jaw */}
          {[47, 53, 59, 65, 71, 77, 83, 89, 95, 100].map((x) => (
            <line key={x} x1={x} y1="18.5" x2={x} y2="25.5" className={accentStroke} />
          ))}
        </g>
      )}

      {id === 'kelly' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 16 L40 19 L104 20.5" className={baseStroke} />
          <path d="M8 28 L40 25 L104 23.5" className={baseStroke} />
          <circle cx="40" cy="22" r="2.5" className={baseStroke} />
          {/* Smooth proximal half */}
          <line x1="45" y1="22" x2="70" y2="22" className={baseStroke} strokeDasharray="2 3" />
          {/* Half-serrated DISTAL jaw only */}
          {[74, 80, 86, 92, 98, 102].map((x) => (
            <line key={x} x1={x} y1="19" x2={x} y2="25" className={accentStroke} />
          ))}
        </g>
      )}

      {id === 'kocher' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 15 L42 18 L100 19.5" className={baseStroke} />
          <path d="M8 29 L42 26 L100 24.5" className={baseStroke} />
          <circle cx="42" cy="22" r="2.5" className={baseStroke} />
          {[50, 58, 66, 74, 82, 90].map((x) => (
            <line key={x} x1={x} y1="18.5" x2={x} y2="25.5" className={baseStroke} />
          ))}
          {/* Prominent 1x2 interlocking TEETH at distal tip */}
          <path
            d="M98 18 L106 14 L106 23 L100 21 M98 26 L108 30 L108 21 L101 23"
            className={accentStroke}
          />
        </g>
      )}

      {id === 'allis' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 16 L46 19 C68 19 82 12 96 14" className={baseStroke} />
          <path d="M8 28 L46 25 C68 25 82 32 96 30" className={baseStroke} />
          <circle cx="46" cy="22" r="2.5" className={baseStroke} />
          {/* Inward-curving fine teeth at tip */}
          <path
            d="M96 14 L104 18 L100 20 L104 22 M96 30 L104 26 L100 24 L104 22"
            className={accentStroke}
          />
        </g>
      )}

      {id === 'babcock' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 16 L44 19 L62 19" className={baseStroke} />
          <path d="M8 28 L44 25 L62 25" className={baseStroke} />
          <circle cx="44" cy="22" r="2.5" className={baseStroke} />
          {/* Smooth fenestrated atraumatic teardrop loop */}
          <path
            d="M62 19 C74 10 98 10 105 19 L105 25 C98 34 74 34 62 25"
            className={`${accentStroke} ${accentFill}`}
          />
          <ellipse cx="86" cy="22" rx="11" ry="5.5" className={accentStroke} />
        </g>
      )}

      {id === 'debakey' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 14 L106 20.5" className={baseStroke} />
          <path d="M10 30 L106 23.5" className={baseStroke} />
          {/* Fine longitudinal atraumatic ridges */}
          <line x1="68" y1="20.2" x2="105" y2="21.2" className={accentStroke} />
          <line x1="68" y1="23.8" x2="105" y2="22.8" className={accentStroke} />
        </g>
      )}

      {id === 'adson' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {/* Wide thumb handle tapering sharply to fine tip */}
          <path d="M10 12 L52 12 L94 20" className={baseStroke} />
          <path d="M10 32 L52 32 L94 24" className={baseStroke} />
          {/* Fine 1x2 skin teeth */}
          <path d="M94 20 L104 20 L104 23.5 M94 24 L106 24 L106 20.5" className={accentStroke} />
        </g>
      )}

      {id === 'russian' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 15 L84 19" className={baseStroke} />
          <path d="M10 29 L84 25" className={baseStroke} />
          {/* Broad circular cupped serrated tip */}
          <circle cx="96" cy="22" r="9" className={`${accentStroke} ${accentFill}`} />
          <path d="M91 18 L101 26 M101 18 L91 26 M96 15 L96 29" className={accentStroke} />
        </g>
      )}

      {id === 'bonney' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 12 L92 17" className={baseStroke} />
          <path d="M10 32 L92 27" className={baseStroke} />
          {/* Heavy coarse teeth + wide grip */}
          <path
            d="M84 16.5 L106 16.5 L106 23 L100 20 M84 27.5 L108 27.5 L108 21 L101 24"
            className={accentStroke}
          />
          <line x1="72" y1="16" x2="72" y2="28" className={baseStroke} />
          <line x1="78" y1="16.5" x2="78" y2="27.5" className={baseStroke} />
        </g>
      )}

      {id === 'metzenbaum' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {/* Long slender shank (left 70%) + short narrow delicate blades */}
          <path d="M8 18 L76 20" className={baseStroke} />
          <path d="M8 26 L76 24" className={baseStroke} />
          <circle cx="76" cy="22" r="2.2" className={baseStroke} />
          <path
            d="M78 20 C90 19 102 17 110 14 C104 20 92 22 78 22.5"
            className={`${accentStroke} ${accentFill}`}
          />
          <path
            d="M78 24 C90 24 102 22 108 19"
            className={accentStroke}
          />
        </g>
      )}

      {id === 'mayo' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {/* 1:1 stout shank + thick heavy blades */}
          <path d="M8 16 L54 19" className={baseStroke} />
          <path d="M8 28 L54 25" className={baseStroke} />
          <circle cx="54" cy="22" r="2.8" className={baseStroke} />
          <path
            d="M56 18 L108 16 L108 21.5 L56 22 Z"
            className={`${accentStroke} ${accentFill}`}
          />
          <path
            d="M56 26 L108 28 L108 22.5 L56 22 Z"
            className={`${accentStroke} ${accentFill}`}
          />
        </g>
      )}

      {id === 'army-navy' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {/* Double-ended right-angle flat retractor */}
          <path
            d="M18 32 L18 18 L100 18 L100 35"
            className={baseStroke}
          />
          <path d="M18 18 L18 32 M100 18 L100 35" className={accentStroke} strokeWidth={2.2} />
          <rect x="48" y="15.5" width="22" height="5" rx="2.5" className={baseStroke} />
        </g>
      )}

      {id === 'richardson' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {/* Grip handle + deep curved right-angle lipped blade */}
          <rect x="10" y="16" width="32" height="10" rx="4" className={baseStroke} />
          <path d="M42 21 L82 21" className={baseStroke} />
          <path
            d="M82 21 C94 21 96 24 96 34 C96 38 90 39 85 37"
            className={accentStroke}
            strokeWidth={2}
          />
        </g>
      )}

      {id === 'deaver' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {/* Wide question-mark ("?") smooth curved ribbon */}
          <path
            d="M16 28 C16 22 28 20 56 20 C84 20 100 10 104 22 C107 32 94 38 82 34"
            className={accentStroke}
            strokeWidth={2}
          />
          <path d="M16 28 L34 28" className={baseStroke} />
        </g>
      )}

      {id === 'malleable' && (
        <g strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {/* Smooth S-bent bendable ribbon */}
          <path
            d="M14 26 C36 26 42 14 66 14 C86 14 92 28 108 28"
            className={accentStroke}
            strokeWidth={2.2}
          />
          <circle cx="14" cy="26" r="2" className={baseStroke} />
          <circle cx="108" cy="28" r="2" className={baseStroke} />
        </g>
      )}
    </svg>
  );
}
