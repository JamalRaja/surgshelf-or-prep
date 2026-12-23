import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import {
  BUG_COLUMNS,
  CLASSIC_ABX_TRAPS,
  EMPIRIC_REGIMENS,
  OR_PROPHYLAXIS_PROCEDURES,
  OR_REDOSING_INTERVALS,
  SPECTRUM_MATRIX,
  type BugKey,
  type CoverageLevel,
} from '../data/antibiotics';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { WardsMobileSwitcher } from '../components/layout/WardsMobileSwitcher';
import { Kbd } from '../components/ui/kbd';
import { Tabs, type TabOption } from '../components/ui/tabs';

type AntibioticsTab = 'spectrum' | 'empiric' | 'prophylaxis';

const VALID_TABS: readonly AntibioticsTab[] = ['spectrum', 'empiric', 'prophylaxis'];

function parseTab(raw: string | null): AntibioticsTab {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as AntibioticsTab;
  }
  return 'spectrum';
}

function CoverageBadge({ level }: { level: CoverageLevel }) {
  if (level === 'full') {
    return (
      <span className="inline-flex items-center justify-center rounded border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-400">
        Full
      </span>
    );
  }
  if (level === 'partial') {
    return (
      <span className="inline-flex items-center justify-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400">
        Partial
      </span>
    );
  }
  return (
    <span
      aria-label="No coverage"
      className="font-mono text-xs text-[#A1A1AA] dark:text-[#52525B]"
    >
      —
    </span>
  );
}

