import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import {
  IM_ABX_CATEGORIES,
  IM_ANTIBIOTICS_MATRIX,
  type ImAbxCategory,
} from '../data/imAntibiotics';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { ImMobileSwitcher } from '../components/layout/ImMobileSwitcher';
import { AnkiClozeButton } from '../components/anki/AnkiClozeButton';
import { Kbd } from '../components/ui/kbd';

export default function ImAntibioticsPage() {
  const [searchParams] = useSearchParams();
  const highlightedItemId = searchParams.get('item');

  const [category, setCategory] = useState<ImAbxCategory | 'All'>('All');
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

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return IM_ANTIBIOTICS_MATRIX.filter((row) => {
      if (category !== 'All' && row.category !== category) return false;
      if (!q) return true;
      return `${row.syndrome} ${row.settingTag ?? ''} ${row.category} ${row.likelyPathogens} ${row.firstLine} ${row.pcnAllergyAlt} ${row.pearls} ${row.keywords}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      <ImMobileSwitcher />

      <PageHeader
        eyebrow="INTERNAL MEDICINE · EMPIRIC ANTIMICROBIALS"
        title="Empiric Antibiotics Matrix"
        subtitle="Compact guideline-anchored regimens for CAP, HAP/VAP, UTI/pyelonephritis, cellulitis, SBP, meningitis, and sepsis with one-click Anki cloze pearls."
        printable
      />

      {/* Filter Toolbar */}
      <div className="space-y-2.5 print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...IM_ABX_CATEGORIES] as const).map((cat) => (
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
              data-testid="im-abx-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Filter syndrome, bug, or drug (e.g. "SBP", "Meningitis", "Cefepime")...'
              aria-label="Filter IM empiric antibiotics"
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
            {filteredRows.length} / {IM_ANTIBIOTICS_MATRIX.length} syndromes
          </span>
        </div>
      </div>

      {/* Responsive Matrix Table */}
      <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
        <table
          data-testid="im-abx-table"
          className="w-full min-w-[960px] border-collapse text-left text-xs"
        >
          <thead className="sticky top-0 z-10 border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
            <tr>
              <th className="w-[15%] px-3.5 py-2.5">Syndrome</th>
              <th className="w-[16%] px-3 py-2.5">Likely Pathogens</th>
              <th className="w-[22%] px-3 py-2.5">First-Line Regimen</th>
              <th className="w-[16%] px-3 py-2.5">PCN-Allergy Alt</th>
              <th className="w-[10%] px-3 py-2.5">Duration</th>
              <th className="w-[21%] px-3.5 py-2.5">Pearls &amp; Anki</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
            {filteredRows.map((row) => {
              const isHighlighted = highlightedItemId === row.id;
              return (
                <tr
                  key={row.id}
                  id={row.id}
                  style={{ breakInside: 'avoid' }}
                  className={cn(
                    'transition-colors duration-150',
                    isHighlighted
                      ? 'bg-[#0F766E]/6 dark:bg-[#14B8A6]/10'
                      : 'hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/50'
                  )}
                >
                  <td className="px-3.5 py-3 align-top">
                    <div className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {row.syndrome}
                    </div>
                    {row.settingTag && (
                      <div className="mt-0.5 font-mono text-[10px] text-[#0F766E] dark:text-[#14B8A6]">
                        {row.settingTag}
                      </div>
                    )}
                    <div className="mt-1.5 font-mono text-[9.5px] leading-tight text-[#52525B] dark:text-[#A1A1AA]">
                      {row.guidelineSource} · Reviewed {row.lastReviewed}
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top text-[#52525B] dark:text-[#A1A1AA]">
                    {row.likelyPathogens}
                  </td>

                  <td className="px-3 py-3 align-top font-medium leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {row.firstLine}
                  </td>

                  <td className="px-3 py-3 align-top leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    {row.pcnAllergyAlt}
                  </td>

                  <td className="px-3 py-3 align-top font-mono text-[11px] tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                    {row.duration}
                  </td>

                  <td className="px-3.5 py-3 align-top space-y-2">
                    <p className="leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {row.pearls}
                    </p>
                    <AnkiClozeButton
                      id={row.id}
                      title={row.syndrome}
                      clozeText={row.ankiCloze}
                      extra={`<b>Source:</b> ${row.guidelineSource} (Reviewed ${row.lastReviewed})<br><b>Pearl:</b> ${row.pearls}`}
                      tags={['BladeAndBoards::IM', 'BladeAndBoards::IM::Antibiotics']}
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
