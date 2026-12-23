import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  CalendarClock,
  Moon,
  Printer,
  Scissors,
  Search,
  Stethoscope,
  Sun,
  Syringe,
  Zap,
} from 'lucide-react';
import type { ThemeMode } from '../types/clinical';
import {
  loadLastVisitedRoute,
  type LastVisitedRoute,
  type RotationId,
} from '../utils/rotationState';
import {
  AnimatedNumber,
  CLINICAL_EASE,
  MagneticButton,
  StaggerGroup,
  StaggerItem,
  useFinePointer,
} from '../components/motion/MotionPrimitives';
import { ShowcasePreview } from '../components/landing/ShowcasePreview';
import { BentoShowcaseGrid } from '../components/landing/BentoShowcaseGrid';
import { Kbd } from '../components/ui/kbd';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { cn } from '../lib/cn';

interface LaunchPageProps {
  activeRotation: RotationId;
  onSelectRotation: (rotation: RotationId) => void;
  caseCount: number;
  procedureCount: number;
  ankiQueueCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenQuickSearch: () => void;
  onOpenAnkiModal: () => void;
  isOffline: boolean;
  isOfflineReady: boolean;
}

/**
 * Center-fading hairline divider replacing rigid full-width horizontal lines.
 */
function SectionHairline() {
  return (
    <div
      aria-hidden="true"
      className="h-px w-full bg-gradient-to-r from-transparent via-black/[0.08] to-transparent dark:via-white/[0.08]"
    />
  );
}

/**
 * Interactive dot-grid backdrop with smooth elliptical top radial mask so dots
 * dissolve naturally into the canvas toward the edges and bottom.
 */
function DotGridBackdrop({ interactive }: { interactive: boolean }) {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 32 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 32 });

  useEffect(() => {
    if (!interactive) return;
    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [interactive, mouseX, mouseY]);

  const cursorMask = useMotionTemplate`radial-gradient(240px circle at ${smoothX}px ${smoothY}px, black 0%, transparent 72%)`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
    >
      {/* Subtle top ambient teal radial wash */}
      <div
        className="absolute inset-x-0 top-0 h-[400px]"
        style={{
          background:
            'radial-gradient(58% 100% at 50% 0%, rgba(20,184,166,0.08) 0%, transparent 78%)',
        }}
      />

      {/* Base subtle zinc dot grid dissolved smoothly via elliptical radial mask */}
      <div
        className="absolute inset-0 opacity-[0.42] dark:opacity-[0.28]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(113,113,122,0.58) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          WebkitMaskImage:
            'radial-gradient(ellipse 60% 50% at 50% 0%, #000 40%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 60% 50% at 50% 0%, #000 40%, transparent 100%)',
        }}
      />

      {/* Cursor-masked teal dot brightening (fine-pointer desktop only) */}
      {interactive && (
        <motion.div
          className="absolute inset-0 opacity-85 dark:opacity-95"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(20,184,166,0.9) 1.25px, transparent 1.25px)',
            backgroundSize: '24px 24px',
            WebkitMaskImage: cursorMask,
            maskImage: cursorMask,
          }}
        />
      )}

      {/* Faint 2% opacity SVG film-grain overlay */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.02]"
      >
        <filter id="bb-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#bb-film-grain)" />
      </svg>
    </div>
  );
}

/**
 * Top-right watermark artwork with soft radial fade mask so it never collides
 * with bottom stat numbers.
 */
function SurgeryAmbientArtwork() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 h-32 w-48 overflow-hidden print:hidden"
      style={{
        WebkitMaskImage:
          'radial-gradient(ellipse 85% 85% at 85% 15%, #000 28%, transparent 88%)',
        maskImage:
          'radial-gradient(ellipse 85% 85% at 85% 15%, #000 28%, transparent 88%)',
      }}
    >
      <svg
        viewBox="0 0 220 140"
        className="h-full w-full text-[#18181B] opacity-[0.055] dark:text-[#F4F4F5] dark:opacity-[0.075]"
      >
        <line x1="20" y1="68" x2="210" y2="68" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
        <line x1="138" y1="10" x2="138" y2="128" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
        <circle cx="138" cy="68" r="28" fill="none" stroke="currentColor" strokeWidth="0.85" />
        <circle cx="138" cy="68" r="52" fill="none" stroke="currentColor" strokeWidth="0.55" strokeDasharray="2 4" />
        <path d="M131 68 H145 M138 61 V75" stroke="#14B8A6" strokeWidth="1.2" />
        <text x="148" y="62" fontSize="7.5" fontFamily="monospace" fill="currentColor">
          X:240 Y:160
        </text>
      </svg>
    </div>
  );
}

