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
  ArrowRight,
  CalendarClock,
  Cloud,
  CloudOff,
  Download,
  Info,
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
 * Interactive dot-grid backdrop:
 * Subtle zinc dots with a cursor-tracking radial teal highlight mask on fine-pointer desktop.
 * Static on touch devices / reduced-motion and hidden in @media print.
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

      {/* Faint 2% opacity SVG film-grain overlay for tactile depth */}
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

/**
 * Ambient low-opacity architectural crosshair ticks for Surgery card.
 */
function SurgeryAmbientArtwork() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 180"
      className="pointer-events-none absolute right-2 bottom-2 h-36 w-56 text-[#18181B] opacity-[0.065] dark:text-[#F4F4F5] dark:opacity-[0.08] print:hidden"
    >
      {/* Architectural crosshair grid */}
      <line x1="40" y1="90" x2="290" y2="90" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
      <line x1="180" y1="18" x2="180" y2="162" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
      <circle cx="180" cy="90" r="34" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="180" cy="90" r="64" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 4" />
      {/* Corner calibration ticks */}
      <path d="M172 90 H188 M180 82 V98" stroke="#14B8A6" strokeWidth="1.2" />
      <path d="M58 28 H68 M58 28 V38" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <path d="M292 152 H282 M292 152 V142" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <text x="64" y="42" fontSize="8" fontFamily="monospace" fill="currentColor">
        X:240 · Y:160
      </text>
      <text x="192" y="84" fontSize="8" fontFamily="monospace" fill="currentColor">
        CALOT · CVS
      </text>
      <text x="228" y="146" fontSize="8" fontFamily="monospace" fill="currentColor">
        POD 01–03
      </text>
    </svg>
  );
}

