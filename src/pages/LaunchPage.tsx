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
  HeroSheen,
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
 * Interactive dot-grid backdrop + 2% SVG film grain + razor-thin top ambient teal radial wash.
 * Static on touch / reduced-motion; hidden in @media print.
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

  const maskImage = useMotionTemplate`radial-gradient(240px circle at ${smoothX}px ${smoothY}px, black 0%, transparent 72%)`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
    >
      {/* Single razor-thin top ambient teal radial wash */}
      <div
        className="absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            'radial-gradient(60% 100% at 50% 0%, rgba(20,184,166,0.09) 0%, transparent 78%)',
        }}
      />

      {/* Base subtle zinc dot grid */}
      <div
        className="absolute inset-0 opacity-[0.42] dark:opacity-[0.26]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(113,113,122,0.55) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Cursor-masked teal dot brightening (fine-pointer desktop only) */}
      {interactive && (
        <motion.div
          className="absolute inset-0 opacity-90 dark:opacity-100"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(20,184,166,0.92) 1.25px, transparent 1.25px)',
            backgroundSize: '24px 24px',
            WebkitMaskImage: maskImage,
            maskImage,
          }}
        />
      )}

      {/* Faint 2% opacity SVG film-grain overlay */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.022]"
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

function SurgeryAmbientArtwork() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 180"
      className="pointer-events-none absolute right-2 bottom-2 h-36 w-56 text-[#18181B] opacity-[0.065] dark:text-[#F4F4F5] dark:opacity-[0.08] print:hidden"
    >
      <line x1="40" y1="90" x2="290" y2="90" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
      <line x1="180" y1="18" x2="180" y2="162" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
      <circle cx="180" cy="90" r="34" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="180" cy="90" r="64" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 4" />
      <path d="M172 90 H188 M180 82 V98" stroke="#14B8A6" strokeWidth="1.2" />
      <text x="64" y="42" fontSize="8" fontFamily="monospace" fill="currentColor">
        X:240 · Y:160
      </text>
      <text x="192" y="84" fontSize="8" fontFamily="monospace" fill="currentColor">
        CALOT · CVS
      </text>
    </svg>
  );
}