function ImAmbientArtwork({ reduced }: { reduced: boolean }) {
  const ecgPath =
    'M 0 56 L 32 56 Q 39 48 46 56 L 56 56 L 61 64 L 70 16 L 78 72 L 85 56 L 100 56 Q 111 39 124 56 L 172 56 Q 179 48 186 56 L 196 56 L 201 64 L 210 16 L 218 72 L 225 56 L 250 56';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1 right-0 h-24 w-52 overflow-hidden print:hidden"
      style={{
        WebkitMaskImage:
          'radial-gradient(ellipse 88% 85% at 85% 20%, #000 30%, transparent 90%)',
        maskImage:
          'radial-gradient(ellipse 88% 85% at 85% 20%, #000 30%, transparent 90%)',
      }}
    >
      <svg
        viewBox="0 0 250 86"
        className="h-full w-full text-[#0F766E] opacity-[0.12] dark:text-[#14B8A6] dark:opacity-[0.16]"
      >
        <path d={ecgPath} fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.25" />
        <motion.path
          d={ecgPath}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? { pathLength: 1 } : { pathLength: 0, opacity: 0.4 }}
          animate={
            reduced
              ? { pathLength: 1 }
              : { pathLength: [0, 1, 1], opacity: [0.35, 1, 0.25] }
          }
          transition={
            reduced
              ? undefined
              : { duration: 4.8, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.6 }
          }
        />
      </svg>
    </div>
  );
}

interface RotationHeroCardProps {
  id: RotationId;
  title: string;
  subtitle: string;
  isActive: boolean;
  interactive: boolean;
  reduced: boolean;
  icon: typeof Scissors;
  metrics: Array<{ label: string; value: number; suffix?: string }>;
  artwork: React.ReactNode;
  onEnter: () => void;
}

