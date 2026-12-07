import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, RotateCcw, Search, X } from 'lucide-react';
import {
  CUTTING_LENGTH_RULES,
  INSTRUMENT_CATEGORIES,
  LOOK_ALIKE_GROUPS,
  NEEDLE_TYPES,
  OR_INSTRUMENTS,
  OR_SUTURES,
  SUTURE_SIZE_SCALE,
  type InstrumentCategory,
  type SutureFilter,
} from '../../data/orSurvival';
import { cn } from '../../lib/cn';
import { Kbd } from '../ui/kbd';
import { Tabs, type TabOption } from '../ui/tabs';
import { InstrumentSilhouette } from './InstrumentSilhouettes';
import { LaparoscopyTab } from './LaparoscopyTab';
import { KnotsAndSterileTab } from './KnotsAndSterileTab';

type OrSurvivalTab = 'instruments' | 'sutures' | 'laparoscopy' | 'knots';

const VALID_TABS: readonly OrSurvivalTab[] = ['instruments', 'sutures', 'laparoscopy', 'knots'];

function parseOrSurvivalTab(raw: string | null): OrSurvivalTab {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as OrSurvivalTab;
  }
  return 'instruments';
}

const SUTURE_FILTERS: readonly SutureFilter[] = [
  'All',
  'Absorbable',
  'Non-Absorbable',
  'Monofilament',
  'Braided',
] as const;