function ImAmbientArtwork({ reduced }: { reduced: boolean }) {
  const ecgPath =
    'M 0 64 L 34 64 Q 42 54 50 64 L 62 64 L 68 74 L 78 16 L 87 82 L 95 64 L 112 64 Q 124 44 138 64 L 188 64 Q 196 54 204 64 L 216 64 L 222 74 L 232 16 L 241 82 L 249 64 L 266 64 Q 278 44 292 64 L 330 64';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 330 100"
      className="pointer-events-none absolute right-2 bottom-3 h-24 w-64 text-[#0F766E] opacity-[0.14] dark:text-[#14B8A6] dark:opacity-[0.18] print:hidden"
    >
      <path d={ecgPath} fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.22" />
      <motion.path
        d={ecgPath}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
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
  highlights: string[];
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
  highlights,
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
    rawRotY.set(normX * 2.4);
    rawRotX.set(-normY * 2.4);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawRotX.set(0);
    rawRotY.set(0);
    spotX.set(-300);
    spotY.set(-300);
  };

  const borderSpotlight = useMotionTemplate`radial-gradient(220px circle at ${spotX}px ${spotY}px, rgba(20,184,166,0.85), transparent 70%)`;
  const innerSpotlight = useMotionTemplate`radial-gradient(280px circle at ${spotX}px ${spotY}px, rgba(20,184,166,0.08), transparent 72%)`;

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
          'group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-lg p-[1px] text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] dark:focus-visible:ring-[#14B8A6]',
          isActive
            ? 'bg-[#0F766E]/35 dark:bg-[#14B8A6]/35'
            : 'bg-[#E4E4E7] dark:bg-[#27272A]'
        )}
      >
        {isActive && !reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg print:hidden"
          >
            <div
              className="border-beam-runner absolute top-1/2 left-1/2 h-[220%] w-[220%]"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, transparent 318deg, rgba(20,184,166,0.95) 344deg, rgba(94,234,212,0.95) 354deg, transparent 360deg)',
              }}
            />
          </div>
        )}

        {interactive && (
          <motion.div
            aria-hidden="true"
            style={{ background: borderSpotlight, opacity: hovered ? 1 : 0 }}
            className="pointer-events-none absolute inset-0 rounded-lg transition-opacity duration-200 print:hidden"
          />
        )}

        <div className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[7px] bg-[#FFFFFF] p-5 sm:p-6 dark:bg-[#111113]">
          {isActive && <HeroSheen />}
          {interactive && (
            <motion.div
              aria-hidden="true"
              style={{ background: innerSpotlight, opacity: hovered ? 1 : 0 }}
              className="pointer-events-none absolute inset-0 transition-opacity duration-200 print:hidden"
            />
          )}
          {artwork}

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-md border',
                    isActive
                      ? 'border-[#0F766E]/35 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/12 dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                  )}
                >
                  <Icon strokeWidth={1.5} className="h-4 w-4" />
                </span>

                {isActive ? (
                  <span
                    data-testid={`active-eyebrow-${id}`}
                    className="active-rotation-shimmer font-mono text-[10px] font-semibold uppercase tracking-wider"
                  >
                    Active Rotation
                  </span>
                ) : (
                  <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Core Clerkship
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#0F766E] transition-transform duration-150 group-hover:translate-x-0.5 dark:text-[#14B8A6]">
                <span>Enter</span>
                <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
              </span>
            </div>

            <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              {title}
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {subtitle}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-6 grid grid-cols-3 gap-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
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
        className="sticky top-0 z-30 border-b border-[#E4E4E7]/85 bg-[#FAFAFA]/80 backdrop-blur-md dark:border-[#27272A]/85 dark:bg-[#09090B]/80 print:hidden"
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
              onClick={onOpenQuickSearch}
              aria-label="Open Quick Search (Cmd+K)"
              className="inline-flex h-8 items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 px-2.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
            >
              <Search strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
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
        {/* 2. Editorial Hero + Scroll-Linked App Showcase */}
        <section className="pt-12 pb-8 text-center sm:pt-20 sm:pb-12">
          {/* Returning-User Fast Path Pill */}
          {lastVisited && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: CLINICAL_EASE }}
              className="mb-5 flex justify-center"
            >
              <Link
                to={lastVisited.path}
                data-testid="continue-last-route-pill"
                onClick={() => onSelectRotation(lastVisited.rotation)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7]/90 bg-[#FFFFFF]/85 px-3.5 py-1 text-xs text-[#52525B] backdrop-blur-md transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A]/90 dark:bg-[#111113]/85 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
              >
                <span className="relative flex h-2 w-2">
                  {!prefersReduced && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#14B8A6] opacity-75" />
                  )}
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0F766E] dark:bg-[#14B8A6]" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Resume:
                </span>
                <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  {lastVisited.label}
                </span>
                <ArrowRight strokeWidth={1.5} className="h-3 w-3 text-[#0F766E] dark:text-[#14B8A6]" />
              </Link>
            </motion.div>
          )}

          {/* Tiny Eyebrow Badge with Subtle Text Shimmer */}
          <div className="inline-flex items-center rounded-full border border-[#E4E4E7] bg-[#FFFFFF]/85 px-3 py-1 backdrop-blur-xs dark:border-[#27272A] dark:bg-[#111113]/85">
            <span className="active-rotation-shimmer font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
              Clinical Rotations &amp; Shelf Prep · Built for Rounds
            </span>
          </div>

          {/* Oversized Tight-Tracked Inter Headline */}
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.03em] leading-[1.06] [text-wrap:balance] text-[#18181B] sm:text-5xl lg:text-[56px] dark:text-[#F4F4F5]">
            Clinical precision, from pre-rounds to the shelf.
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A1A1AA]">
            An offline-first clinical workspace uniting Surgery and Internal Medicine decision trees, calibrated telemetry, bedside calculators, and zero-PHI floor templates.
          </p>

          {/* Dual MagneticButton CTAs */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton strength={4}>
              <a
                href="#rotations"
                data-testid="hero-choose-rotation-cta"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-[#0F766E] bg-[#0F766E] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
              >
                <span>Choose Rotation</span>
                <ArrowDown strokeWidth={1.5} className="h-3.5 w-3.5" />
              </a>
            </MagneticButton>

            <MagneticButton strength={4}>
              <button
                type="button"
                data-testid="launch-cmdk-trigger"
                onClick={onOpenQuickSearch}
                className="inline-flex h-10 items-center gap-2.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 px-4 text-xs font-medium text-[#18181B] backdrop-blur-sm transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113]/90 dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
              >
                <Search strokeWidth={1.5} className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
                <span>Try ⌘K Search</span>
                <span className="flex items-center gap-0.5">
                  <Kbd className="shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]">
                    ⌘
                  </Kbd>
                  <Kbd className="shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]">
                    K
                  </Kbd>
                </span>
              </button>
            </MagneticButton>
          </div>

          {/* Scroll-Linked 3D App Preview Mockup */}
          <ShowcasePreview />
        </section>

        {/* 3. Interactive Bento Feature Grid (Scroll-Triggered) */}
        <BentoShowcaseGrid
          caseCount={caseCount}
          procedureCount={procedureCount}
          onOpenQuickSearch={onOpenQuickSearch}
        />

        {/* 4. Rotation Picker Band */}
        <section id="rotations" className="scroll-mt-20 border-t border-[#E4E4E7] py-14 dark:border-[#27272A]">
          <div className="max-w-xl">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              ROTATION HUBS · SCOPED SIDEBAR
            </div>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl dark:text-[#F4F4F5]">
              Pick your clerkship to enter.
            </h2>
            <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Selecting a hub scopes your workspace sidebar to the exact references you need on service.
            </p>
          </div>

          <StaggerGroup className="mt-7 grid gap-4 md:grid-cols-2">
            <StaggerItem className="h-full">
              <RotationHeroCard
                id="surgery"
                title="Surgery"
                subtitle="NBME Surgery Shelf decision trees, Pre-Scrub OR anatomy & video chapters, OR Survival tray manual, SICU trauma, vascular, and floor SOAP templates."
                isActive={activeRotation === 'surgery'}
                interactive={interactive}
                reduced={prefersReduced}
                icon={Scissors}
                highlights={['Shelf Algorithms', 'Pre-Scrub OR', 'SICU & Vascular', 'Surgical Abx']}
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
                subtitle="Calibrated 25 mm/s ECG simulator, bedside arrhythmia flowcharts, one-tap A&P floor templates, electrolyte repletion, empiric antibiotics, and acid-base calculators."
                isActive={activeRotation === 'im'}
                interactive={interactive}
                reduced={prefersReduced}
                icon={Stethoscope}
                highlights={['ECG & Telemetry', 'Arrhythmias', 'A&P Templates', 'Acid-Base Calcs']}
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

        {/* Compact Shared Tools Strip */}
        <section id="tools" className="scroll-mt-20 border-t border-[#E4E4E7] py-12 dark:border-[#27272A]">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Shared Tools · Cross-Rotation Access
            </span>
            <Link
              to="/tools/drains"
              className="font-mono text-[10px] font-medium text-[#0F766E] hover:underline dark:text-[#14B8A6]"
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
                    className="group flex w-full items-center gap-3 rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 px-3.5 py-3 text-left backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113]/90 dark:hover:border-[#14B8A6]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#E4E4E7] bg-[#FAFAFA] text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#14B8A6]">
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

        {/* Minimal Zinc Footer with Quick Nav Links */}
        <div className="border-t border-[#E4E4E7] pt-6 dark:border-[#27272A]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Blade &amp; Boards
            </span>
            <nav aria-label="Footer Quick Links" className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
              <Link to="/shelf" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6]">
                Surgery Shelf
              </Link>
              <Link to="/im/telemetry" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6]">
                ECG &amp; Telemetry
              </Link>
              <Link to="/tools/drains" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6]">
                Drains Guide
              </Link>
              <Link to="/tools/pocket-cards" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6]">
                Pocket Cards
              </Link>
              <Link to="/about" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6]">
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
