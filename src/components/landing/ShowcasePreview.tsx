import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Activity, CalendarClock, ClipboardCheck } from 'lucide-react';
import { CLINICAL_EASE, useFinePointer } from '../motion/MotionPrimitives';
import { cn } from '../../lib/cn';

type PreviewTab = 'telemetry' | 'or-survival' | 'periop';

const PREVIEW_TABS: Array<{ id: PreviewTab; label: string; icon: typeof Activity }> = [
  { id: 'telemetry', label: 'Telemetry', icon: Activity },
  { id: 'or-survival', label: 'OR Survival', icon: ClipboardCheck },
  { id: 'periop', label: 'Periop Meds', icon: CalendarClock },
];

export function ShowcasePreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('telemetry');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isFine = useFinePointer();
  const prefersReduced = Boolean(useReducedMotion());
  const enable3D = isFine && !prefersReduced;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], enable3D ? [12, 0] : [0, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], enable3D ? [0.96, 1] : [1, 1]);

  return (
    <div
      ref={containerRef}
      data-testid="hero-showcase-preview"
      style={enable3D ? { perspective: 1200 } : undefined}
      className="mx-auto mt-10 max-w-4xl sm:mt-14"
    >
      <motion.div
        style={enable3D ? { rotateX, scale, transformOrigin: '50% 0%' } : undefined}
        className="relative overflow-hidden rounded-xl bg-[#0F766E]/30 p-[1px] dark:bg-[#14B8A6]/30"
      >
        {/* Subtle animated Border Beam */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl print:hidden"
          >
            <div
              className="border-beam-runner absolute top-1/2 left-1/2 h-[240%] w-[240%]"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, transparent 322deg, rgba(20,184,166,0.95) 346deg, rgba(94,234,212,0.95) 354deg, transparent 360deg)',
              }}
            />
          </div>
        )}

        {/* Inner Framed App Window */}
        <div className="relative z-10 overflow-hidden rounded-[11px] bg-[#FFFFFF] dark:bg-[#111113]">
          {/* Minimal Clinical Window Chrome + Live Mini-Tab Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[#D4D4D8] bg-[#E4E4E7] dark:border-[#3F3F46] dark:bg-[#27272A]" />
                <span className="h-2.5 w-2.5 rounded-full border border-[#D4D4D8] bg-[#E4E4E7] dark:border-[#3F3F46] dark:bg-[#27272A]" />
                <span className="h-2.5 w-2.5 rounded-full border border-[#D4D4D8] bg-[#E4E4E7] dark:border-[#3F3F46] dark:bg-[#27272A]" />
              </span>
              <span className="ml-1 hidden font-mono text-[10px] text-[#52525B] sm:inline dark:text-[#A1A1AA]">
                blade-and-boards.app · offline-ready
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Live preview views"
              className="flex items-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-0.5 dark:border-[#27272A] dark:bg-[#111113]"
            >
              {PREVIEW_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`preview-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'relative inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors duration-150',
                      active
                        ? 'text-[#18181B] dark:text-[#F4F4F5]'
                        : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="showcase-preview-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-[5px] bg-[#F4F4F5] dark:bg-[#18181B]"
                      />
                    )}
                    <Icon
                      strokeWidth={1.5}
                      className={cn(
                        'relative z-10 h-3 w-3',
                        active ? 'text-[#0F766E] dark:text-[#14B8A6]' : ''
                      )}
                    />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Mini-Views */}
          <div className="min-h-[250px] p-4 sm:min-h-[270px] sm:p-5">
            {activeTab === 'telemetry' && (
              <motion.div
                key="prev-tele"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                className="space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      LEAD II · 25 mm/s · 10 mm/mV
                    </div>
                    <div className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      Normal Sinus Rhythm — Live Caliper Strip
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                    <span className="rounded border border-[#0F766E]/30 bg-[#0F766E]/10 px-2 py-0.5 font-semibold text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]">
                      HR 72 bpm
                    </span>
                    <span className="hidden rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[#52525B] sm:inline dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                      PR 160 · QRS 84 · QTc 412
                    </span>
                  </div>
                </div>

                {/* Calibrated Dark Monitor Mini-Canvas */}
                <div className="relative overflow-hidden rounded-md border border-[#27272A] bg-[#09090B] p-3">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, #14B8A6 1px, transparent 1px), linear-gradient(to bottom, #14B8A6 1px, transparent 1px)',
                      backgroundSize: '20px 20px',
                    }}
                  />
                  <svg viewBox="0 0 640 110" className="relative z-10 h-28 w-full">
                    <motion.path
                      d="M0,68 L45,68 Q54,58 63,68 L78,68 L84,78 L94,16 L104,86 L112,68 L134,68 Q148,46 164,68 L225,68 Q234,58 243,68 L258,68 L264,78 L274,16 L284,86 L292,68 L314,68 Q328,46 344,68 L405,68 Q414,58 423,68 L438,68 L444,78 L454,16 L464,86 L472,68 L494,68 Q508,46 524,68 L585,68 Q594,58 603,68 L640,68"
                      fill="none"
                      stroke="#14B8A6"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.1, ease: CLINICAL_EASE }}
                    />
                  </svg>
                </div>

                <div className="grid grid-cols-3 gap-2 font-mono text-[10.5px]">
                  <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 dark:border-[#27272A] dark:bg-[#09090B]">
                    <span className="text-[#52525B] dark:text-[#A1A1AA]">Rhythm: </span>
                    <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">Regular</span>
                  </div>
                  <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 dark:border-[#27272A] dark:bg-[#09090B]">
                    <span className="text-[#52525B] dark:text-[#A1A1AA]">Vaughan Wms: </span>
                    <span className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">Synced AP</span>
                  </div>
                  <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 dark:border-[#27272A] dark:bg-[#09090B]">
                    <span className="text-[#52525B] dark:text-[#A1A1AA]">12-Lead: </span>
                    <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">STEMI Drill</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'or-survival' && (
              <motion.div
                key="prev-or"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      OR SURVIVAL · LOOK-ALIKE SPOTTER
                    </div>
                    <div className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      Classic MS3 Instrument &amp; Suture Traps
                    </div>
                  </div>
                  <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    QUIZ MODE READY
                  </span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-3 text-left text-xs">
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                      KELLY vs. CRILE
                    </div>
                    <p className="mt-1 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      Kelly: serrations cover distal 1/2 of jaw.
                    </p>
                    <p className="mt-1 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                      Crile: full-length serrations to the box lock.
                    </p>
                  </div>
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                      METZENBAUM vs. MAYO
                    </div>
                    <p className="mt-1 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      Metz: delicate tissue only.
                    </p>
                    <p className="mt-1 text-[11px] text-[#DC2626] dark:text-[#F87171]">
                      Never cut sutures with Metz!
                    </p>
                  </div>
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                      CUTTING LENGTHS
                    </div>
                    <p className="mt-1 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      Subcuticular: on the knot.
                    </p>
                    <p className="mt-1 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                      Monofilament deep: 4–6 mm · Silk: 2–3 mm.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'periop' && (
              <motion.div
                key="prev-periop"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      PRE-OP CLEARANCE · ACC/AHA 2024 &amp; PAUSE
                    </div>
                    <div className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      Countdown Hold Windows &amp; Rapid Quiz
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                    20 CLASSES
                  </span>
                </div>

                <div className="divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-xs dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#09090B]">
                  {[
                    {
                      med: 'SGLT2i (Jardiance / Farxiga)',
                      pill: 'HOLD 3–4d',
                      tone: 'danger',
                      note: 'Prevent perioperative euglycemic DKA',
                    },
                    {
                      med: 'Factor Xa DOACs (Eliquis / Xarelto)',
                      pill: 'HOLD 1–2d',
                      tone: 'danger',
                      note: 'PAUSE: 1d low/mod bleed · 2d high bleed (no bridge)',
                    },
                    {
                      med: 'Beta-Blockers (Metoprolol / Carvedilol)',
                      pill: 'CONTINUE',
                      tone: 'safe',
                      note: 'Always continue chronic therapy on morning of OR',
                    },
                  ].map((row) => (
                    <div key={row.med} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                      <div>
                        <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                          {row.med}
                        </span>
                        <span className="ml-2 hidden text-[11px] text-[#52525B] sm:inline dark:text-[#A1A1AA]">
                          {row.note}
                        </span>
                      </div>
                      <span
                        className={cn(
                          'rounded border px-2 py-0.5 font-mono text-[10px] font-semibold',
                          row.tone === 'safe'
                            ? 'border-[#0F766E]/35 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                            : 'border-[#DC2626]/35 bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444]/35 dark:bg-[#EF4444]/15 dark:text-[#F87171]'
                        )}
                      >
                        {row.pill}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
