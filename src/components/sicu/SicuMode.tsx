import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronRight, Search, X, Zap } from 'lucide-react';
import {
  ARDSNET_RULES,
  ATLS_SHOCK_CLASSES,
  BIG_FOOTNOTE,
  BIG_MATRIX,
  FAST_HUG_BID,
  SICU_ABBREVIATIONS,
  SICU_ABBREV_CATEGORIES,
  SICU_MEDICATIONS,
  SICU_MED_CLASSES,
  type SicuAbbrevCategory,
  type SicuMedClass,
} from '../../data/sicu';
import { cn } from '../../lib/cn';
import { Kbd } from '../ui/kbd';
import { Tabs, type TabOption } from '../ui/tabs';
import { PageHeader } from '../layout/PageHeader';
import { ClinicalFooter } from '../layout/ClinicalFooter';
import { WardsMobileSwitcher } from '../layout/WardsMobileSwitcher';
import { ScrollProgressRail } from '../motion/MotionPrimitives';
import { SicuCalculators } from './SicuCalculators';

type SicuTab = 'abbrevs' | 'meds' | 'protocols' | 'calculators';

const VALID_TABS: readonly SicuTab[] = ['abbrevs', 'meds', 'protocols', 'calculators'];

function parseSicuTab(raw: string | null): SicuTab {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as SicuTab;
  }
  return 'abbrevs';
}