function RotationHeroCard({
  id,
  title,
  subtitle,
  isActive,
  interactive,
  reduced,
  icon: Icon,
  metrics,
  artwork,
  onEnter,
}: RotationHeroCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const spotX = useMotionValue(-300);
  const spotY = useMotionValue(-300);
  const rawRotX = useMotionValue(0);
  const rawRotY = useMotionValue(0);
  const rotX = useSpring(rawRotX, { stiffness: 260, damping: 24 });
  const rotY = useSpring(rawRotY, { stiffness: 260, damping: 24 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotX.set(x);
    spotY.set(y);
    const normX = (x / rect.width) * 2 - 1;
    const normY = (y / rect.height) * 2 - 1;
    rawRotY.set(normX * 2.2);
    rawRotX.set(-normY * 2.2);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawRotX.set(0);
    rawRotY.set(0);
    spotX.set(-300);
    spotY.set(-300);
  };

  const cursorSpotlight = useMotionTemplate`radial-gradient(320px circle at ${spotX}px ${spotY}px, rgba(45, 212, 191, 0.085), transparent 68%)`;

  return (
    <div style={interactive ? { perspective: 1100 } : undefined} className="h-full">
      <motion.div
        ref={cardRef}
        data-testid={`rotation-card-${id}`}
        data-active={isActive ? 'true' : 'false'}
        onMouseEnter={() => interactive && setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onEnter}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEnter();
          }
        }}
        style={
          interactive
            ? { rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }
            : undefined
        }
        whileTap={{ scale: 0.985 }}
        className={cn(
          'group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-lg border bg-[#FFFFFF] p-5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] sm:p-6 dark:bg-[#111113] dark:focus-visible:ring-[#14B8A6]',
          isActive
            ? 'border-[#0F766E]/30 hover:border-[#0F766E]/50 dark:border-teal-400/25 dark:hover:border-teal-400/45'
            : 'border-black/[0.08] hover:border-black/20 dark:border-white/[0.08] dark:hover:border-white/20'
        )}
      >
        {/* Active Rotation: Faint 1px top-edge teal highlight beam */}
        {isActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#0F766E]/45 to-transparent dark:via-teal-400/50 print:hidden"
          />
        )}

        {/* Active Rotation: Subtle top-left radial ambient glow */}
        {isActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 print:hidden"
            style={{
              background:
                'radial-gradient(500px circle at 0% 0%, rgba(45, 212, 191, 0.08), transparent 60%)',
            }}
          />
        )}

        {/* Cursor-following radial spotlight on hover */}
        {interactive && (
          <motion.div
            aria-hidden="true"
            style={{ background: cursorSpotlight, opacity: hovered ? 1 : 0 }}
            className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200 print:hidden"
          />
        )}

        {/* Top-right radial-masked watermark artwork (never overlaps bottom metrics) */}
        {artwork}

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-md border transition-colors duration-200',
                  isActive
                    ? 'border-[#0F766E]/30 bg-[#0F766E]/10 text-[#0F766E] dark:border-teal-400/25 dark:bg-teal-400/10 dark:text-teal-400'
                    : 'border-black/[0.08] bg-[#FAFAFA] text-zinc-500 group-hover:text-[#0F766E] dark:border-white/[0.08] dark:bg-[#09090B] dark:text-zinc-400 dark:group-hover:text-teal-400'
                )}
              >
                <Icon strokeWidth={1.5} className="h-4 w-4" />
              </span>

              {isActive ? (
                <span
                  data-testid={`active-eyebrow-${id}`}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-teal-400"
                >
                  <span className="relative flex h-1.5 w-1.5">
                    {!reduced && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
                    )}
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#0F766E] dark:bg-teal-400" />
                  </span>
                  <span>Active Rotation</span>
                </span>
              ) : (
                <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Core Clerkship
                </span>
              )}
            </div>

            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#52525B] transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-[#0F766E] dark:text-[#A1A1AA] dark:group-hover:text-teal-400">
              <span>Enter</span>
              <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
            </span>
          </div>

          <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            {title}
          </h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            {subtitle}
          </p>
        </div>

        <div className="relative z-10 mt-7 grid grid-cols-3 gap-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.06]">
          {metrics.map((m) => (
            <div key={m.label}>
              <div className="font-mono text-lg font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                <AnimatedNumber value={m.value} suffix={m.suffix ?? ''} />
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function LaunchPage({
  activeRotation,
  onSelectRotation,
  caseCount,
  procedureCount,
  theme,
  onToggleTheme,
  onOpenQuickSearch,
}: LaunchPageProps) {
  const navigate = useNavigate();
  const isFine = useFinePointer();
  const prefersReduced = Boolean(useReducedMotion());
  const interactive = isFine && !prefersReduced;

  const [lastVisited] = useState<LastVisitedRoute | null>(() => loadLastVisitedRoute());

  const handleEnterRotation = (rotation: RotationId, destination: string) => {
    onSelectRotation(rotation);
    navigate(destination);
  };

  const openAppTarget = activeRotation === 'im' ? '/im/telemetry' : '/shelf';

  const sharedTools = [
    {
      id: 'tool-telemetry',
      label: 'ECG & Telemetry',
      meta: '12 strips · Synced AP',
      icon: Zap,
      onClick: () => handleEnterRotation('im', '/im/telemetry'),
    },
    {
      id: 'tool-periop',
      label: 'Periop Meds',
      meta: 'PAUSE · Hold/Continue quiz',
      icon: CalendarClock,
      onClick: () => navigate('/periop-meds'),
    },
    {
      id: 'tool-anesthesia',
      label: 'Anesthesia',
      meta: 'NPO 2–4–6–8 · LA max dose',
      icon: Syringe,
      onClick: () => navigate('/anesthesia'),
    },
    {
      id: 'tool-pocket',
      label: 'Pocket Cards',
      meta: '15 US-Letter print sheets',
      icon: Printer,
      onClick: () => navigate('/tools/pocket-cards'),
    },
  ];

  return (
    <div
      data-testid="launch-page"
      className="relative min-h-screen bg-[#FAFAFA] text-[#18181B] dark:bg-[#09090B] dark:text-[#F4F4F5]"
    >
      <DotGridBackdrop interactive={interactive} />

      {/* 1. Floating Translucent Frosted-Glass Sticky Navbar */}
      <header
        data-testid="landing-sticky-nav"
        className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#FAFAFA]/80 backdrop-blur-md dark:border-white/[0.06] dark:bg-[#09090B]/80 print:hidden"
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-[15px] font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]"
            >
              Blade &amp; Boards
            </Link>

            <nav aria-label="Landing Sections" className="hidden items-center gap-5 text-xs font-medium text-[#52525B] md:flex dark:text-[#A1A1AA]">
              <a href="#features" className="transition-colors duration-150 hover:text-[#18181B] dark:hover:text-[#F4F4F5]">
                Features
              </a>
              <a href="#rotations" className="transition-colors duration-150 hover:text-[#18181B] dark:hover:text-[#F4F4F5]">
                Rotations
              </a>
              <a href="#tools" className="transition-colors duration-150 hover:text-[#18181B] dark:hover:text-[#F4F4F5]">
                Tools
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="launch-cmdk-trigger"
              onClick={onOpenQuickSearch}
              aria-label="Open Quick Search (Cmd+K)"
              className="inline-flex h-8 items-center gap-2 rounded-md border border-black/[0.08] bg-[#FFFFFF]/90 px-2.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-white/[0.08] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-teal-400/50 dark:hover:text-[#F4F4F5]"
            >
              <Search strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-black/[0.08] bg-[#FFFFFF]/90 text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-white/[0.08] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-teal-400/50 dark:hover:text-[#F4F4F5]"
            >
              {theme === 'dark' ? (
                <Sun strokeWidth={1.5} className="h-3.5 w-3.5" />
              ) : (
                <Moon strokeWidth={1.5} className="h-3.5 w-3.5" />
              )}
            </button>

            <MagneticButton strength={3}>
              <Link
                to={openAppTarget}
                data-testid="nav-open-app-cta"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#0F766E] bg-[#0F766E] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#0D665F] dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
              >
                <span>Open App</span>
                <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
              </Link>
            </MagneticButton>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:px-8 lg:pb-12">
        {/* 2. Editorial Hero + De-Boxed Scroll-Linked Preview */}
        <section className="pt-14 pb-10 text-center sm:pt-24 sm:pb-14">
          {/* Single functional signal above headline: dynamic Resume pill only */}
          {lastVisited && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: CLINICAL_EASE }}
              className="mb-6 flex justify-center"
            >
              <Link
                to={lastVisited.path}
                data-testid="continue-last-route-pill"
                onClick={() => onSelectRotation(lastVisited.rotation)}
                className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-[#FFFFFF]/85 px-3.5 py-1 text-xs text-[#52525B] backdrop-blur-md transition-colors duration-150 hover:border-[#0F766E]/50 hover:text-[#18181B] dark:border-white/[0.1] dark:bg-[#111113]/85 dark:text-[#A1A1AA] dark:hover:border-teal-400/40 dark:hover:text-[#F4F4F5]"
              >
                <span className="relative flex h-2 w-2">
                  {!prefersReduced && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
                  )}
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0F766E] dark:bg-teal-400" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Resume:
                </span>
                <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  {lastVisited.label}
                </span>
                <ArrowRight strokeWidth={1.5} className="h-3 w-3 text-[#0F766E] dark:text-teal-400" />
              </Link>
            </motion.div>
          )}

          {/* Oversized Tight-Tracked Inter Headline */}
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-[-0.03em] leading-[1.06] [text-wrap:balance] text-[#18181B] sm:text-5xl lg:text-[56px] dark:text-[#F4F4F5]">
            Clinical precision, from pre-rounds to the shelf.
          </h1>

          {/* Tightened 1–2 line Subheadline */}
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A1A1AA]">
            Offline-first Surgery and Internal Medicine decision trees, calibrated telemetry, and zero-PHI ward references.
          </p>

          {/* Clean Primary CTA + Subtle Borderless Ghost Link */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-5">
            <MagneticButton strength={4}>
              <a
                href="#rotations"
                data-testid="hero-choose-rotation-cta"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-[#0F766E] bg-[#0F766E] px-4.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
              >
                <span>Choose Rotation</span>
                <ArrowDown strokeWidth={1.5} className="h-3.5 w-3.5" />
              </a>
            </MagneticButton>

            <a
              href="#tools"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              <span>Shared Tools</span>
              <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* De-Boxed Scroll-Linked 3D App Preview */}
          <ShowcasePreview />
        </section>

        <SectionHairline />

        {/* 3. Interactive Bento Feature Grid */}
        <BentoShowcaseGrid
          caseCount={caseCount}
          procedureCount={procedureCount}
          onOpenQuickSearch={onOpenQuickSearch}
        />

        <SectionHairline />

        {/* 4. Rotation Hub */}
        <section id="rotations" className="scroll-mt-20 py-16 sm:py-20">
          <div className="max-w-xl">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-teal-400">
              ROTATION HUBS · SCOPED SIDEBAR
            </div>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl dark:text-[#F4F4F5]">
              Pick your clerkship to enter.
            </h2>
            <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Selecting a hub scopes your workspace sidebar to the exact references you need on service.
            </p>
          </div>

          <StaggerGroup className="mt-8 grid gap-4 md:grid-cols-2">
            <StaggerItem className="h-full">
              <RotationHeroCard
                id="surgery"
                title="Surgery"
                subtitle="NBME Shelf decision trees, Pre-Scrub OR anatomy & video chapters, OR Survival tray spotters, SICU trauma, vascular, and floor SOAP templates."
                isActive={activeRotation === 'surgery'}
                interactive={interactive}
                reduced={prefersReduced}
                icon={Scissors}
                metrics={[
                  { label: 'Modules', value: 8 },
                  { label: 'Shelf Cases', value: caseCount },
                  { label: 'OR Briefings', value: procedureCount },
                ]}
                artwork={<SurgeryAmbientArtwork />}
                onEnter={() => handleEnterRotation('surgery', '/shelf')}
              />
            </StaggerItem>

            <StaggerItem className="h-full">
              <RotationHeroCard
                id="im"
                title="Internal Medicine"
                subtitle="Calibrated 25 mm/s ECG simulator, bedside arrhythmia flowcharts, one-tap A&P floor templates, electrolyte repletion, and acid-base calculators."
                isActive={activeRotation === 'im'}
                interactive={interactive}
                reduced={prefersReduced}
                icon={Stethoscope}
                metrics={[
                  { label: 'Modules', value: 7 },
                  { label: 'ECG Strips', value: 12 },
                  { label: 'Calculators', value: 11 },
                ]}
                artwork={<ImAmbientArtwork reduced={prefersReduced} />}
                onEnter={() => handleEnterRotation('im', '/im/telemetry')}
              />
            </StaggerItem>
          </StaggerGroup>
        </section>

        <SectionHairline />

        {/* 5. Shared Tools Strip (Muted monochrome icons at rest -> teal on hover) */}
        <section id="tools" className="scroll-mt-20 py-14">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Shared Tools · Cross-Rotation Access
            </span>
            <Link
              to="/tools/drains"
              className="font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#0F766E] dark:text-[#A1A1AA] dark:hover:text-teal-400"
            >
              Lines, Tubes &amp; Drains →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {sharedTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <MagneticButton key={tool.id} strength={3} className="w-full">
                  <button
                    type="button"
                    data-testid={tool.id}
                    onClick={tool.onClick}
                    className="group flex w-full items-center gap-3 rounded-md border border-black/[0.08] bg-[#FFFFFF]/90 px-3.5 py-3 text-left backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-black/20 dark:border-white/[0.08] dark:bg-[#111113]/90 dark:hover:border-white/20"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-black/[0.06] bg-[#FAFAFA] text-zinc-500 transition-colors duration-150 group-hover:text-[#0F766E] dark:border-white/[0.06] dark:bg-[#09090B] dark:text-zinc-400 dark:group-hover:text-teal-400">
                      <Icon strokeWidth={1.5} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {tool.label}
                      </div>
                      <div className="truncate font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                        {tool.meta}
                      </div>
                    </div>
                  </button>
                </MagneticButton>
              );
            })}
          </div>
        </section>

        <SectionHairline />

        {/* Minimal Zinc Footer */}
        <div className="pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Blade &amp; Boards
            </span>
            <nav aria-label="Footer Quick Links" className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
              <Link to="/shelf" className="hover:text-[#0F766E] dark:hover:text-teal-400">
                Surgery Shelf
              </Link>
              <Link to="/im/telemetry" className="hover:text-[#0F766E] dark:hover:text-teal-400">
                ECG &amp; Telemetry
              </Link>
              <Link to="/tools/drains" className="hover:text-[#0F766E] dark:hover:text-teal-400">
                Drains Guide
              </Link>
              <Link to="/tools/pocket-cards" className="hover:text-[#0F766E] dark:hover:text-teal-400">
                Pocket Cards
              </Link>
              <Link to="/about" className="hover:text-[#0F766E] dark:hover:text-teal-400">
                About
              </Link>
            </nav>
          </div>

          <ClinicalFooter
            note="Educational reference only, not medical advice. Verify dosing and protocols against institutional guidelines."
            lastReviewed="Dec 2026"
            className="mt-4"
          />
        </div>
      </div>
    </div>
  );
}
