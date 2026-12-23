import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import {
  Activity,
  Download,
  Printer,
  Scissors,
  Search,
} from 'lucide-react';
import {
  AnimatedCheckmark,
  AnimatedNumber,
  CLINICAL_EASE,
  FlipCard3D,
  useFinePointer,
} from '../motion/MotionPrimitives';
import { cn } from '../../lib/cn';

type MiniRhythm = 'nsr' | 'afib' | 'vtach';

const RHYTHM_DATA: Record<MiniRhythm, { label: string; hr: number; path: string }> = {
  nsr: {
    label: 'NSR',
    hr: 72,
    path: 'M0,44 L24,44 Q30,36 36,44 L44,44 L48,50 L54,10 L60,56 L66,44 L80,44 Q88,30 98,44 L144,44 Q150,36 156,44 L164,44 L168,50 L174,10 L180,56 L186,44 L200,44 Q208,30 218,44 L260,44',
  },
  afib: {
    label: 'AFib',
    hr: 142,
    path: 'M0,44 Q6,41 12,45 Q18,43 24,44 L28,50 L33,12 L38,54 L43,44 Q50,47 58,42 Q64,46 70,44 L74,50 L79,12 L84,54 L89,44 Q98,42 108,46 Q116,42 126,44 Q134,47 140,44 L144,50 L149,12 L154,54 L159,44 Q168,42 176,45 L180,50 L185,12 L190,54 L195,44 Q206,47 218,43 Q232,46 244,44 L260,44',
  },
  vtach: {
    label: 'VTach',
    hr: 175,
    path: 'M0,44 L12,12 L26,64 L38,12 L52,64 L64,12 L78,64 L90,12 L104,64 L116,12 L130,64 L142,12 L156,64 L168,12 L182,64 L194,12 L208,64 L220,12 L234,64 L246,12 L260,44',
  },
};

const SEARCH_DEMOS = [
  { query: 'ozempic', match: 'GLP-1 Receptor Agonists', tag: '≈ ozempic', route: '/periop-meds' },
  { query: 'zosyn', match: 'Piperacillin-Tazobactam', tag: '≈ zosyn', route: '/antibiotics' },
  { query: 'cvs', match: 'Critical View of Safety', tag: '≈ cvs', route: '/or/lap-chole' },
  { query: 'tdp', match: 'Torsades de Pointes', tag: '≈ tdp', route: '/im/telemetry' },
] as const;