export default function SicuMode() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = parseSicuTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  const [abbrevQuery, setAbbrevQuery] = useState('');
  const [abbrevCategory, setAbbrevCategory] = useState<SicuAbbrevCategory | 'All'>('All');

  const [medQuery, setMedQuery] = useState('');
  const [medClass, setMedClass] = useState<SicuMedClass | 'All'>('All');

  const [openProtocols, setOpenProtocols] = useState<Record<string, boolean>>({
    fasthug: true,
    ardsnet: false,
    atls: false,
  });

  const filterInputRef = useRef<HTMLInputElement | null>(null);

  const setActiveTab = (nextTab: SicuTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  // Keyboard shortcut `/` focuses the sticky live-filter input on Lines & Abbrevs / SICU Meds
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (activeTab !== 'abbrevs' && activeTab !== 'meds') return;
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

  // Reset category filters & smoothly scroll when deep-linked from Cmd+K to a specific item
  useEffect(() => {
    if (!highlightedItemId) return;
    if (activeTab === 'abbrevs') {
      setAbbrevCategory('All');
      setAbbrevQuery('');
    } else if (activeTab === 'meds') {
      setMedClass('All');
      setMedQuery('');
    } else if (activeTab === 'protocols') {
      if (highlightedItemId === 'proto-fasthug') {
        setOpenProtocols((prev) => ({ ...prev, fasthug: true }));
      } else if (highlightedItemId === 'proto-ardsnet') {
        setOpenProtocols((prev) => ({ ...prev, ardsnet: true }));
      } else if (highlightedItemId === 'proto-atls') {
        setOpenProtocols((prev) => ({ ...prev, atls: true }));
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

  const filteredAbbrevs = useMemo(() => {
    const q = abbrevQuery.trim().toLowerCase();
    return SICU_ABBREVIATIONS.filter((item) => {
      if (abbrevCategory !== 'All' && item.category !== abbrevCategory) return false;
      if (!q) return true;
      const hay = [item.term, item.expansion, item.category, item.pearl, ...(item.aliases ?? [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [abbrevQuery, abbrevCategory]);

  const filteredMeds = useMemo(() => {
    const q = medQuery.trim().toLowerCase();
    return SICU_MEDICATIONS.filter((item) => {
      if (medClass !== 'All' && item.medClass !== medClass) return false;
      if (!q) return true;
      const hay = [item.brand, item.generic, item.medClass, item.pearl, ...(item.aliases ?? [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [medQuery, medClass]);

  const tabOptions: Array<TabOption<SicuTab>> = [
    { value: 'abbrevs', label: 'Lines & Abbrevs', count: SICU_ABBREVIATIONS.length },
    { value: 'meds', label: 'SICU Meds', count: SICU_MEDICATIONS.length },
    { value: 'protocols', label: 'BIG & Protocols' },
    { value: 'calculators', label: 'Calculators', count: 7 },
  ];

  const toggleProtocol = (key: string) =>
    setOpenProtocols((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <ScrollProgressRail />
      <WardsMobileSwitcher />

      {/* Page Header */}
      <PageHeader
        eyebrow="OFFLINE BEDSIDE REFERENCE · PRE-ROUNDS & CROSS-COVER"
        title="SICU Cheatsheet"
        subtitle="Lines, drains, bidirectional brand/generic ICU medications, BIG 1–3 trauma protocols, and zero-latency bedside calculators."
        printable
      />

      {/* 4 Sub-Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        options={tabOptions}
        ariaLabel="SICU Cheatsheet Sections"
      />

      {/* ==================== TAB 1: LINES & ABBREVS ==================== */}
      {activeTab === 'abbrevs' && (
        <div className="space-y-4">
          {/* Sticky Live-Filter Bar */}
          <div className="sticky top-14 z-10 -mx-1 space-y-2.5 bg-[#FAFAFA]/95 px-1 py-2 backdrop-blur-sm dark:bg-[#09090B]/95">
            <div className="relative flex items-center">
              <Search
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]"
              />
              <input
                ref={filterInputRef}
                type="text"
                value={abbrevQuery}
                onChange={(e) => setAbbrevQuery(e.target.value)}
                placeholder='Filter lines, tubes, vent modes, or shorthand (e.g. "Cordis", "EVD", "RSBI")...'
                aria-label="Filter SICU lines and abbreviations"
                className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-16 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
              />
              {abbrevQuery ? (
                <button
                  type="button"
                  onClick={() => setAbbrevQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-2.5 rounded p-0.5 text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                >
                  <X strokeWidth={1.5} className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Kbd className="pointer-events-none absolute right-2.5">/</Kbd>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...SICU_ABBREV_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAbbrevCategory(cat)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    abbrevCategory === cat
                      ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredAbbrevs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-12 text-center dark:border-[#27272A] dark:bg-[#111113]">
              <Search strokeWidth={1.5} className="h-6 w-6 text-[#A1A1AA] dark:text-[#52525B]" />
              <p className="mt-3 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                No lines or abbreviations matched &ldquo;{abbrevQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setAbbrevQuery('');
                  setAbbrevCategory('All');
                }}
                className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] dark:border-[#27272A] dark:text-[#F4F4F5]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
              {filteredAbbrevs.map((item) => {
                const isHighlighted = highlightedItemId === item.id;
                return (
                  <div
                    key={item.id}
                    id={item.id}
                    className={cn(
                      'grid gap-1.5 px-4 py-3 transition-colors duration-150 sm:grid-cols-12 sm:items-baseline sm:gap-4',
                      isHighlighted
                        ? 'border-l-[3px] border-l-[#0F766E] bg-[#0F766E]/[0.05] dark:border-l-[#14B8A6] dark:bg-[#14B8A6]/[0.07]'
                        : 'hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60'
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-2 sm:col-span-3 sm:block">
                      <span className="font-mono text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {item.term}
                      </span>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA] sm:mt-0.5">
                        {item.category}
                      </div>
                    </div>
                    <div className="space-y-0.5 sm:col-span-9">
                      <div className="text-[13px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                        {item.expansion}
                      </div>
                      <p className="text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                        {item.pearl}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: SICU MEDS (BIDIRECTIONAL SEARCH) ==================== */}
      {activeTab === 'meds' && (
        <div className="space-y-4">
          {/* Sticky Live-Filter Bar */}
          <div className="sticky top-14 z-10 -mx-1 space-y-2.5 bg-[#FAFAFA]/95 px-1 py-2 backdrop-blur-sm dark:bg-[#09090B]/95">
            <div className="relative flex items-center">
              <Search
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]"
              />
              <input
                ref={filterInputRef}
                type="text"
                value={medQuery}
                onChange={(e) => setMedQuery(e.target.value)}
                placeholder='Search brand OR generic name (e.g. "Levophed", "norepi", "Zosyn", "Keppra")...'
                aria-label="Search SICU medications by brand or generic name"
                className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-16 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
              />
              {medQuery ? (
                <button
                  type="button"
                  onClick={() => setMedQuery('')}
                  aria-label="Clear medication search"
                  className="absolute right-2.5 rounded p-0.5 text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                >
                  <X strokeWidth={1.5} className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Kbd className="pointer-events-none absolute right-2.5">/</Kbd>
              )}
            </div>

            {/* Drug Class Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...SICU_MED_CLASSES] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setMedClass(cls)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    medClass === cls
                      ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          {filteredMeds.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-12 text-center dark:border-[#27272A] dark:bg-[#111113]">
              <Search strokeWidth={1.5} className="h-6 w-6 text-[#A1A1AA] dark:text-[#52525B]" />
              <p className="mt-3 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                No SICU medications matched &ldquo;{medQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setMedQuery('');
                  setMedClass('All');
                }}
                className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] dark:border-[#27272A] dark:text-[#F4F4F5]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    <th className="px-4 py-2.5">Brand Name</th>
                    <th className="px-4 py-2.5">Generic</th>
                    <th className="px-4 py-2.5">Class</th>
                    <th className="px-4 py-2.5">SICU Bedside Pearl</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] text-xs dark:divide-[#27272A]">
                  {filteredMeds.map((med) => {
                    const isHighlighted = highlightedItemId === med.id;
                    return (
                      <tr
                        key={med.id}
                        id={med.id}
                        className={cn(
                          'transition-colors duration-150',
                          isHighlighted
                            ? 'bg-[#0F766E]/[0.06] dark:bg-[#14B8A6]/[0.08]'
                            : 'hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60'
                        )}
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                          {med.brand}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F766E] dark:text-[#14B8A6]">
                          {med.generic}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                          {med.medClass}
                        </td>
                        <td className="px-4 py-3 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                          {med.pearl}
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

      {/* ==================== TAB 3: BIG 1/2/3 & HIGH-YIELD PROTOCOLS ==================== */}
      {activeTab === 'protocols' && (
        <div className="space-y-6">
          {/* Brain Injury Guidelines (BIG 1, 2, 3) Matrix */}
          <section
            id="big-matrix"
            className={cn(
              'space-y-3 rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
              highlightedItemId === 'big-matrix'
                ? 'border-[#0F766E] dark:border-[#14B8A6]'
                : 'border-[#E4E4E7] dark:border-[#27272A]'
            )}
          >
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                TRAUMATIC INTRACRANIAL HEMORRHAGE TRIAGE
              </div>
              <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                Brain Injury Guidelines (BIG 1, BIG 2, BIG 3)
              </h2>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] dark:border-[#27272A]">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[11px] uppercase tracking-wider dark:border-[#27272A] dark:bg-[#09090B]">
                    <th className="w-[24%] px-3.5 py-2.5 text-[#52525B] dark:text-[#A1A1AA]">
                      Criteria
                    </th>
                    <th className="w-[24%] px-3.5 py-2.5 text-[#059669] dark:text-[#10B981]">
                      BIG 1
                    </th>
                    <th className="w-[24%] px-3.5 py-2.5 text-[#D97706] dark:text-[#F59E0B]">
                      BIG 2
                    </th>
                    <th className="w-[28%] px-3.5 py-2.5 text-[#DC2626] dark:text-[#EF4444]">
                      BIG 3
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {BIG_MATRIX.map((row) => (
                    <tr
                      key={row.criterion}
                      className={cn(
                        row.isManagement &&
                          'bg-[#FAFAFA] font-medium dark:bg-[#18181B]/70'
                      )}
                    >
                      <td className="px-3.5 py-2.5 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                        {row.criterion}
                      </td>
                      <td
                        className={cn(
                          'px-3.5 py-2.5 leading-relaxed',
                          row.isManagement
                            ? 'border-t-2 border-t-[#059669] text-[#18181B] dark:border-t-[#10B981] dark:text-[#F4F4F5]'
                            : 'font-mono text-[11.5px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]'
                        )}
                      >
                        {row.big1}
                      </td>
                      <td
                        className={cn(
                          'px-3.5 py-2.5 leading-relaxed',
                          row.isManagement
                            ? 'border-t-2 border-t-[#D97706] text-[#18181B] dark:border-t-[#F59E0B] dark:text-[#F4F4F5]'
                            : 'font-mono text-[11.5px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]'
                        )}
                      >
                        {row.big2}
                      </td>
                      <td
                        className={cn(
                          'px-3.5 py-2.5 leading-relaxed',
                          row.isManagement
                            ? 'border-t-2 border-t-[#DC2626] text-[#18181B] dark:border-t-[#EF4444] dark:text-[#F4F4F5]'
                            : 'font-mono text-[11.5px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]'
                        )}
                      >
                        {row.big3}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {BIG_FOOTNOTE}
            </p>
          </section>

          {/* Compact Collapsible Protocol Cards Below BIG */}
          <div className="space-y-3">
            {/* 1. FAST HUG BID */}
            <section
              id="proto-fasthug"
              className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]"
            >
              <button
                type="button"
                onClick={() => toggleProtocol('fasthug')}
                className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
              >
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                    FAST HUG BID
                  </span>
                  <span className="ml-2 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    Daily ICU Rounding Checklist
                  </span>
                </div>
                {openProtocols.fasthug ? (
                  <ChevronDown strokeWidth={1.5} className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" />
                ) : (
                  <ChevronRight strokeWidth={1.5} className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" />
                )}
              </button>

              {openProtocols.fasthug && (
                <div className="divide-y divide-[#E4E4E7] border-t border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
                  {FAST_HUG_BID.map((item) => (
                    <div
                      key={`${item.letter}-${item.label}`}
                      className="grid gap-1 px-4 py-2.5 text-xs sm:grid-cols-12 sm:items-baseline sm:gap-3"
                    >
                      <div className="flex items-center gap-2 sm:col-span-3">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[11px] font-semibold text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#14B8A6]">
                          {item.letter}
                        </span>
                        <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                          {item.label}
                        </span>
                      </div>
                      <p className="text-[#52525B] dark:text-[#A1A1AA] sm:col-span-9">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 2. ARDSNet Lung-Protective Ventilation */}
            <section
              id="proto-ardsnet"
              className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]"
            >
              <button
                type="button"
                onClick={() => toggleProtocol('ardsnet')}
                className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
              >
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                    ARDSNet
                  </span>
                  <span className="ml-2 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    Lung-Protective Ventilation Quick-Card
                  </span>
                </div>
                {openProtocols.ardsnet ? (
                  <ChevronDown strokeWidth={1.5} className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" />
                ) : (
                  <ChevronRight strokeWidth={1.5} className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" />
                )}
              </button>

              {openProtocols.ardsnet && (
                <div className="divide-y divide-[#E4E4E7] border-t border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
                  {ARDSNET_RULES.map((rule) => (
                    <div
                      key={rule.parameter}
                      className="grid gap-1 px-4 py-2.5 text-xs sm:grid-cols-12 sm:items-baseline sm:gap-3"
                    >
                      <div className="font-semibold text-[#18181B] dark:text-[#F4F4F5] sm:col-span-3">
                        {rule.parameter}
                      </div>
                      <div className="font-mono font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6] sm:col-span-2">
                        {rule.target}
                      </div>
                      <p className="text-[#52525B] dark:text-[#A1A1AA] sm:col-span-7">
                        {rule.note}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 3. ATLS Hemorrhagic Shock Classes (I-IV) */}
            <section
              id="proto-atls"
              className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]"
            >
              <button
                type="button"
                onClick={() => toggleProtocol('atls')}
                className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
              >
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
                    ATLS
                  </span>
                  <span className="ml-2 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    Hemorrhagic Shock Classes (I–IV)
                  </span>
                </div>
                {openProtocols.atls ? (
                  <ChevronDown strokeWidth={1.5} className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" />
                ) : (
                  <ChevronRight strokeWidth={1.5} className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" />
                )}
              </button>

              {openProtocols.atls && (
                <div className="overflow-x-auto border-t border-[#E4E4E7] dark:border-[#27272A]">
                  <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                        <th className="px-3.5 py-2">Parameter</th>
                        <th className="px-3.5 py-2">Class I</th>
                        <th className="px-3.5 py-2">Class II</th>
                        <th className="px-3.5 py-2 text-[#D97706] dark:text-[#F59E0B]">Class III</th>
                        <th className="px-3.5 py-2 text-[#DC2626] dark:text-[#EF4444]">Class IV</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] font-mono text-[11.5px] tabular-nums dark:divide-[#27272A]">
                      {ATLS_SHOCK_CLASSES.map((row) => (
                        <tr key={row.metric}>
                          <td className="px-3.5 py-2 font-sans text-xs font-medium text-[#18181B] dark:text-[#F4F4F5]">
                            {row.metric}
                          </td>
                          <td className="px-3.5 py-2 text-[#52525B] dark:text-[#A1A1AA]">
                            {row.class1}
                          </td>
                          <td className="px-3.5 py-2 text-[#52525B] dark:text-[#A1A1AA]">
                            {row.class2}
                          </td>
                          <td className="px-3.5 py-2 text-[#18181B] dark:text-[#F4F4F5]">
                            {row.class3}
                          </td>
                          <td className="px-3.5 py-2 font-semibold text-[#DC2626] dark:text-[#EF4444]">
                            {row.class4}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: BEDSIDE CALCULATORS ==================== */}
      {activeTab === 'calculators' && <SicuCalculators highlightedId={highlightedItemId} />}

      {/* Cross-Rotation Link: Internal Medicine ECG & Telemetry */}
      <section className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113] print:hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Zap
              strokeWidth={1.5}
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]"
            />
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Internal Medicine · Cross-Rotation Link
              </div>
              <p className="mt-0.5 text-xs text-[#18181B] dark:text-[#F4F4F5]">
                Managing post-op A-fib, RVR, or suspected ACS? Open the ECG &amp; Telemetry suite.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/im/telemetry?tab=acls&item=acls-postop-afib"
              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
            >
              <span>Post-Op A-Fib</span>
              <ArrowRight strokeWidth={1.5} className="h-3 w-3" />
            </Link>
            <Link
              to="/im/telemetry?tab=stemi-qtc"
              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
            >
              <span>ACS / 12-Lead</span>
              <ArrowRight strokeWidth={1.5} className="h-3 w-3" />
            </Link>
            <Link
              to="/tools/drains"
              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
            >
              <span>Lines &amp; Drains</span>
              <ArrowRight strokeWidth={1.5} className="h-3 w-3" />
            </Link>
            <Link
              to="/surgery/templates"
              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
            >
              <span>Floor Templates</span>
              <ArrowRight strokeWidth={1.5} className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      <ClinicalFooter />
    </div>
  );
}
