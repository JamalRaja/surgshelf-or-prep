/**
 * Shared 2.5D Surgical-Atlas Lighting, Cylindrical Vessel Gradients,
 * Parenchymal Organ Shading, Cast Shadows & Danger-Zone Patterns.
 *
 * Virtual overhead surgical spotlight positioned top-left at 315 deg.
 * Kept intentionally lean (no feTurbulence) for 60fps mobile Safari pinch-zoom.
 */
export function AnatomyDefs() {
  return (
    <defs>
      {/* ==================== FILTERS ==================== */}
      {/* Directional cast shadow applied ONLY to anterior structures over posterior planes */}
      <filter id="plane-shadow" x="-20%" y="-20%" width="150%" height="150%">
        <feDropShadow
          dx="2"
          dy="4"
          stdDeviation="3"
          floodColor="#09090B"
          floodOpacity="0.28"
        />
      </filter>

      {/* Subtle tighter shadow for thin anterior nerves/vessels crossing deep planes */}
      <filter id="vessel-shadow" x="-25%" y="-25%" width="160%" height="160%">
        <feDropShadow
          dx="1.5"
          dy="2.5"
          stdDeviation="1.8"
          floodColor="#09090B"
          floodOpacity="0.26"
        />
      </filter>

      {/* Soft serosal/peritoneal specular sheen blur (1.5px) */}
      <filter id="serosa-sheen" x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation="1.5" />
      </filter>

      {/* ==================== 4-STOP CYLINDRICAL VESSEL & DUCT GRADIENTS ==================== */}
      {/* ARTERY — Oxygenated Crimson (Vertical flow: light left -> shadow right -> reflected rim) */}
      <linearGradient id="artery-cyl-v" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#F29491" />
        <stop offset="28%" stopColor="#C83E3B" />
        <stop offset="76%" stopColor="#7A1D1B" />
        <stop offset="100%" stopColor="#B84B48" />
      </linearGradient>

      {/* ARTERY — Horizontal / Oblique flow (light top -> shadow bottom -> rim) */}
      <linearGradient id="artery-cyl-h" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#F29491" />
        <stop offset="28%" stopColor="#C83E3B" />
        <stop offset="76%" stopColor="#7A1D1B" />
        <stop offset="100%" stopColor="#B84B48" />
      </linearGradient>

      {/* VEIN — Deep Venous Slate-Blue (Vertical flow) */}
      <linearGradient id="vein-cyl-v" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#8DB8E0" />
        <stop offset="30%" stopColor="#3B6FA0" />
        <stop offset="78%" stopColor="#1D3D5E" />
        <stop offset="100%" stopColor="#4F7DA8" />
      </linearGradient>

      {/* VEIN — Horizontal / Oblique flow */}
      <linearGradient id="vein-cyl-h" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#8DB8E0" />
        <stop offset="30%" stopColor="#3B6FA0" />
        <stop offset="78%" stopColor="#1D3D5E" />
        <stop offset="100%" stopColor="#4F7DA8" />
      </linearGradient>

      {/* BILE DUCT — Rich Ochre / Olive (Vertical flow) */}
      <linearGradient id="duct-cyl-v" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#E4D692" />
        <stop offset="30%" stopColor="#A6933A" />
        <stop offset="78%" stopColor="#5C4F19" />
        <stop offset="100%" stopColor="#9A893A" />
      </linearGradient>

      {/* BILE DUCT — Horizontal / Oblique flow */}
      <linearGradient id="duct-cyl-h" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#E4D692" />
        <stop offset="30%" stopColor="#A6933A" />
        <stop offset="78%" stopColor="#5C4F19" />
        <stop offset="100%" stopColor="#9A893A" />
      </linearGradient>

      {/* NERVE — Pale Warm Gold (Vertical flow) */}
      <linearGradient id="nerve-cyl-v" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="32%" stopColor="#D9A826" />
        <stop offset="78%" stopColor="#8A660A" />
        <stop offset="100%" stopColor="#CCA02B" />
      </linearGradient>

      {/* NERVE — Horizontal / Oblique flow */}
      <linearGradient id="nerve-cyl-h" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="32%" stopColor="#D9A826" />
        <stop offset="78%" stopColor="#8A660A" />
        <stop offset="100%" stopColor="#CCA02B" />
      </linearGradient>

      {/* VAS DEFERENS / APONEUROSIS / LIGAMENT — Ivory-Tan Pearl */}
      <linearGradient id="fascia-cyl-h" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#F4F1EA" />
        <stop offset="35%" stopColor="#D6CFC2" />
        <stop offset="80%" stopColor="#8F887A" />
        <stop offset="100%" stopColor="#C4BDB0" />
      </linearGradient>

      <linearGradient id="fascia-cyl-v" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#F4F1EA" />
        <stop offset="35%" stopColor="#D6CFC2" />
        <stop offset="80%" stopColor="#8F887A" />
        <stop offset="100%" stopColor="#C4BDB0" />
      </linearGradient>

      {/* TRACHEA — Cartilaginous Pearl-Slate Cylinder */}
      <linearGradient id="trachea-cyl-v" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#E4E4E7" />
        <stop offset="28%" stopColor="#C7C7CE" />
        <stop offset="76%" stopColor="#71717A" />
        <stop offset="100%" stopColor="#A1A1AA" />
      </linearGradient>

      {/* ==================== PARENCHYMAL ORGAN RADIAL GRADIENTS (315° TOP-LEFT LIGHT) ==================== */}
      {/* LIVER — Deep Mahogany-Sienna Parenchyma */}
      <radialGradient id="organ-liver-rad" cx="30%" cy="28%" r="75%">
        <stop offset="0%" stopColor="#B86B5A" />
        <stop offset="48%" stopColor="#8C4234" />
        <stop offset="86%" stopColor="#59241B" />
        <stop offset="100%" stopColor="#723328" />
      </radialGradient>

      {/* GALLBLADDER — Moist Olive-Biliary Serosa */}
      <radialGradient id="organ-gb-rad" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#9AB569" />
        <stop offset="46%" stopColor="#667D3C" />
        <stop offset="85%" stopColor="#3B4B1F" />
        <stop offset="100%" stopColor="#556B31" />
      </radialGradient>

      {/* THYROID — Vascular Terracotta-Rose Gland */}
      <radialGradient id="organ-thyroid-rad" cx="32%" cy="28%" r="74%">
        <stop offset="0%" stopColor="#D98A7E" />
        <stop offset="48%" stopColor="#AD5B4F" />
        <stop offset="86%" stopColor="#70322A" />
        <stop offset="100%" stopColor="#8F463D" />
      </radialGradient>

      {/* MUSCLE (Rectus / Pec Minor / Digastric) — Striated Warm Rust */}
      <radialGradient id="organ-muscle-rad" cx="28%" cy="26%" r="78%">
        <stop offset="0%" stopColor="#C97B6E" />
        <stop offset="52%" stopColor="#9E4E43" />
        <stop offset="88%" stopColor="#632B24" />
        <stop offset="100%" stopColor="#7E3C33" />
      </radialGradient>

      {/* PARATHYROID — Caramel-Ochre Endocrine Bean */}
      <radialGradient id="organ-parathyroid-rad" cx="32%" cy="28%" r="70%">
        <stop offset="0%" stopColor="#F5CA69" />
        <stop offset="52%" stopColor="#C48A25" />
        <stop offset="90%" stopColor="#784E0E" />
        <stop offset="100%" stopColor="#A6721B" />
      </radialGradient>

      {/* SENTINEL LYMPH NODE — Dual-Tracer Cobalt-Teal Node */}
      <radialGradient id="organ-node-rad" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#67B8D6" />
        <stop offset="50%" stopColor="#266D8C" />
        <stop offset="88%" stopColor="#123D52" />
        <stop offset="100%" stopColor="#1E5873" />
      </radialGradient>

      {/* BREAST PARENCHYMA — Translucent Soft Rose-Ivory */}
      <radialGradient id="organ-breast-rad" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#D9A39A" stopOpacity="0.24" />
        <stop offset="68%" stopColor="#B37268" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#7A423B" stopOpacity="0.22" />
      </radialGradient>

      {/* DEEP PERITONEAL / FASCIA BED — Subtle Grounding Depth */}
      <radialGradient id="bed-vignette" cx="42%" cy="40%" r="65%">
        <stop offset="0%" stopColor="#71717A" stopOpacity="0.03" />
        <stop offset="75%" stopColor="#52525B" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#18181B" stopOpacity="0.14" />
      </radialGradient>

      {/* ==================== PATTERNS & CLIP REGION ==================== */}
      {/* 24px Subtle Blueprint Dot Grid */}
      <pattern
        id="blueprint-dot-grid"
        width="24"
        height="24"
        patternUnits="userSpaceOnUse"
      >
        <circle
          cx="12"
          cy="12"
          r="1.25"
          fill="var(--anat-grid-dot)"
          opacity="0.06"
        />
      </pattern>

      {/* 45-degree Crimson Danger-Zone Hatch (legible on #FAFAFA Light and #09090B Dark) */}
      <pattern
        id="danger-hatch"
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="8"
          stroke="var(--anat-artery)"
          strokeWidth="2"
          opacity="0.22"
        />
      </pattern>

      {/* 45-degree Gold Nerve Danger-Zone Hatch */}
      <pattern
        id="nerve-hatch"
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="8"
          stroke="var(--anat-nerve)"
          strokeWidth="2"
          opacity="0.24"
        />
      </pattern>

      {/* -45-degree Teal Cleared Surgical Plane / CVS Hatch */}
      <pattern
        id="safe-hatch"
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-45)"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="8"
          stroke="var(--anat-active)"
          strokeWidth="1.8"
          opacity="0.24"
        />
      </pattern>

      {/* Strict Central Anatomy Clip Region (x: 225..615, y: 35..485) */}
      <clipPath id="anatomy-canvas-clip">
        <rect x="225" y="35" width="390" height="450" rx="8" />
      </clipPath>
    </defs>
  );
}
