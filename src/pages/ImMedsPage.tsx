import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Search, X } from 'lucide-react';
import {
  IM_MEDS_REFERENCE,
  IM_MED_CATEGORIES,
  type ImMedCategory,
} from '../data/imMeds';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { ImMobileSwitcher } from '../components/layout/ImMobileSwitcher';
import { AnkiClozeButton } from '../components/anki/AnkiClozeButton';
import { Kbd } from '../components/ui/kbd';

export default function ImMedsPage() {
  const [searchParams] = useSearchParams();
  const highlightedItemId = searchParams.get('item');

  const [category, setCategory] = useState<ImMedCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!highlightedItemId) return;
    setCategory('All');
    setQuery('');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId]);

  const filteredMeds = useMemo(() => {
    const q = query.trim().toLowerCase();
    return IM_MEDS_REFERENCE.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (!q) return true;
      return `${m.brand} ${m.generic} ${m.category} ${m.drugClass} ${m.holdTriggers} ${m.renalHepaticFlag ?? ''} ${m.bedsidePearl} ${m.keywords}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      <ImMobileSwitcher />

      <PageHeader
        eyebrow="INTERNAL MEDICINE · PHARMACOLOGY & SAFETY"
        title="IM Brand ↔ Generic & Hold Triggers"
        subtitle="Diuretics, GDMT (ARNI, SGLT2i, beta-blockers, MRAs), DOACs, statins, insulins, and antihypertensives with explicit bedside hold thresholds."
        printable
      />

      {/* Filter Toolbar */}
      <div className="space-y-2.5 print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...IM_MED_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                category === cat
                  ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                  : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
            />
            <input
              ref={inputRef}
              type="text"
              data-testid="im-meds-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search brand or generic (e.g. "Entresto", "Lasix", "Lantus", "Eliquis")...'
              aria-label="Search IM medications"
              className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-12 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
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
          <span className="font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
            {filteredMeds.length} / {IM_MEDS_REFERENCE.length} medication classes
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
        <table
          data-testid="im-meds-table"
          className="w-full min-w-[820px] border-collapse text-left text-xs"
        >
          <thead className="sticky top-0 z-10 border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
            <tr>
              <th className="w-[22%] px-3.5 py-2.5">Brand ↔ Generic</th>
              <th className="w-[15%] px-3 py-2.5">Class / Organ Flag</th>
              <th className="w-[30%] px-3 py-2.5 text-[#DC2626] dark:text-[#F87171]">
                Bedside &ldquo;Hold If...&rdquo; Triggers
              </th>
              <th className="w-[33%] px-3.5 py-2.5">Pearl &amp; Anki</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
            {filteredMeds.map((med) => {
              const isHighlighted = highlightedItemId === med.id;
              return (
                <tr
                  key={med.id}
                  id={med.id}
                  style={{ breakInside: 'avoid' }}
                  className={cn(
                    'transition-colors duration-150',
                    isHighlighted
                      ? 'bg-[#0F766E]/6 dark:bg-[#14B8A6]/10'
                      : 'hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/50'
                  )}
                >
                  <td className="px-3.5 py-3 align-top">
                    <div className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                      {med.brand}
                    </div>
                    <div className="mt-0.5 font-mono text-[11.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      {med.generic}
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top space-y-1">
                    <span className="inline-block rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                      {med.drugClass}
                    </span>
                    {med.renalHepaticFlag && (
                      <div className="text-[11px] leading-snug text-[#52525B] dark:text-[#A1A1AA]">
                        {med.renalHepaticFlag}
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-3 align-top">
                    <div className="flex items-start gap-1.5 rounded border border-[#DC2626]/25 bg-[#DC2626]/5 px-2.5 py-1.5 dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
                      <AlertTriangle
                        strokeWidth={1.5}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626] dark:text-[#F87171]"
                      />
                      <span className="leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                        {med.holdTriggers}
                      </span>
                    </div>
                  </td>

                  <td className="px-3.5 py-3 align-top space-y-2">
                    <p className="leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {med.bedsidePearl}
                    </p>
                    <AnkiClozeButton
                      id={med.id}
                      title={`${med.brand} (${med.generic})`}
                      clozeText={med.ankiCloze}
                      extra={`<b>Hold Triggers:</b> ${med.holdTriggers}<br><b>Pearl:</b> ${med.bedsidePearl}`}
                      tags={['BladeAndBoards::IM', 'BladeAndBoards::IM::Meds']}
                      label="Cloze"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ClinicalFooter />
    </div>
  );
}