/**
 * Ambient low-opacity continuously drawing SVG ECG waveform trace for Internal Medicine card.
 */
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
  to: string;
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
    // Subtle 3D tilt capped at +/- 2.4 degrees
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
        {/* Border Beam (active rotation card only, hidden in print & reduced motion) */}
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

        {/* Pointer-tracking spotlight clipped strictly to the 1px border */}
        {interactive && (
          <motion.div
            aria-hidden="true"
            style={{ background: borderSpotlight, opacity: hovered ? 1 : 0 }}
            className="pointer-events-none absolute inset-0 rounded-lg transition-opacity duration-200 print:hidden"
          />
        )}

        {/* Inner Card Surface */}
        <div className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[7px] bg-[#FFFFFF] p-5 sm:p-6 dark:bg-[#111113]">
          {/* Subtle one-time sheen on active rotation card */}
          {isActive && <HeroSheen />}

          {/* Pointer-tracking inner surface tint */}
          {interactive && (
            <motion.div
              aria-hidden="true"
              style={{ background: innerSpotlight, opacity: hovered ? 1 : 0 }}
              className="pointer-events-none absolute inset-0 transition-opacity duration-200 print:hidden"
            />
          )}

          {/* Domain-specific low-opacity ambient artwork */}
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

            <h2 className="mt-4 text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              {title}
            </h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {subtitle}
            </p>

            {/* Module highlights */}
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

          {/* Rolling Number Ticker Metrics */}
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
  ankiQueueCount,
  theme,
  onToggleTheme,
  onOpenQuickSearch,
  onOpenAnkiModal,
  isOffline,
  isOfflineReady,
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

  const sharedTools = [
    {
      id: 'tool-telemetry',
      label: 'ECG & Telemetry',
      meta: '12 strips · AP',
      icon: Zap,
      onClick: () => handleEnterRotation('im', '/im/telemetry'),
    },
    {
      id: 'tool-periop',
      label: 'Periop Meds',
      meta: 'PAUSE · 5-drug quiz',
      icon: CalendarClock,
      onClick: () => navigate('/periop-meds'),
    },
    {
      id: 'tool-anesthesia',
      label: 'Anesthesia',
      meta: 'NPO · LA max dose',
      icon: Syringe,
      onClick: () => navigate('/anesthesia'),
    },
    {
      id: 'tool-pocket',
      label: 'Pocket Cards',
      meta: '15 print sheets',
      icon: Printer,
      onClick: () => navigate('/tools/pocket-cards'),
    },
    {
      id: 'tool-search',
      label: '⌘K Search',
      meta: 'Instant lookup',
      icon: Search,
      onClick: onOpenQuickSearch,
    },
  ];

  return (
    <div
      data-testid="launch-page"
      className="relative min-h-screen overflow-x-hidden bg-[#FAFAFA] text-[#18181B] dark:bg-[#09090B] dark:text-[#F4F4F5]"
    >
      <DotGridBackdrop interactive={interactive} />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-10">
        {/* Top Utility Strip */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-[15px] font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              Blade &amp; Boards
            </span>
            <span className="hidden items-center gap-1 rounded border border-[#E4E4E7] bg-[#FFFFFF]/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[#52525B] backdrop-blur-xs sm:inline-flex dark:border-[#27272A] dark:bg-[#111113]/80 dark:text-[#A1A1AA]">
              {isOffline ? (
                <>
                  <CloudOff strokeWidth={1.5} className="h-3 w-3 text-[#D97706] dark:text-[#F59E0B]" />
                  <span>Offline</span>
                </>
              ) : (
                <>
                  <Cloud strokeWidth={1.5} className="h-3 w-3 text-[#059669] dark:text-[#10B981]" />
                  <span>{isOfflineReady ? 'Offline Ready' : 'PWA Ready'}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <MagneticButton strength={3}>
              <button
                type="button"
                onClick={onOpenAnkiModal}
                data-testid="header-anki-btn"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 px-2.5 text-xs font-medium text-[#52525B] backdrop-blur-xs transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
              >
                <Download strokeWidth={1.5} className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
                <span className="hidden sm:inline">Anki</span>
                <span className="rounded bg-[#E4E4E7]/80 px-1 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#18181B] dark:bg-[#27272A] dark:text-[#F4F4F5]">
                  {ankiQueueCount}
                </span>
              </button>
            </MagneticButton>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 text-[#52525B] backdrop-blur-xs transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
            >
              {theme === 'dark' ? (
                <Sun strokeWidth={1.5} className="h-4 w-4" />
              ) : (
                <Moon strokeWidth={1.5} className="h-4 w-4" />
              )}
            </button>

            <Link
              to="/about"
              aria-label="About Blade & Boards"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 px-2.5 text-xs font-medium text-[#52525B] backdrop-blur-xs transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
            >
              <Info strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">About</span>
            </Link>
          </div>
        </header>

        {/* Centered Hero + Bento Stage */}
        <main className="my-auto py-8 sm:py-12">
          <div className="mx-auto max-w-2xl text-center">
            {/* Floating "Continue where you left off" Glass Pill */}
            {lastVisited && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: CLINICAL_EASE }}
                className="mb-4 flex justify-center"
              >
                <Link
                  to={lastVisited.path}
                  data-testid="continue-last-route-pill"
                  onClick={() => onSelectRotation(lastVisited.rotation)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7]/90 bg-[#FFFFFF]/80 px-3.5 py-1 text-xs text-[#52525B] backdrop-blur-md transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A]/90 dark:bg-[#111113]/80 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
                >
                  <span className="relative flex h-2 w-2">
                    {!prefersReduced && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#14B8A6] opacity-75" />
                    )}
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0F766E] dark:bg-[#14B8A6]" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Continue
                  </span>
                  <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {lastVisited.label}
                  </span>
                  <ArrowRight strokeWidth={1.5} className="h-3 w-3 text-[#0F766E] dark:text-[#14B8A6]" />
                </Link>
              </motion.div>
            )}

            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0F766E] dark:text-[#14B8A6]">
              OFFLINE CLINICAL &amp; SHELF WORKSPACE
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight [text-wrap:balance] text-[#18181B] sm:text-4xl dark:text-[#F4F4F5]">
              Select your active rotation
            </h1>
            <p className="mt-2 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Scoped clinical decision trees, bedside calculators, operative references, and zero-PHI ward templates — built for hospital dead zones.
            </p>

            {/* Centered Tactile ⌘K Command Bar Trigger */}
            <div className="mt-6 flex justify-center">
              <MagneticButton strength={4} className="w-full max-w-md">
                <button
                  type="button"
                  data-testid="launch-cmdk-trigger"
                  onClick={onOpenQuickSearch}
                  className="flex h-11 w-full items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#FFFFFF]/90 px-3.5 text-left text-xs text-[#52525B] backdrop-blur-md transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113]/90 dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Search strokeWidth={1.5} className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]" />
                    <span className="truncate">
                      Jump to any drug, rhythm, calculator, or procedure...
                    </span>
                  </span>
                  <span className="ml-2 flex shrink-0 items-center gap-1">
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
          </div>

          {/* Two Hero Bento Cards: Surgery & Internal Medicine */}
          <StaggerGroup className="mt-8 grid gap-4 md:grid-cols-2">
            <StaggerItem className="h-full">
              <RotationHeroCard
                id="surgery"
                title="Surgery"
                subtitle="NBME Surgery Shelf decision trees, Pre-Scrub OR anatomy & video chapters, OR Survival tray manual, SICU trauma, vascular, and floor SOAP templates."
                to="/shelf"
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
                to="/im/telemetry"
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

          {/* Shared Tools Horizontal Bento Row */}
          <section className="mt-6">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Shared Tools · Cross-Rotation Access
              </span>
              <Link
                to="/tools/drains"
                className="font-mono text-[10px] font-medium text-[#0F766E] hover:underline dark:text-[#14B8A6]"
              >
                Lines &amp; Drains →
              </Link>
            </div>

            <StaggerGroup className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {sharedTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <StaggerItem key={tool.id}>
                    <MagneticButton strength={3} className="w-full">
                      <button
                        type="button"
                        data-testid={tool.id}
                        onClick={tool.onClick}
                        className="group flex w-full items-center gap-2.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF]/90 px-3 py-2.5 text-left backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113]/90 dark:hover:border-[#14B8A6]"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#E4E4E7] bg-[#FAFAFA] text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#14B8A6]">
                          <Icon strokeWidth={1.5} className="h-3.5 w-3.5" />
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
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </section>
        </main>

        <ClinicalFooter
          guidelineSource="NBME · AHA/ACC · ATS/IDSA · ASA · SAGES"
          lastReviewed="Dec 2026"
          className="mt-4"
        />
      </div>
    </div>
  );
}
