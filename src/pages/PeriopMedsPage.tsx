import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  PAUSE_DOAC_ROWS,
  PERIOP_MEDS,
  TIMELINE_FILTERS,
  type PeriopAction,
  type TimelineBucket,
} from '../data/periopMeds';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { OrMobileSwitcher } from '../components/layout/OrMobileSwitcher';
import { HoldOrContinueQuiz } from '../components/periop/HoldOrContinueQuiz';
import { ScrollProgressRail } from '../components/motion/MotionPrimitives';
import { Kbd } from '../components/ui/kbd';
import { Tabs, type TabOption } from '../components/ui/tabs';

type PeriopTab = 'hold-continue' | 'anticoag';

const VALID_TABS: readonly PeriopTab[] = ['hold-continue', 'anticoag'];

function parseTab(raw: string | null): PeriopTab {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as PeriopTab;
  }
  return 'hold-continue';
}

function ActionWindowPill({ action, windowText }: { action: PeriopAction; windowText: string }) {
  if (action === 'hold') {
    return (
      <span className="inline-flex items-center whitespace-nowrap rounded border border-[#DC2626]/30 bg-[#DC2626]/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#DC2626] dark:border-[#EF4444]/30 dark:bg-[#EF4444]/15 dark:text-[#F87171]">
        {windowText}
      </span>
    );
  }
  if (action === 'modify') {
    return (
      <span className="inline-flex items-center whitespace-nowrap rounded border border-[#D97706]/35 bg-[#D97706]/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#D97706] dark:border-[#F59E0B]/35 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]">
        {windowText}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-teal-700 dark:border-teal-500/25 dark:bg-teal-500/10 dark:text-teal-400">
      {windowText}
    </span>
  );
}

export default function PeriopMedsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  const [timelineFilter, setTimelineFilter] = useState<TimelineBucket | 'all'>('all');
  const [actionFilter, setActionFilter] = useState<PeriopAction | 'all'>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const filterInputRef = useRef<HTMLInputElement | null>(null);

  const setActiveTab = (nextTab: PeriopTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  // `/` shortcut focuses search input on Hold vs. Continue tab
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (activeTab !== 'hold-continue') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      filterInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  // Deep-link highlight & auto-expand when jumped from Cmd+K
  useEffect(() => {
    if (!highlightedItemId) return;
    if (activeTab === 'hold-continue') {
      setTimelineFilter('all');
      setActionFilter('all');
      setQuery('');
      setExpandedIds((prev) => ({ ...prev, [highlightedItemId]: true }));
    }
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId, activeTab]);

  const filteredMeds = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PERIOP_MEDS.filter((m) => {
      if (timelineFilter !== 'all' && m.timelineBucket !== timelineFilter) return false;
      if (actionFilter !== 'all' && m.action !== actionFilter) return false;
      if (!q) return true;
      const hay = [
        m.drugClass,
        m.examples,
        m.holdWindow,
        m.rationale,
        m.resumeRule,
        m.attendingPearl,
        m.searchKeywords,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [timelineFilter, actionFilter, query]);

  const hasFilters = timelineFilter !== 'all' || actionFilter !== 'all' || query.trim().length > 0;

  const tabOptions: TabOption<PeriopTab>[] = [
    { value: 'hold-continue', label: 'Hold vs. Continue', count: PERIOP_MEDS.length },
    { value: 'anticoag', label: 'Anticoag & Bridging Matrix' },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <ScrollProgressRail />
      <OrMobileSwitcher />

      <PageHeader
        eyebrow="OPERATING ROOM · PRE-OP CLEARANCE"
        title="Perioperative Meds"
        subtitle="Pre-op countdown hold windows, 2024 AHA/ACC & Multisociety GLP-1/SGLT2i guidance, PAUSE DOAC protocol, and Warfarin/DAPT bridging rules."
        printable
      />

      <Tabs<PeriopTab>
        options={tabOptions}
        value={activeTab}
        onValueChange={setActiveTab}
        ariaLabel="Perioperative Medication Sections"
      />

      {/* ==================== TAB 1: HOLD VS. CONTINUE ==================== */}
      {activeTab === 'hold-continue' && (
        <div className="space-y-4">
          <HoldOrContinueQuiz />

          {/* Countdown + Action Filter Bar + Search */}
          <div className="space-y-3 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-3.5 dark:border-[#27272A] dark:bg-[#111113] print:hidden">
            {/* Row 1: Pre-Op Countdown Filter Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Pre-Op Window:
                </span>
                {TIMELINE_FILTERS.map((tf) => {
                  const active = timelineFilter === tf.id;
                  return (
                    <button
                      key={tf.id}
                      type="button"
                      aria-pressed={active}
                      data-timeline-chip={tf.id}
                      onClick={() => setTimelineFilter(tf.id)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150',
                        active
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      {tf.label}
                    </button>
                  );
                })}
              </div>

              {hasFilters && (
                <button
                  type="button"
                  data-testid="periop-clear-filters"
                  onClick={() => {
                    setTimelineFilter('all');
                    setActionFilter('all');
                    setQuery('');
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[11px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                >
                  <X strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Row 2: Action Pills + Search Input */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'All Actions'],
                    ['hold', 'Hold'],
                    ['modify', 'Modify'],
                    ['continue', 'Continue'],
                  ] as const
                ).map(([act, label]) => {
                  const active = actionFilter === act;
                  return (
                    <button
                      key={act}
                      type="button"
                      aria-pressed={active}
                      data-action-chip={act}
                      onClick={() => setActionFilter(act)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                        active
                          ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1 sm:max-w-sm">
                <Search
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
                />
                <input
                  ref={filterInputRef}
                  type="text"
                  data-testid="periop-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search generic or brand (e.g. "Ozempic", "Eliquis", "Jardiance")...'
                  aria-label="Search perioperative medications"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] pl-9 pr-14 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                  >
                    <X strokeWidth={1.5} className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
                    <Kbd>/</Kbd>
                  </span>
                )}
              </div>
            </div>

            <div className="font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
              {filteredMeds.length} / {PERIOP_MEDS.length} medication classes · Click any row for attending pearl &amp; brand examples
            </div>
          </div>

          {/* Responsive Clinical Table */}
          {filteredMeds.length === 0 ? (
            <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] py-12 text-center dark:border-[#27272A] dark:bg-[#111113]">
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
                No perioperative medications matched your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTimelineFilter('all');
                  setActionFilter('all');
                  setQuery('');
                }}
                className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] dark:border-[#27272A] dark:text-[#F4F4F5]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table
                data-testid="periop-meds-table"
                className="w-full min-w-[740px] border-collapse text-left text-xs"
              >
                <thead className="sticky top-0 z-10 border-b border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]">
                  <tr className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    <th className="w-[26%] px-3.5 py-2.5">Medication Class</th>
                    <th className="w-[16%] px-3 py-2.5">Action &amp; Window</th>
                    <th className="w-[34%] px-3 py-2.5">Key Rationale</th>
                    <th className="w-[24%] px-3.5 py-2.5">Post-Op Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {filteredMeds.map((med) => {
                    const isExpanded = Boolean(expandedIds[med.id]);
                    const isHighlighted = highlightedItemId === med.id;

                    return (
                      <tr
                        key={med.id}
                        id={med.id}
                        data-med-id={med.id}
                        onClick={() =>
                          setExpandedIds((prev) => ({ ...prev, [med.id]: !prev[med.id] }))
                        }
                        className={cn(
                          'cursor-pointer transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60',
                          isHighlighted && 'bg-[#0F766E]/5 dark:bg-[#14B8A6]/10'
                        )}
                      >
                        <td className="px-3.5 py-3 align-top">
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 shrink-0 text-[#52525B] dark:text-[#A1A1AA]">
                              {isExpanded ? (
                                <ChevronDown strokeWidth={1.5} className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronRight strokeWidth={1.5} className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                                {med.drugClass}
                              </div>
                              <div className="mt-0.5 font-mono text-[10.5px] text-[#52525B] dark:text-[#A1A1AA]">
                                {med.examples}
                              </div>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="mt-2.5 ml-5 border-l-2 border-[#0F766E] pl-2.5 dark:border-[#14B8A6]">
                              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                                Attending Pearl
                              </div>
                              <p className="mt-0.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                                {med.attendingPearl}
                              </p>
                            </div>
                          )}
                        </td>

                        <td className="px-3 py-3 align-top">
                          <ActionWindowPill action={med.action} windowText={med.holdWindow} />
                        </td>

                        <td className="px-3 py-3 align-top leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          {med.rationale}
                        </td>

                        <td className="px-3.5 py-3 align-top leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                          {med.resumeRule}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: ANTICOAG & BRIDGING MATRIX ==================== */}
      {activeTab === 'anticoag' && (
        <div className="space-y-6">
          {/* PAUSE Protocol DOAC Table */}
          <section id="pause-protocol-table" className="space-y-2.5">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                PAUSE PROTOCOL · NO HEPARIN BRIDGING
              </div>
              <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                DOAC Perioperative Hold &amp; Resume Matrix
              </h2>
              <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Low/Moderate bleeding risk: lap chole, hernia repair, endoscopy, minor ortho. High bleeding risk: major abdominal/cancer, vascular, spine/neuro, cardiac, or neuraxial anesthesia.
              </p>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                  <tr>
                    <th className="px-3.5 py-2.5">DOAC Agent</th>
                    <th className="px-3 py-2.5">Renal Stratum</th>
                    <th className="px-3 py-2.5 text-[#0F766E] dark:text-[#14B8A6]">
                      Low / Mod Bleed Hold
                    </th>
                    <th className="px-3 py-2.5 text-[#DC2626] dark:text-[#F87171]">
                      High Bleed Hold
                    </th>
                    <th className="px-3 py-2.5">Low / Mod Resume</th>
                    <th className="px-3.5 py-2.5">High Bleed Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {PAUSE_DOAC_ROWS.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3.5 py-3 font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {row.agent}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                        {row.renalStratum}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                        {row.lowModHold}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] font-semibold text-[#DC2626] dark:text-[#F87171]">
                        {row.highHold}
                      </td>
                      <td className="px-3 py-3 text-[#18181B] dark:text-[#F4F4F5]">
                        {row.lowModResume}
                      </td>
                      <td className="px-3.5 py-3 text-[#18181B] dark:text-[#F4F4F5]">
                        {row.highResume}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2 Clinical Callout Cards: Warfarin Bridging & Recent Stents (DAPT) */}
          <section className="grid gap-4 md:grid-cols-2">
            {/* Card 1: Warfarin Bridging (BRIDGE Trial) */}
            <article className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                <ShieldCheck strokeWidth={1.5} className="h-4 w-4" />
                <span>WARFARIN BRIDGING · BRIDGE TRIAL</span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Who Actually Gets Heparin / LMWH Bridging?
              </h3>

              <div className="mt-3 space-y-3 text-xs">
                <div className="rounded border border-[#DC2626]/30 bg-[#DC2626]/5 p-3 dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                    BRIDGE (High Thrombotic Risk Only)
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[#18181B] dark:text-[#F4F4F5]">
                    <li>• Mechanical mitral valve (or older caged-ball/tilting-disc aortic valve)</li>
                    <li>• Recent VTE / DVT / PE within &lt;3 months or severe thrombophilia (APS, Protein C/S)</li>
                    <li>• Non-valvular AFib with CHA2DS2-VASc &ge;7 or stroke/TIA within &lt;3 months</li>
                  </ul>
                </div>

                <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    DO NOT BRIDGE (BRIDGE Trial)
                  </div>
                  <p className="mt-1 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    Low-to-moderate risk AFib (CHA2DS2-VASc &le;4–5 without recent stroke), bileaflet mechanical aortic valve without extra risk factors, or remote VTE (&gt;3–12 months). Bridging increases major bleeding ~3x with zero stroke reduction.
                  </p>
                </div>
              </div>
            </article>

            {/* Card 2: Recent Coronary Stent & DAPT Windows */}
            <article className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                <AlertTriangle strokeWidth={1.5} className="h-4 w-4" />
                <span>CORONARY STENTS &amp; DAPT · AHA / ACC</span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Minimum Elective Surgery Delay After PCI
              </h3>

              <dl className="mt-3 divide-y divide-[#E4E4E7] rounded border border-[#E4E4E7] bg-[#FAFAFA] text-xs dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#09090B]">
                <div className="flex items-baseline justify-between gap-2 px-3 py-2">
                  <dt className="font-medium text-[#18181B] dark:text-[#F4F4F5]">Balloon Angioplasty (POBA)</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">&ge; 14 days</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 px-3 py-2">
                  <dt className="font-medium text-[#18181B] dark:text-[#F4F4F5]">Bare-Metal Stent (BMS)</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#D97706] dark:text-[#F59E0B]">&ge; 30 days</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 px-3 py-2">
                  <dt className="font-medium text-[#18181B] dark:text-[#F4F4F5]">Drug-Eluting Stent (DES · Chronic CAD)</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#DC2626] dark:text-[#F87171]">&ge; 3–6 months</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 px-3 py-2">
                  <dt className="font-medium text-[#18181B] dark:text-[#F4F4F5]">DES after Acute Coronary Syndrome (ACS)</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#DC2626] dark:text-[#F87171]">&ge; 6–12 months</dd>
                </div>
              </dl>

              <p className="mt-3 border-l-2 border-[#0F766E] pl-2.5 text-xs leading-relaxed text-[#52525B] dark:border-[#14B8A6] dark:text-[#A1A1AA]">
                If time-sensitive surgery cannot wait, ALWAYS continue Aspirin 81 mg perioperatively and coordinate P2Y12 interruption directly with Interventional Cardiology.
              </p>
            </article>
          </section>
        </div>
      )}

      <ClinicalFooter guidelineSource="ACC/AHA 2024 · PAUSE · ASA/Multisociety GLP-1" lastReviewed="Dec 2026" />
    </div>
  );
}
