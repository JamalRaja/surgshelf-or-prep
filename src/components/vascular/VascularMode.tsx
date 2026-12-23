import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import {
  VASCULAR_ABBREVIATIONS,
  VASCULAR_ABBREV_CATEGORIES,
  VASCULAR_MEDICATIONS,
  VASCULAR_MED_CLASSES,
  type VascularAbbrevCategory,
  type VascularMedClass,
} from '../../data/vascular';
import { cn } from '../../lib/cn';
import { Kbd } from '../ui/kbd';
import { Tabs, type TabOption } from '../ui/tabs';
import { PageHeader } from '../layout/PageHeader';
import { ClinicalFooter } from '../layout/ClinicalFooter';
import { WardsMobileSwitcher } from '../layout/WardsMobileSwitcher';
import { ScrollProgressRail } from '../motion/MotionPrimitives';
import { VascularRounding } from './VascularRounding';
import { VascularCriteriaAndCalcs } from './VascularCriteriaAndCalcs';

type VascularTab = 'rounding' | 'abbrevs' | 'meds' | 'criteria';

const VALID_TABS: readonly VascularTab[] = ['rounding', 'abbrevs', 'meds', 'criteria'];

function parseVascularTab(raw: string | null): VascularTab {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as VascularTab;
  }
  return 'rounding';
}