export default function AntibioticsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  const [selectedBugs, setSelectedBugs] = useState<BugKey[]>([]);
  const [spectrumQuery, setSpectrumQuery] = useState('');
  const [expandedAgentIds, setExpandedAgentIds] = useState<Record<string, boolean>>({});

  const [empiricQuery, setEmpiricQuery] = useState('');
  const [trapsOpen, setTrapsOpen] = useState(false);

  const filterInputRef = useRef<HTMLInputElement | null>(null);

  const setActiveTab = (nextTab: AntibioticsTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  // Keyboard shortcut `/` focuses the active search input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (activeTab !== 'spectrum' && activeTab !== 'empiric') return;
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

  // Reset filters, auto-expand agent row, and scroll cleanly when deep-linked via Cmd+K
  useEffect(() => {
    if (!highlightedItemId) return;
    if (activeTab === 'spectrum') {
      setSelectedBugs([]);
      setSpectrumQuery('');
      setExpandedAgentIds((prev) => ({ ...prev, [highlightedItemId]: true }));
    } else if (activeTab === 'empiric') {
      setEmpiricQuery('');
      if (highlightedItemId === 'abx-traps') {
        setTrapsOpen(true);
      }
    }
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId, activeTab]);

  const toggleBug = (bug: BugKey) => {
    setSelectedBugs((prev) =>
      prev.includes(bug) ? prev.filter((b) => b !== bug) : [...prev, bug]
    );
  };

  const toggleAgentRow = (id: string) => {
    setExpandedAgentIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredAgents = useMemo(() => {
    const q = spectrumQuery.trim().toLowerCase();
    return SPECTRUM_MATRIX.filter((agent) => {
      if (selectedBugs.length > 0) {
        const coversAll = selectedBugs.every((bug) => agent.coverage[bug] === 'full');
        if (!coversAll) return false;
      }
      if (!q) return true;
      const hay = [
        agent.name,
        agent.brand,
        agent.drugClass,
        agent.surgicalPearl,
        agent.warningTag ?? '',
        ...(agent.aliases ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [selectedBugs, spectrumQuery]);

  const filteredRegimens = useMemo(() => {
    const q = empiricQuery.trim().toLowerCase();
    if (!q) return EMPIRIC_REGIMENS;
    return EMPIRIC_REGIMENS.filter((reg) => {
      const hay = [
        reg.scenario,
        reg.category,
        reg.keywords,
        reg.firstLine,
        reg.pcnAllergy,
        reg.keyBugs,
        reg.durationOrStopRule,
        reg.attendingPearl,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [empiricQuery]);

  const tabOptions: TabOption<AntibioticsTab>[] = [
    { value: 'spectrum', label: 'Spectrum Matrix', count: SPECTRUM_MATRIX.length },
    { value: 'empiric', label: 'Empiric Regimens', count: EMPIRIC_REGIMENS.length },
    { value: 'prophylaxis', label: 'OR Prophylaxis' },
  ];

  const hasActiveSpectrumFilters = selectedBugs.length > 0 || spectrumQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <WardsMobileSwitcher />

      <PageHeader
        eyebrow="WARDS & ICU · ANTIMICROBIAL STEWARDSHIP"
        title="Surgical Antibiotics"
        subtitle="Multi-organism coverage matrix, empiric surgical regimens, and SCIP intraoperative prophylaxis & redosing rules."
        printable
      />

      <Tabs<AntibioticsTab>
        options={tabOptions}
        value={activeTab}
        onValueChange={setActiveTab}
        ariaLabel="Surgical Antibiotics Sections"
      />

      {/* ==================== TAB 1: SPECTRUM MATRIX ==================== */}
      {activeTab === 'spectrum' && (
        <div className="space-y-4">
          {/* Bug Filter Chips + Search Bar */}
          <div className="space-y-3 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-3.5 dark:border-[#27272A] dark:bg-[#111113] print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Require coverage for:
                </span>
                {BUG_COLUMNS.map((bug) => {
                  const active = selectedBugs.includes(bug.key);
                  return (
                    <button
                      key={bug.key}
                      type="button"
                      aria-pressed={active}
                      data-testid={`bug-filter-${bug.key}`}
                      onClick={() => toggleBug(bug.key)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150',
                        active
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      {bug.label}
                    </button>
                  );
                })}
              </div>

              {hasActiveSpectrumFilters && (
                <button
                  type="button"
                  data-testid="spectrum-clear-filters"
                  onClick={() => {
                    setSelectedBugs([]);
                    setSpectrumQuery('');
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[11px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                >
                  <X strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
                />
                <input
                  ref={filterInputRef}
                  type="text"
                  value={spectrumQuery}
                  onChange={(e) => setSpectrumQuery(e.target.value)}
                  placeholder='Filter agent, brand, or class (e.g. "Zosyn", "Cefepime", "Carbapenem")...'
                  aria-label="Filter surgical antibiotics"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] pl-9 pr-14 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
                />
                {spectrumQuery ? (
                  <button
                    type="button"
                    onClick={() => setSpectrumQuery('')}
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

              <div className="font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                {filteredAgents.length} / {SPECTRUM_MATRIX.length} agents · Click row for pearl
              </div>
            </div>
          </div>

          {/* Responsive Spectrum Table */}
          {filteredAgents.length === 0 ? (
            <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] py-12 text-center dark:border-[#27272A] dark:bg-[#111113]">
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
                No single agent covers all selected organisms simultaneously. Combine a MRSA agent
                (Vancomycin / Linezolid) with an anti-pseudomonal Gram-negative backbone.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedBugs([]);
                  setSpectrumQuery('');
                }}
                className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] dark:border-[#27272A] dark:text-[#F4F4F5]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table
                data-testid="spectrum-matrix-table"
                className="w-full min-w-[720px] border-collapse text-left text-xs"
              >
                <thead className="sticky top-0 z-10 border-b border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]">
                  <tr className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    <th className="px-3.5 py-2.5">Antibiotic / Class</th>
                    {BUG_COLUMNS.map((col) => (
                      <th key={col.key} className="px-2.5 py-2.5 text-center">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {filteredAgents.map((agent) => {
                    const isExpanded = Boolean(expandedAgentIds[agent.id]);
                    const isHighlighted = highlightedItemId === agent.id;

                    return (
                      <tr
                        key={agent.id}
                        id={agent.id}
                        data-agent-id={agent.id}
                        onClick={() => toggleAgentRow(agent.id)}
                        className={cn(
                          'cursor-pointer transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60',
                          isHighlighted && 'bg-[#0F766E]/5 dark:bg-[#14B8A6]/10'
                        )}
                      >
                        <td className="px-3.5 py-2.5 align-top">
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 text-[#52525B] dark:text-[#A1A1AA]">
                              {isExpanded ? (
                                <ChevronDown strokeWidth={1.5} className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronRight strokeWidth={1.5} className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline gap-1.5">
                                <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                                  {agent.name}
                                </span>
                                <span className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                                  ({agent.brand})
                                </span>
                              </div>
                              <div className="mt-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                                {agent.drugClass}
                              </div>

                              {isExpanded && (
                                <div className="mt-2.5 max-w-md space-y-2 border-l-2 border-[#0F766E] pl-2.5 dark:border-[#14B8A6]">
                                  <p className="text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                                    {agent.surgicalPearl}
                                  </p>
                                  {agent.warningTag && (
                                    <span className="inline-flex items-center gap-1 rounded border border-[#DC2626]/30 bg-[#DC2626]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10 dark:text-[#F87171]">
                                      <AlertTriangle strokeWidth={1.5} className="h-3 w-3" />
                                      <span>{agent.warningTag}</span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {BUG_COLUMNS.map((col) => (
                          <td key={col.key} className="px-2.5 py-2.5 text-center align-top">
                            <CoverageBadge level={agent.coverage[col.key]} />
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: EMPIRIC REGIMENS ==================== */}
      {activeTab === 'empiric' && (
        <div className="space-y-4">
          {/* Collapsible 5 Classic Surgical Abx Traps Callout */}
          <section
            id="abx-traps"
            className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]"
          >
            <button
              type="button"
              onClick={() => setTrapsOpen((prev) => !prev)}
              aria-expanded={trapsOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle
                  strokeWidth={1.5}
                  className="h-4 w-4 shrink-0 text-[#DC2626] dark:text-[#EF4444]"
                />
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
                    5 Classic Surgical Abx Traps
                  </span>
                  <span className="ml-2 hidden text-xs text-[#52525B] dark:text-[#A1A1AA] sm:inline">
                    Vanc+Zosyn AKI · Double Anaerobes · Ertapenem/Pseudo · Cefepime/Anaerobes · Dapto/Lung
                  </span>
                </div>
              </div>
              {trapsOpen ? (
                <ChevronDown strokeWidth={1.5} className="h-4 w-4 shrink-0 text-[#52525B] dark:text-[#A1A1AA]" />
              ) : (
                <ChevronRight strokeWidth={1.5} className="h-4 w-4 shrink-0 text-[#52525B] dark:text-[#A1A1AA]" />
              )}
            </button>

            {trapsOpen && (
              <div className="divide-y divide-[#E4E4E7] border-t border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
                {CLASSIC_ABX_TRAPS.map((trap, idx) => (
                  <div key={trap.id} className="flex items-start gap-3 px-4 py-3 text-xs">
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-[#DC2626] dark:text-[#EF4444]">
                      0{idx + 1}
                    </span>
                    <div>
                      <div className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {trap.title}
                      </div>
                      <p className="mt-0.5 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                        {trap.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Search Bar */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
              />
              <input
                ref={filterInputRef}
                type="text"
                value={empiricQuery}
                onChange={(e) => setEmpiricQuery(e.target.value)}
                placeholder='Filter surgical scenario, organism, or drug (e.g. "NSTI", "Open Fracture", "C. diff")...'
                aria-label="Filter empiric surgical regimens"
                className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-14 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
              />
              {empiricQuery ? (
                <button
                  type="button"
                  onClick={() => setEmpiricQuery('')}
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
            <div className="font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
              {filteredRegimens.length} / {EMPIRIC_REGIMENS.length} scenarios
            </div>
          </div>

          {/* 2-Column Scenario Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {filteredRegimens.map((reg) => {
              const isHighlighted = highlightedItemId === reg.id;
              return (
                <article
                  key={reg.id}
                  id={reg.id}
                  className={cn(
                    'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
                    isHighlighted
                      ? 'border-[#0F766E] dark:border-[#14B8A6]'
                      : 'border-[#E4E4E7] dark:border-[#27272A]'
                  )}
                >
                  <div className="space-y-3">
                    <div className="border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                      <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        {reg.category}
                      </div>
                      <h2 className="mt-1 text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                        {reg.scenario}
                      </h2>
                    </div>

                    <dl className="space-y-2.5 text-xs">
                      <div>
                        <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                          First-Line
                        </dt>
                        <dd className="mt-0.5 font-medium leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          {reg.firstLine}
                        </dd>
                      </div>

                      <div>
                        <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D97706] dark:text-[#F59E0B]">
                          Severe PCN Allergy
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          {reg.pcnAllergy}
                        </dd>
                      </div>

                      <div>
                        <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                          Key Organisms
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                          {reg.keyBugs}
                        </dd>
                      </div>

                      <div>
                        <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                          Duration / Stop Rule
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                          {reg.durationOrStopRule}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-3.5 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                    <div className="border-l-2 border-[#0F766E] pl-2.5 dark:border-[#14B8A6]">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                        Attending Pearl
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                        {reg.attendingPearl}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: OR PROPHYLAXIS (SCIP & REDOSING) ==================== */}
      {activeTab === 'prophylaxis' && (
        <div className="space-y-6">
          {/* 3-Stat Header Strip */}
          <section
            id="or-prophylaxis-scip"
            className="grid divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            <div className="p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Pre-Incision Window
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                &le; 60 min
              </div>
              <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                All beta-lactams &amp; Metronidazole (&le;120 min for Vancomycin / Fluoroquinolones).
              </p>
            </div>

            <div className="p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Weight-Based Cefazolin
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                3g <span className="text-sm font-normal text-[#52525B] dark:text-[#A1A1AA]">if &ge;120 kg</span>
              </div>
              <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Standard 2g IV if &lt;120 kg; discontinue &le;24h post-op (never extend for drains).
              </p>
            </div>

            <div className="p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Blood-Loss Redose Trigger
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#DC2626] dark:text-[#EF4444]">
                &gt; 1.5 L EBL
              </div>
              <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Redose prophylaxis intraoperatively anytime EBL exceeds 1,500 mL regardless of time.
              </p>
            </div>
          </section>

          {/* Procedure-Specific Prophylaxis Table */}
          <section className="space-y-2.5">
            <div>
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                Procedure-Specific Prophylaxis (SCIP / ASHP)
              </h2>
              <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Stop all prophylactic antibiotics within 24 hours of skin closure (do not continue solely for JP drains or chest tubes).
              </p>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                  <tr>
                    <th className="px-3.5 py-2.5">Procedure Category</th>
                    <th className="px-3.5 py-2.5">Preferred Regimen</th>
                    <th className="px-3.5 py-2.5">Severe PCN Allergy</th>
                    <th className="px-3.5 py-2.5">Clinical Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {OR_PROPHYLAXIS_PROCEDURES.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3.5 py-3 font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {row.procedure}
                      </td>
                      <td className="px-3.5 py-3 font-medium text-[#0F766E] dark:text-[#14B8A6]">
                        {row.preferred}
                      </td>
                      <td className="px-3.5 py-3 text-[#18181B] dark:text-[#F4F4F5]">
                        {row.pcnAllergy}
                      </td>
                      <td className="px-3.5 py-3 text-[#52525B] dark:text-[#A1A1AA]">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Intraoperative Redosing Intervals Table */}
          <section id="or-redosing-table" className="space-y-2.5">
            <div>
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                Intraoperative Redosing Intervals
              </h2>
              <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Redosing clock starts at the time of preoperative administration (not incision time).
              </p>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                  <tr>
                    <th className="px-3.5 py-2.5">Agent</th>
                    <th className="px-3.5 py-2.5">Standard Adult Dose</th>
                    <th className="px-3.5 py-2.5">Redose Interval</th>
                    <th className="px-3.5 py-2.5">OR Pearl</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {OR_REDOSING_INTERVALS.map((row) => (
                    <tr key={row.agent}>
                      <td className="px-3.5 py-2.5 font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {row.agent}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-[11px] tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                        {row.standardDose}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-[11px] font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                        {row.redoseInterval}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#52525B] dark:text-[#A1A1AA]">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <ClinicalFooter />
    </div>
  );
}