export default function OrSurvivalMode() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = parseOrSurvivalTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  const [quizMode, setQuizMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const [instQuery, setInstQuery] = useState('');
  const [instCategory, setInstCategory] = useState<InstrumentCategory | 'All'>('All');

  const [sutureQuery, setSutureQuery] = useState('');
  const [sutureFilter, setSutureFilter] = useState<SutureFilter>('All');

  const filterInputRef = useRef<HTMLInputElement | null>(null);

  const setActiveTab = (nextTab: OrSurvivalTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleQuizMode = () => {
    setQuizMode((prev) => {
      if (!prev) setRevealedKeys({});
      return !prev;
    });
  };

  // Keyboard shortcut `/` focuses the sticky live-filter input on Instruments & Sutures
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (activeTab !== 'instruments' && activeTab !== 'sutures') return;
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

  // Reset filters & scroll cleanly when deep-linked via Cmd+K
  useEffect(() => {
    if (!highlightedItemId) return;
    if (activeTab === 'instruments') {
      setInstCategory('All');
      setInstQuery('');
    } else if (activeTab === 'sutures') {
      setSutureFilter('All');
      setSutureQuery('');
    }
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId, activeTab]);

  const filteredLookAlikes = useMemo(() => {
    const q = instQuery.trim().toLowerCase();
    return LOOK_ALIKE_GROUPS.filter((g) => {
      if (instCategory !== 'All' && g.category !== instCategory) return false;
      if (!q) return true;
      const hay = [
        g.title,
        g.subtitle,
        ...g.items.map((i) => `${i.name} ${i.keyDifferentiator} ${i.primaryUse} ${i.trap ?? ''}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [instQuery, instCategory]);

  const filteredInstruments = useMemo(() => {
    const q = instQuery.trim().toLowerCase();
    return OR_INSTRUMENTS.filter((inst) => {
      if (instCategory !== 'All' && inst.category !== instCategory) return false;
      if (!q) return true;
      const hay = [
        inst.name,
        inst.category,
        inst.visualTell,
        inst.primaryUse,
        inst.neverUseOn ?? '',
        ...(inst.aliases ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [instQuery, instCategory]);

  const filteredSutures = useMemo(() => {
    const q = sutureQuery.trim().toLowerCase();
    return OR_SUTURES.filter((s) => {
      if (sutureFilter === 'Absorbable' && !s.absorbable) return false;
      if (sutureFilter === 'Non-Absorbable' && s.absorbable) return false;
      if (sutureFilter === 'Monofilament' && s.filament !== 'Monofilament') return false;
      if (sutureFilter === 'Braided' && s.filament !== 'Braided') return false;
      if (!q) return true;
      const hay = [
        s.brand,
        s.generic,
        s.filament,
        s.absorptionTensile,
        s.commonSizes,
        s.bestTissue,
        s.cutLength,
        ...(s.aliases ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [sutureQuery, sutureFilter]);

  const tabOptions: TabOption<OrSurvivalTab>[] = [
    { value: 'instruments', label: 'Instruments', count: OR_INSTRUMENTS.length },
    { value: 'sutures', label: 'Sutures & Cutting', count: OR_SUTURES.length },
    { value: 'laparoscopy', label: 'Laparoscopy' },
    { value: 'knots', label: 'Knots & Sterile' },
  ];

  const revealedCount = Object.values(revealedKeys).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header + Quiz Mode Toggle */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            OFFLINE PRE-SCRUB FIELD MANUAL
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            OR Survival
          </h1>
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Look-alike surgical instruments, suture cutting lengths, 30° laparoscope optics, and knot/sterile field mechanics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {quizMode && revealedCount > 0 && (
            <button
              type="button"
              onClick={() => setRevealedKeys({})}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>Re-hide ({revealedCount})</span>
            </button>
          )}
          <button
            type="button"
            data-testid="or-survival-quiz-toggle"
            aria-pressed={quizMode}
            onClick={handleToggleQuizMode}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150',
              quizMode
                ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]'
            )}
          >
            {quizMode ? (
              <EyeOff strokeWidth={1.5} className="h-3.5 w-3.5" />
            ) : (
              <Eye strokeWidth={1.5} className="h-3.5 w-3.5" />
            )}
            <span>{quizMode ? 'Quiz Mode: ON (Tap to Reveal)' : 'Quiz Mode'}</span>
          </button>
        </div>
      </header>

      {/* Sub-Tabs */}
      <Tabs<OrSurvivalTab>
        options={tabOptions}
        value={activeTab}
        onValueChange={setActiveTab}
        ariaLabel="OR Survival Sections"
      />

      {/* ==================== TAB 1: INSTRUMENTS ==================== */}
      {activeTab === 'instruments' && (
        <div className="space-y-6">
          {/* Sticky Live Filter */}
          <div className="sticky top-14 z-10 -mx-1 bg-[#FAFAFA]/95 px-1 py-2 backdrop-blur-xs dark:bg-[#09090B]/95">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
                />
                <input
                  ref={filterInputRef}
                  type="text"
                  value={instQuery}
                  onChange={(e) => setInstQuery(e.target.value)}
                  placeholder='Filter instruments or traps (e.g. "Kelly", "Metzenbaum", "Kocher", "Castroviejo")...'
                  aria-label="Filter surgical instruments"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-14 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
                />
                {instQuery ? (
                  <button
                    type="button"
                    onClick={() => setInstQuery('')}
                    aria-label="Clear filter"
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
                {filteredInstruments.length} / {OR_INSTRUMENTS.length} instruments
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['All', ...INSTRUMENT_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setInstCategory(cat)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    instCategory === cat
                      ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Top Section: 5 Look-Alike Spotter Cards */}
          {filteredLookAlikes.length > 0 && (
            <section className="space-y-3">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  5 CLASSIC MS3 LOOK-ALIKE TRAPS
                </div>
                <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                  Side-by-Side Look-Alike Spotter
                </h2>
              </div>

              <div className="space-y-3">
                {filteredLookAlikes.map((group) => {
                  const isHighlighted = highlightedItemId === group.id;
                  return (
                    <div
                      key={group.id}
                      id={group.id}
                      className={cn(
                        'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
                        isHighlighted
                          ? 'border-[#0F766E] dark:border-[#14B8A6]'
                          : 'border-[#E4E4E7] dark:border-[#27272A]'
                      )}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                        <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                          {group.title}
                        </h3>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                          {group.subtitle}
                        </span>
                      </div>

                      <div
                        className={cn(
                          'mt-3 grid gap-3',
                          group.items.length === 2 && 'sm:grid-cols-2',
                          group.items.length === 3 && 'md:grid-cols-3',
                          group.items.length === 4 && 'sm:grid-cols-2 lg:grid-cols-4'
                        )}
                      >
                        {group.items.map((item) => {
                          const revealKey = `la-${group.id}-${item.silhouette}`;
                          const masked = quizMode && !revealedKeys[revealKey];
                          return (
                            <div
                              key={item.silhouette}
                              className="flex flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                                    {item.name}
                                  </span>
                                </div>
                                <div className="my-2 flex items-center justify-center rounded border border-[#E4E4E7] bg-[#FFFFFF] py-1.5 dark:border-[#27272A] dark:bg-[#111113]">
                                  <InstrumentSilhouette id={item.silhouette} />
                                </div>

                                <div className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                                  Key Differentiator
                                </div>
                                <button
                                  type="button"
                                  data-testid={`quiz-cell-${revealKey}`}
                                  onClick={() => quizMode && toggleReveal(revealKey)}
                                  className={cn(
                                    'mt-0.5 block w-full text-left text-xs font-medium leading-snug text-[#18181B] dark:text-[#F4F4F5]',
                                    quizMode && 'cursor-pointer rounded',
                                    masked && 'select-none blur-[5px] opacity-60'
                                  )}
                                >
                                  {item.keyDifferentiator}
                                </button>

                                <p className="mt-1.5 text-[11px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                                  {item.primaryUse}
                                </p>
                              </div>

                              {item.trap && (
                                <div className="mt-2 rounded border border-[#DC2626]/35 bg-[#DC2626]/5 px-2 py-1 font-mono text-[10px] font-medium text-[#DC2626] dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10 dark:text-[#EF4444]">
                                  {item.trap}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Bottom Section: Filterable Full Instrument Table */}
          <section className="space-y-3">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                COMPLETE TRAY REFERENCE
              </div>
              <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                Core Instruments, Needle Drivers &amp; Energy Devices
              </h2>
            </div>

            {filteredInstruments.length === 0 ? (
              <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-10 text-center dark:border-[#27272A] dark:bg-[#111113]">
                <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  No instruments match &ldquo;{instQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInstQuery('');
                    setInstCategory('All');
                  }}
                  className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
                <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                      <th className="w-[18%] px-3.5 py-2.5">Instrument</th>
                      <th className="w-[15%] px-3.5 py-2.5">Category</th>
                      <th className="w-[24%] px-3.5 py-2.5">Visual Tell</th>
                      <th className="w-[24%] px-3.5 py-2.5">Primary Use</th>
                      <th className="w-[19%] px-3.5 py-2.5">Never Use On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                    {filteredInstruments.map((inst) => {
                      const revealKey = `inst-tell-${inst.id}`;
                      const masked = quizMode && !revealedKeys[revealKey];
                      return (
                        <tr
                          key={inst.id}
                          id={inst.id}
                          className={cn(
                            highlightedItemId === inst.id &&
                              'bg-[#0F766E]/8 dark:bg-[#14B8A6]/12'
                          )}
                        >
                          <td className="px-3.5 py-3 align-top font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                            {inst.name}
                          </td>
                          <td className="px-3.5 py-3 align-top">
                            <span className="inline-block rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                              {inst.category}
                            </span>
                          </td>
                          <td className="px-3.5 py-3 align-top leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                            <button
                              type="button"
                              onClick={() => quizMode && toggleReveal(revealKey)}
                              className={cn(
                                'text-left',
                                quizMode && 'cursor-pointer rounded',
                                masked && 'select-none blur-[5px] opacity-60'
                              )}
                            >
                              {inst.visualTell}
                            </button>
                          </td>
                          <td className="px-3.5 py-3 align-top leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                            {inst.primaryUse}
                          </td>
                          <td className="px-3.5 py-3 align-top">
                            {inst.neverUseOn ? (
                              <span className="inline-block rounded border border-[#DC2626]/35 bg-[#DC2626]/5 px-2 py-1 font-mono text-[10px] font-medium leading-snug text-[#DC2626] dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10 dark:text-[#EF4444]">
                                {inst.neverUseOn}
                              </span>
                            ) : (
                              <span className="font-mono text-[11px] text-[#A1A1AA] dark:text-[#52525B]">
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 2: SUTURES & CUTTING ==================== */}
      {activeTab === 'sutures' && (
        <div className="space-y-6">
          {/* Pinned Top Strip: Suture Cutting Length Rules */}
          <section
            id="suture-cutting-rules"
            className={cn(
              'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
              highlightedItemId === 'suture-cutting-rules'
                ? 'border-[#0F766E] dark:border-[#14B8A6]'
                : 'border-[#E4E4E7] dark:border-[#27272A]'
            )}
          >
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              DO NOT CUT THE KNOT — TAIL LENGTH RULES
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              Suture Cutting Lengths &amp; Mechanics
            </h2>

            <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {CUTTING_LENGTH_RULES.map((rule) => {
                const revealKey = `cut-${rule.id}`;
                const masked = quizMode && !revealedKeys[revealKey];
                return (
                  <div
                    key={rule.id}
                    id={rule.id}
                    className={cn(
                      'flex flex-col justify-between rounded-md border bg-[#FAFAFA] p-3 dark:bg-[#09090B]',
                      highlightedIdMatches(highlightedItemId, rule.id)
                        ? 'border-[#0F766E] dark:border-[#14B8A6]'
                        : 'border-[#E4E4E7] dark:border-[#27272A]'
                    )}
                  >
                    <div>
                      <div className="text-[11px] font-semibold leading-snug text-[#18181B] dark:text-[#F4F4F5]">
                        {rule.sutureGroup}
                      </div>
                      <button
                        type="button"
                        data-testid={`quiz-cell-${revealKey}`}
                        onClick={() => quizMode && toggleReveal(revealKey)}
                        className={cn(
                          'mt-2 inline-block rounded border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums',
                          rule.tone === 'teal' &&
                            'border-[#0F766E]/40 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6]/40 dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]',
                          rule.tone === 'amber' &&
                            'border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]',
                          rule.tone === 'zinc' &&
                            'border-[#E4E4E7] bg-[#FFFFFF] text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5]',
                          quizMode && 'cursor-pointer',
                          masked && 'select-none blur-[5px] opacity-60'
                        )}
                      >
                        {rule.cutLength}
                      </button>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {rule.rationale}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Sticky Live Filter for Sutures */}
          <div className="sticky top-14 z-10 -mx-1 bg-[#FAFAFA]/95 px-1 py-2 backdrop-blur-xs dark:bg-[#09090B]/95">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
                />
                <input
                  ref={filterInputRef}
                  type="text"
                  value={sutureQuery}
                  onChange={(e) => setSutureQuery(e.target.value)}
                  placeholder='Filter sutures by brand, polymer, or tissue (e.g. "Monocryl", "PDS", "Prolene", "fascia")...'
                  aria-label="Filter surgical sutures"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-14 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
                />
                {sutureQuery ? (
                  <button
                    type="button"
                    onClick={() => setSutureQuery('')}
                    aria-label="Clear filter"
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
                {filteredSutures.length} / {OR_SUTURES.length} sutures
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SUTURE_FILTERS.map((flt) => (
                <button
                  key={flt}
                  type="button"
                  onClick={() => setSutureFilter(flt)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    sutureFilter === flt
                      ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  {flt}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Filterable Suture Matrix */}
          {filteredSutures.length === 0 ? (
            <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-10 text-center dark:border-[#27272A] dark:bg-[#111113]">
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                No sutures match &ldquo;{sutureQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSutureQuery('');
                  setSutureFilter('All');
                }}
                className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    <th className="w-[17%] px-3.5 py-2.5">Name (Brand)</th>
                    <th className="w-[15%] px-3.5 py-2.5">Structure</th>
                    <th className="w-[21%] px-3.5 py-2.5">Absorption / Tensile</th>
                    <th className="w-[13%] px-3.5 py-2.5">Common Sizes</th>
                    <th className="w-[22%] px-3.5 py-2.5">Best Tissue</th>
                    <th className="w-[12%] px-3.5 py-2.5">Cut Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {filteredSutures.map((s) => {
                    const tissueKey = `sut-tissue-${s.id}`;
                    const cutKey = `sut-cut-${s.id}`;
                    const maskTissue = quizMode && !revealedKeys[tissueKey];
                    const maskCut = quizMode && !revealedKeys[cutKey];
                    return (
                      <tr
                        key={s.id}
                        id={s.id}
                        className={cn(
                          highlightedItemId === s.id &&
                            'bg-[#0F766E]/8 dark:bg-[#14B8A6]/12'
                        )}
                      >
                        <td className="px-3.5 py-3 align-top">
                          <div className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                            {s.brand}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                            {s.generic}
                          </div>
                        </td>
                        <td className="px-3.5 py-3 align-top">
                          <div className="flex flex-col items-start gap-1">
                            <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]">
                              {s.absorbable ? 'Absorbable' : 'Non-Absorbable'}
                            </span>
                            <span className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                              {s.filament}
                            </span>
                          </div>
                        </td>
                        <td className="px-3.5 py-3 align-top font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                          {s.absorptionTensile}
                        </td>
                        <td className="px-3.5 py-3 align-top font-mono text-[11px] font-medium tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                          {s.commonSizes}
                        </td>
                        <td className="px-3.5 py-3 align-top leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          <button
                            type="button"
                            onClick={() => quizMode && toggleReveal(tissueKey)}
                            className={cn(
                              'text-left',
                              quizMode && 'cursor-pointer rounded',
                              maskTissue && 'select-none blur-[5px] opacity-60'
                            )}
                          >
                            {s.bestTissue}
                          </button>
                        </td>
                        <td className="px-3.5 py-3 align-top font-mono text-[11px] font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                          <button
                            type="button"
                            onClick={() => quizMode && toggleReveal(cutKey)}
                            className={cn(
                              'text-left',
                              quizMode && 'cursor-pointer rounded',
                              maskCut && 'select-none blur-[5px] opacity-60'
                            )}
                          >
                            {s.cutLength}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Compact Needle & Visual Size Scale Card */}
          <section className="grid gap-4 lg:grid-cols-2">
            {/* Needle Types */}
            <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                NEEDLE GEOMETRY
              </div>
              <h3 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Taper vs. Reverse Cutting Needles
              </h3>
              <div className="mt-3 space-y-2.5">
                {NEEDLE_TYPES.map((n) => (
                  <div
                    key={n.name}
                    className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]"
                  >
                    <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {n.name}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#0F766E] dark:text-[#14B8A6]">
                      {n.profile}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {n.use}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sizing Scale Bar */}
            <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                USP DIAMETER SCALE
              </div>
              <h3 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                More Zeros = Thinner Suture
              </h3>

              <div className="mt-3 overflow-x-auto rounded border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 font-mono text-[11px] font-semibold tabular-nums text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]">
                <div className="flex min-w-[300px] items-center justify-between">
                  <span>2</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span>1</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span>0</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span>2-0</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span>3-0</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span>4-0</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span>5-0</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span>6-0</span>
                  <span className="text-[#A1A1AA]">→</span>
                  <span className="text-[#0F766E] dark:text-[#14B8A6]">7-0</span>
                </div>
              </div>

              <div className="mt-3 divide-y divide-[#E4E4E7] rounded border border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
                {SUTURE_SIZE_SCALE.map((row) => (
                  <div
                    key={row.size}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                  >
                    <span className="font-mono font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                      {row.size}
                    </span>
                    <span className="text-right text-[#52525B] dark:text-[#A1A1AA]">
                      {row.use}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 3: LAPAROSCOPY ==================== */}
      {activeTab === 'laparoscopy' && <LaparoscopyTab highlightedId={highlightedItemId} />}

      {/* ==================== TAB 4: KNOTS & STERILE ==================== */}
      {activeTab === 'knots' && (
        <KnotsAndSterileTab
          highlightedId={highlightedItemId}
          quizMode={quizMode}
          revealedKeys={revealedKeys}
          onToggleReveal={toggleReveal}
        />
      )}
    </div>
  );
}

function highlightedIdMatches(highlightedId: string | null, id: string): boolean {
  return highlightedId === id;
}