export default function VascularMode() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = parseVascularTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  const [abbrevQuery, setAbbrevQuery] = useState('');
  const [abbrevCategory, setAbbrevCategory] = useState<VascularAbbrevCategory | 'All'>('All');

  const [medQuery, setMedQuery] = useState('');
  const [medClass, setMedClass] = useState<VascularMedClass | 'All'>('All');

  const filterInputRef = useRef<HTMLInputElement | null>(null);

  const setActiveTab = (nextTab: VascularTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  // Keyboard shortcut `/` focuses the sticky live-filter input on Abbrevs & Conduits / Vascular Meds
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

  // Reset filters & scroll smoothly when deep-linked from Cmd+K
  useEffect(() => {
    if (!highlightedItemId) return;
    if (activeTab === 'abbrevs') {
      setAbbrevCategory('All');
      setAbbrevQuery('');
    } else if (activeTab === 'meds') {
      setMedClass('All');
      setMedQuery('');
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
    return VASCULAR_ABBREVIATIONS.filter((item) => {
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
    return VASCULAR_MEDICATIONS.filter((med) => {
      if (medClass !== 'All' && med.medClass !== medClass) return false;
      if (!q) return true;
      const hay = [med.brand, med.generic, med.medClass, med.pearl, ...(med.aliases ?? [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [medQuery, medClass]);

  const tabOptions: TabOption<VascularTab>[] = [
    { value: 'rounding', label: 'Rounding & Exam' },
    { value: 'abbrevs', label: 'Abbrevs & Conduits', count: VASCULAR_ABBREVIATIONS.length },
    { value: 'meds', label: 'Vascular Meds', count: VASCULAR_MEDICATIONS.length },
    { value: 'criteria', label: 'Criteria & Calcs', count: 3 },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ScrollProgressRail />
      <WardsMobileSwitcher />

      {/* Header */}
      <PageHeader
        eyebrow="OFFLINE VASCULAR FLOOR & OR REFERENCE"
        title="Vascular Surgery Cheatsheet & Rounding"
        subtitle="Bilateral pulse/Doppler grid, post-op checklists, conduits, drips, Rutherford ALI, EVAR endoleaks, ABI & WIfI."
        printable
      />

      {/* Sub-Tabs */}
      <Tabs<VascularTab>
        options={tabOptions}
        value={activeTab}
        onValueChange={setActiveTab}
        ariaLabel="Vascular Cheatsheet Sections"
      />

      {/* ==================== TAB 1: ROUNDING & EXAM ==================== */}
      {activeTab === 'rounding' && <VascularRounding highlightedId={highlightedItemId} />}

      {/* ==================== TAB 2: ABBREVS & CONDUITS ==================== */}
      {activeTab === 'abbrevs' && (
        <div className="space-y-4">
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
                  value={abbrevQuery}
                  onChange={(e) => setAbbrevQuery(e.target.value)}
                  placeholder='Filter procedures, conduits, or pathology (e.g. "TCAR", "GSV", "May-Thurner")...'
                  aria-label="Filter vascular abbreviations and conduits"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-14 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
                />
                {abbrevQuery ? (
                  <button
                    type="button"
                    onClick={() => setAbbrevQuery('')}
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
                {filteredAbbrevs.length} / {VASCULAR_ABBREVIATIONS.length} terms
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['All', ...VASCULAR_ABBREV_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAbbrevCategory(cat)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    abbrevCategory === cat
                      ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredAbbrevs.length === 0 ? (
            <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-10 text-center dark:border-[#27272A] dark:bg-[#111113]">
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                No vascular terms match &ldquo;{abbrevQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setAbbrevQuery('');
                  setAbbrevCategory('All');
                }}
                className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredAbbrevs.map((item) => {
                const isHighlighted = highlightedItemId === item.id;
                return (
                  <article
                    key={item.id}
                    id={item.id}
                    className={cn(
                      'rounded-md border bg-[#FFFFFF] p-4 transition-colors duration-150 dark:bg-[#111113]',
                      isHighlighted
                        ? 'border-[#0F766E] dark:border-[#14B8A6]'
                        : 'border-[#E4E4E7] dark:border-[#27272A]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                        {item.term}
                      </span>
                      <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                        {item.category}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {item.expansion}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {item.pearl}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: VASCULAR MEDS ==================== */}
      {activeTab === 'meds' && (
        <div className="space-y-4">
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
                  value={medQuery}
                  onChange={(e) => setMedQuery(e.target.value)}
                  placeholder='Search brand or generic (e.g. "Cardene", "Pletal", "Xarelto", "tPA")...'
                  aria-label="Filter vascular medications by brand or generic name"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-14 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
                />
                {medQuery ? (
                  <button
                    type="button"
                    onClick={() => setMedQuery('')}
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
                {filteredMeds.length} / {VASCULAR_MEDICATIONS.length} agents
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['All', ...VASCULAR_MED_CLASSES] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setMedClass(cls)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    medClass === cls
                      ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          {filteredMeds.length === 0 ? (
            <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-10 text-center dark:border-[#27272A] dark:bg-[#111113]">
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                No medications match &ldquo;{medQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setMedQuery('');
                  setMedClass('All');
                }}
                className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    <th className="w-[18%] px-3.5 py-2.5">Brand</th>
                    <th className="w-[20%] px-3.5 py-2.5">Generic</th>
                    <th className="w-[18%] px-3.5 py-2.5">Class</th>
                    <th className="w-[44%] px-3.5 py-2.5">Vascular Rounding Pearl</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {filteredMeds.map((med) => {
                    const isHighlighted = highlightedItemId === med.id;
                    return (
                      <tr
                        key={med.id}
                        id={med.id}
                        className={cn(
                          isHighlighted && 'bg-[#0F766E]/8 dark:bg-[#14B8A6]/12'
                        )}
                      >
                        <td className="px-3.5 py-3 align-top font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                          {med.brand}
                        </td>
                        <td className="px-3.5 py-3 align-top font-mono text-[11.5px] text-[#18181B] dark:text-[#F4F4F5]">
                          {med.generic}
                        </td>
                        <td className="px-3.5 py-3 align-top">
                          <span className="inline-block rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                            {med.medClass}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 align-top leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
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

      {/* ==================== TAB 4: CRITERIA & CALCS ==================== */}
      {activeTab === 'criteria' && (
        <VascularCriteriaAndCalcs highlightedId={highlightedItemId} />
      )}

      <ClinicalFooter />
    </div>
  );
}