function SpotlightBentoCard({
  children,
  className,
  interactive,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  interactive: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const spotX = useMotionValue(-300);
  const spotY = useMotionValue(-300);
  const [hovered, setHovered] = useState(false);

  const borderGlow = useMotionTemplate`radial-gradient(200px circle at ${spotX}px ${spotY}px, rgba(20,184,166,0.85), transparent 72%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    spotX.set(e.clientX - rect.left);
    spotY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      ref={ref}
      initial={interactive ? { opacity: 0, y: 14, filter: 'blur(5px)' } : { opacity: 0, y: 10 }}
      whileInView={interactive ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.32, delay, ease: CLINICAL_EASE }}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setHovered(false);
        spotX.set(-300);
        spotY.set(-300);
      }}
      className={cn(
        'relative overflow-hidden rounded-lg bg-[#E4E4E7] p-[1px] dark:bg-[#27272A]',
        className
      )}
    >
      {interactive && (
        <motion.div
          aria-hidden="true"
          style={{ background: borderGlow, opacity: hovered ? 1 : 0 }}
          className="pointer-events-none absolute inset-0 rounded-lg transition-opacity duration-200 print:hidden"
        />
      )}
      <div className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[7px] bg-[#FFFFFF] p-5 dark:bg-[#111113]">
        {children}
      </div>
    </motion.div>
  );
}

export function BentoShowcaseGrid({
  caseCount,
  procedureCount,
  onOpenQuickSearch,
}: {
  caseCount: number;
  procedureCount: number;
  onOpenQuickSearch: () => void;
}) {
  const isFine = useFinePointer();
  const prefersReduced = Boolean(useReducedMotion());
  const interactive = isFine && !prefersReduced;

  // Demo 1: ECG rhythm switcher
  const [miniRhythm, setMiniRhythm] = useState<MiniRhythm>('nsr');

  // Demo 2: 3D Flip + Mock Anki export
  const [cardFlipped, setCardFlipped] = useState(false);
  const [mockSent, setMockSent] = useState(false);

  // Demo 4: Animated ⌘K typing demo
  const [demoIdx, setDemoIdx] = useState(0);
  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setDemoIdx((prev) => (prev + 1) % SEARCH_DEMOS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const activeRhythm = RHYTHM_DATA[miniRhythm];
  const activeSearch = SEARCH_DEMOS[demoIdx] ?? SEARCH_DEMOS[0];

  return (
    <section id="features" className="scroll-mt-20 py-14 sm:py-20">
      <div className="max-w-xl">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
          BUILT FOR REAL CLINICAL WORKFLOWS
        </div>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl dark:text-[#F4F4F5]">
          Interactive clinical modules, not static PDFs.
        </h2>
        <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
          Every tool works offline on hospital floors and prints cleanly to white-coat pocket cards.
        </p>
      </div>

      {/* Asymmetric 12-Col Bento Grid */}
      <div className="mt-8 grid gap-4 md:grid-cols-12">
        {/* Card 1: ECG & Telemetry Live Trace (7 cols) */}
        <SpotlightBentoCard interactive={interactive} delay={0} className="md:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity strokeWidth={1.5} className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6]" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  ECG &amp; Telemetry Engine
                </span>
              </div>

              <div className="flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 dark:border-[#27272A] dark:bg-[#09090B]">
                {(['nsr', 'afib', 'vtach'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    data-testid={`bento-rhythm-${r}`}
                    onClick={() => setMiniRhythm(r)}
                    className={cn(
                      'rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors duration-150',
                      miniRhythm === r
                        ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#09090B]'
                        : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    {RHYTHM_DATA[r].label}
                  </button>
                ))}
              </div>
            </div>

            <h3 className="mt-2.5 text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Deterministic Lead II Simulator &amp; Synced Action Potential
            </h3>
            <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Switch between 12 calibrated rhythms, drag calipers to measure ms/BPM, or inspect Vaughan Williams ion-channel drug shifts live.
            </p>
          </div>

          <div className="mt-4 rounded-md border border-[#27272A] bg-[#09090B] p-3">
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] tabular-nums text-[#A1A1AA]">
              <span>LEAD II · {activeRhythm.label}</span>
              <span className="text-[#14B8A6]">
                HR <AnimatedNumber value={activeRhythm.hr} suffix=" bpm" />
              </span>
            </div>
            <svg viewBox="0 0 260 72" className="h-16 w-full">
              <motion.path
                key={miniRhythm}
                d={activeRhythm.path}
                fill="none"
                stroke="#14B8A6"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: CLINICAL_EASE }}
              />
            </svg>
          </div>
        </SpotlightBentoCard>

        {/* Card 2: Active Recall 3D Flip + AnkiConnect (5 cols) */}
        <SpotlightBentoCard interactive={interactive} delay={0.05} className="md:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Active Recall · AnkiConnect
              </span>
              <button
                type="button"
                data-testid="bento-mock-anki"
                onClick={() => {
                  setMockSent(true);
                  window.setTimeout(() => setMockSent(false), 1800);
                }}
                className={cn(
                  'inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-medium transition-colors duration-150 active:scale-[0.96]',
                  mockSent
                    ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                    : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                )}
              >
                {mockSent ? (
                  <>
                    <AnimatedCheckmark className="h-3 w-3" />
                    <span>Pushed</span>
                  </>
                ) : (
                  <>
                    <Download strokeWidth={1.5} className="h-3 w-3" />
                    <span>Push Cloze</span>
                  </>
                )}
              </button>
            </div>
            <h3 className="mt-2 text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              One-Click Cloze Cards &amp; Micro-Drills
            </h3>
          </div>

          <div className="mt-3">
            <FlipCard3D
              flipped={cardFlipped}
              onClick={() => setCardFlipped((prev) => !prev)}
              className="h-28 cursor-pointer select-none"
              front={
                <div
                  data-testid="bento-flip-card"
                  className="flex h-full flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]"
                >
                  <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Tap card to flip · Pre-OR Cloze
                  </div>
                  <p className="text-xs font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    Mandatory washout between stopping an ACEi and starting Entresto (ARNI)?
                  </p>
                  <span className="font-mono text-[10px] text-[#0F766E] dark:text-[#14B8A6]">
                    Click to reveal →
                  </span>
                </div>
              }
              back={
                <div className="flex h-full flex-col justify-between rounded-md border border-[#0F766E]/40 bg-[#0F766E]/8 p-3 dark:border-[#14B8A6]/40 dark:bg-[#14B8A6]/12">
                  <div className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                    Answer
                  </div>
                  <p className="font-mono text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    36 hours (prevents fatal angioedema)
                  </p>
                  <span className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                    Tap to flip back
                  </span>
                </div>
              }
            />
          </div>
        </SpotlightBentoCard>

        {/* Card 3: @media print Pocket Cards (4 cols) */}
        <SpotlightBentoCard interactive={interactive} delay={0.08} className="md:col-span-4">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              <Printer strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>@media print Ready</span>
            </div>
            <h3 className="mt-2 text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              White-Coat Pocket Cards
            </h3>
            <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Auto-strips dark fills and nav chrome into crisp monochrome US-Letter reference sheets.
            </p>
          </div>

          {/* Crisp Miniature Paper Sheet Preview */}
          <div className="mt-4 rounded border border-[#D4D4D8] bg-[#FFFFFF] p-2.5 font-mono text-[9px] text-[#09090B]">
            <div className="flex justify-between border-b border-[#D4D4D8] pb-1 font-semibold">
              <span>BLADE &amp; BOARDS · PERIOP</span>
              <span className="text-[#52525B]">ZERO-PHI</span>
            </div>
            <div className="mt-1.5 space-y-1 text-[8.5px]">
              <div className="flex justify-between">
                <span>Warfarin</span>
                <span className="font-semibold">HOLD 5d</span>
              </div>
              <div className="flex justify-between">
                <span>SGLT2i (Jardiance)</span>
                <span className="font-semibold">HOLD 3–4d</span>
              </div>
              <div className="flex justify-between">
                <span>Beta-Blockers</span>
                <span className="font-semibold">CONTINUE</span>
              </div>
            </div>
          </div>
        </SpotlightBentoCard>

        {/* Card 4: Instant ⌘K Search Typing Demo (4 cols) */}
        <SpotlightBentoCard interactive={interactive} delay={0.12} className="md:col-span-4">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              <Search strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>Synonym &amp; Brand Index</span>
            </div>
            <h3 className="mt-2 text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Instant ⌘K Clinical Lookup
            </h3>
            <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Type ward shorthand or brand names to jump straight to any drug, strip, or calculator.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenQuickSearch}
            className="mt-4 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 text-left transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:hover:border-[#14B8A6]"
          >
            <div className="flex items-center gap-2 border-b border-[#E4E4E7] pb-1.5 font-mono text-[11px] dark:border-[#27272A]">
              <Search strokeWidth={1.5} className="h-3 w-3 text-[#0F766E] dark:text-[#14B8A6]" />
              <span className="text-[#18181B] dark:text-[#F4F4F5]">{activeSearch.query}</span>
              <span className="h-3 w-[1.5px] animate-pulse bg-[#0F766E] dark:bg-[#14B8A6]" />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate font-medium text-[#18181B] dark:text-[#F4F4F5]">
                {activeSearch.match}
              </span>
              <span className="shrink-0 font-mono text-[9.5px] text-[#0F766E] dark:text-[#14B8A6]">
                {activeSearch.tag}
              </span>
            </div>
          </button>
        </SpotlightBentoCard>

        {/* Card 5: Surgery & OR Prep Crosshair Stats (4 cols) */}
        <SpotlightBentoCard interactive={interactive} delay={0.16} className="md:col-span-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 180 120"
            className="pointer-events-none absolute right-1 bottom-1 h-24 w-36 text-[#18181B] opacity-[0.06] dark:text-[#F4F4F5] dark:opacity-[0.08] print:hidden"
          >
            <line x1="10" y1="60" x2="170" y2="60" stroke="currentColor" strokeDasharray="3 4" />
            <line x1="90" y1="10" x2="90" y2="110" stroke="currentColor" strokeDasharray="3 4" />
            <circle cx="90" cy="60" r="26" fill="none" stroke="currentColor" />
            <text x="98" y="54" fontSize="7" fontFamily="monospace" fill="currentColor">
              X:240 Y:160
            </text>
          </svg>

          <div className="relative z-10">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              <Scissors strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>Pre-Scrub &amp; Wards</span>
            </div>
            <h3 className="mt-2 text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Built for Zero-Signal ORs
            </h3>
            <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Self-hosted typography and Workbox precaching keep every algorithm instant offline.
            </p>
          </div>

          <div className="relative z-10 mt-4 grid grid-cols-3 gap-2 border-t border-[#E4E4E7] pt-3 font-mono tabular-nums dark:border-[#27272A]">
            <div>
              <div className="text-base font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                <AnimatedNumber value={100} suffix="%" />
              </div>
              <div className="text-[9.5px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Offline</div>
            </div>
            <div>
              <div className="text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                <AnimatedNumber value={caseCount} />
              </div>
              <div className="text-[9.5px] uppercase text-[#52525B] dark:text-[#A1A1AA]">Cases</div>
            </div>
            <div>
              <div className="text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                <AnimatedNumber value={procedureCount} />
              </div>
              <div className="text-[9.5px] uppercase text-[#52525B] dark:text-[#A1A1AA]">OR Prep</div>
            </div>
          </div>
        </SpotlightBentoCard>
      </div>
    </section>
  );
}
