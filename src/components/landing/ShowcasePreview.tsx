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
        className="relative overflow-hidden rounded-xl border border-black/[0.08] bg-[#FFFFFF] dark:border-white/[0.08] dark:bg-[#111113]"
      >
        {/* Centered 1px top-edge teal light beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#0F766E]/45 to-transparent dark:via-teal-400/50 print:hidden"
        />

        {/* Subtle ambient top glow inside card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-28 print:hidden"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 0%, rgba(20, 184, 166, 0.06) 0%, transparent 100%)',
          }}
        />

        {/* Integrated, Borderless Top Header Row */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2 sm:px-6 sm:pt-5">
          <div className="text-left">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              {activeTab === 'telemetry'
                ? 'LEAD II · 25 mm/s · 10 mm/mV'
                : activeTab === 'or-survival'
                  ? 'OR SURVIVAL · LOOK-ALIKE SPOTTER'
                  : 'PRE-OP CLEARANCE · ACC/AHA 2024'}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              {activeTab === 'telemetry'
                ? 'Normal Sinus Rhythm — Live Caliper Strip'
                : activeTab === 'or-survival'
                  ? 'Classic MS3 Instrument & Suture Traps'
                  : 'Countdown Hold Windows & PAUSE Matrix'}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Live preview views"
            className="flex items-center rounded-md border border-black/[0.08] bg-[#FAFAFA] p-0.5 dark:border-white/[0.08] dark:bg-[#09090B]"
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
                      className="absolute inset-0 rounded-[5px] bg-[#FFFFFF] dark:bg-[#18181B]"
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
        <div className="relative z-10 min-h-[220px] px-4 pb-4 pt-2 sm:min-h-[235px] sm:px-6 sm:pb-5">
          {activeTab === 'telemetry' && (
            <motion.div
              key="prev-tele"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: CLINICAL_EASE }}
              className="space-y-3.5"
            >
              {/* Calibrated Dark Monitor Strip */}
              <div className="relative overflow-hidden rounded-md border border-black/[0.08] bg-[#09090B] p-3 dark:border-white/[0.08]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #14B8A6 1px, transparent 1px), linear-gradient(to bottom, #14B8A6 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                />
                <div className="relative z-10 mb-1 flex items-center justify-end gap-3 font-mono text-[10.5px] tabular-nums">
                  <span className="font-semibold text-[#14B8A6]">HR 72 bpm</span>
                  <span className="hidden text-[#A1A1AA] sm:inline">
                    PR 160 · QRS 84 · QTc 412
                  </span>
                </div>
                <svg viewBox="0 0 640 100" className="relative z-10 h-24 w-full sm:h-28">
                  <motion.path
                    d="M0,62 L45,62 Q54,52 63,62 L78,62 L84,72 L94,12 L104,80 L112,62 L134,62 Q148,40 164,62 L225,62 Q234,52 243,62 L258,62 L264,72 L274,12 L284,80 L292,62 L314,62 Q328,40 344,62 L405,62 Q414,52 423,62 L438,62 L444,72 L454,12 L464,80 L472,62 L494,62 Q508,40 524,62 L585,62 Q594,52 603,62 L640,62"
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

              {/* Clean Borderless Inline Metadata Separated by Vertical Hairlines */}
              <div className="flex flex-wrap items-center justify-center gap-y-1.5 divide-x divide-black/[0.08] pt-0.5 font-mono text-[11px] tabular-nums sm:justify-start dark:divide-white/[0.08]">
                <div className="px-3 first:pl-0">
                  <span className="text-[#52525B] dark:text-[#A1A1AA]">Rhythm: </span>
                  <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">Regular</span>
                </div>
                <div className="px-3">
                  <span className="text-[#52525B] dark:text-[#A1A1AA]">Vaughan Wms: </span>
                  <span className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">Synced AP</span>
                </div>
                <div className="px-3">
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
              className="grid gap-3 pt-1 sm:grid-cols-3 text-left text-xs"
            >
              <div className="rounded-md border border-black/[0.06] bg-[#FAFAFA] p-3.5 dark:border-white/[0.06] dark:bg-[#09090B]">
                <div className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                  KELLY vs. CRILE
                </div>
                <p className="mt-1.5 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  Kelly: serrations cover distal 1/2 of jaw.
                </p>
                <p className="mt-1 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  Crile: full-length serrations to the box lock.
                </p>
              </div>
              <div className="rounded-md border border-black/[0.06] bg-[#FAFAFA] p-3.5 dark:border-white/[0.06] dark:bg-[#09090B]">
                <div className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                  METZENBAUM vs. MAYO
                </div>
                <p className="mt-1.5 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  Metz: delicate tissue only.
                </p>
                <p className="mt-1 text-[11px] text-[#DC2626] dark:text-[#F87171]">
                  Never cut sutures with Metz!
                </p>
              </div>
              <div className="rounded-md border border-black/[0.06] bg-[#FAFAFA] p-3.5 dark:border-white/[0.06] dark:bg-[#09090B]">
                <div className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                  CUTTING LENGTHS
                </div>
                <p className="mt-1.5 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  Subcuticular: on the knot.
                </p>
                <p className="mt-1 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  Monofilament deep: 4–6 mm · Silk: 2–3 mm.
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'periop' && (
            <motion.div
              key="prev-periop"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: CLINICAL_EASE }}
              className="divide-y divide-black/[0.06] pt-1 text-left text-xs dark:divide-white/[0.06]"
            >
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
                <div key={row.med} className="flex flex-wrap items-center justify-between gap-2 py-3">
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
                        ? 'border-[#0F766E]/30 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6]/30 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                        : 'border-[#DC2626]/30 bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444]/30 dark:bg-[#EF4444]/15 dark:text-[#F87171]'
                    )}
                  >
                    {row.pill}
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
