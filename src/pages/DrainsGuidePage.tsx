import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Search, X } from 'lucide-react';
import { DRAINS_GUIDE, type DrainMechanism } from '../data/drainsGuide';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { AnkiClozeButton } from '../components/anki/AnkiClozeButton';

const MECHANISMS: readonly (DrainMechanism | 'All')[] = [
  'All',
  'Active Suction',
  'Passive',
  'Pleural / Water Seal',
  'Enteric',
  'Vascular Access',
];

function DrainSchematicSvg({ id }: { id: string }) {
  const stroke = 'currentColor';
  return (
    <svg
      viewBox="0 0 120 56"
      className="h-14 w-28 shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] p-1 text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
      aria-hidden="true"
    >
      {id === 'drain-jp' && (
        <>
          <path d="M12,18 H54 Q66,18 68,28 H76" fill="none" stroke={stroke} strokeWidth={2} />
          <ellipse cx="92" cy="28" rx="16" ry="12" fill="none" stroke="#0F766E" strokeWidth={2} />
          <line x1="88" y1="16" x2="96" y2="16" stroke={stroke} strokeWidth={2} />
          <circle cx="22" cy="18" r="1.3" fill={stroke} />
          <circle cx="30" cy="18" r="1.3" fill={stroke} />
          <circle cx="38" cy="18" r="1.3" fill={stroke} />
        </>
      )}
      {id === 'drain-blake' && (
        <>
          <rect x="10" y="21" width="52" height="14" rx="2" fill="none" stroke="#0F766E" strokeWidth={1.8} />
          <line x1="12" y1="25" x2="60" y2="25" stroke={stroke} strokeWidth={1.2} />
          <line x1="12" y1="31" x2="60" y2="31" stroke={stroke} strokeWidth={1.2} />
          <path d="M62,28 H82" stroke={stroke} strokeWidth={2} />
          <ellipse cx="96" cy="28" rx="13" ry="10" fill="none" stroke="#0F766E" strokeWidth={1.8} />
        </>
      )}
      {id === 'drain-hemovac' && (
        <>
          <path d="M12,28 H62" stroke={stroke} strokeWidth={2} />
          <path d="M68,14 L106,14 L102,22 L106,28 L102,34 L106,42 L68,42 L72,34 L68,28 L72,22 Z" fill="none" stroke="#0F766E" strokeWidth={1.8} />
          <line x1="74" y1="28" x2="100" y2="28" stroke={stroke} strokeWidth={1.2} strokeDasharray="3 2" />
        </>
      )}
      {id === 'drain-penrose' && (
        <>
          <rect x="16" y="20" width="76" height="16" rx="2" fill="none" stroke={stroke} strokeWidth={1.8} />
          <line x1="40" y1="20" x2="40" y2="36" stroke="#0F766E" strokeWidth={1.8} strokeDasharray="3 2" />
          <circle cx="80" cy="28" r="4" fill="none" stroke="#DC2626" strokeWidth={1.8} />
          <line x1="80" y1="24" x2="80" y2="32" stroke="#DC2626" strokeWidth={1.4} />
        </>
      )}
      {id === 'drain-chest-tube' && (
        <>
          <path d="M10,16 H46 V40" fill="none" stroke={stroke} strokeWidth={2} />
          <rect x="38" y="14" width="70" height="32" rx="2" fill="none" stroke={stroke} strokeWidth={1.6} />
          <line x1="62" y1="14" x2="62" y2="46" stroke={stroke} strokeWidth={1.2} />
          <line x1="85" y1="14" x2="85" y2="46" stroke={stroke} strokeWidth={1.2} />
          <rect x="64" y="34" width="19" height="10" fill="#0F766E" fillOpacity="0.3" />
          <circle cx="71" cy="39" r="1.5" fill="#0F766E" />
          <circle cx="76" cy="37" r="1.2" fill="#0F766E" />
          <rect x="87" y="26" width="19" height="18" fill="#0F766E" fillOpacity="0.18" />
        </>
      )}
      {id === 'drain-ng-dobhoff' && (
        <>
          <path d="M16,12 Q32,12 36,28 Q40,44 74,44 H98" fill="none" stroke={stroke} strokeWidth={2} />
          <path d="M22,12 Q28,4 42,8" fill="none" stroke="#0F766E" strokeWidth={1.6} />
          <rect x="94" y="40" width="10" height="8" rx="3" fill="#0F766E" />
        </>
      )}
      {id === 'drain-central-line' && (
        <>
          <line x1="16" y1="14" x2="62" y2="28" stroke={stroke} strokeWidth={2} />
          <line x1="16" y1="28" x2="62" y2="28" stroke="#0F766E" strokeWidth={2} />
          <line x1="16" y1="42" x2="62" y2="28" stroke={stroke} strokeWidth={2} />
          <rect x="58" y="24" width="10" height="8" rx="1" fill="#0F766E" />
          <line x1="68" y1="28" x2="108" y2="28" stroke={stroke} strokeWidth={2.2} />
        </>
      )}
      {id === 'drain-art-line' && (
        <>
          <path d="M10,36 L26,36 L34,14 L42,36 L48,26 L56,36 L108,36" fill="none" stroke="#0F766E" strokeWidth={2} strokeLinejoin="round" />
          <circle cx="48" cy="26" r="2.2" fill="#DC2626" />
          <line x1="10" y1="46" x2="108" y2="46" stroke={stroke} strokeWidth={1} strokeDasharray="3 3" />
        </>
      )}
    </svg>
  );
}

export default function DrainsGuidePage() {
  const [searchParams] = useSearchParams();
  const highlightedItemId = searchParams.get('item');
  const [mechanism, setMechanism] = useState<DrainMechanism | 'All'>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!highlightedItemId) return;
    setMechanism('All');
    setQuery('');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId]);

  const filteredDevices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRAINS_GUIDE.filter((d) => {
      if (mechanism !== 'All' && d.mechanism !== mechanism) return false;
      if (!q) return true;
      return `${d.name} ${d.shortTag} ${d.mechanism} ${d.normalOutput} ${d.redFlagOutput} ${d.removalCriteria} ${d.pearl} ${d.keywords}`
        .toLowerCase()
        .includes(q);
    });
  }, [mechanism, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      <PageHeader
        eyebrow="SHARED TOOLS · SURGERY & IM"
        title="Lines, Tubes & Drains Guide"
        subtitle="5 AM pre-rounding checklist, normal vs. red-flag outputs, chest tube troubleshooting, and removal criteria with schematic references."
        printable
      />

      {/* Filter Toolbar */}
      <div className="space-y-2.5 print:hidden">
        <div className="flex flex-wrap gap-1.5">
          {MECHANISMS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMechanism(m)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                mechanism === m
                  ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                  : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
              )}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="relative max-w-md">
          <Search
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Filter device (e.g. "Chest Tube", "JP", "Penrose", "A-Line")...'
            aria-label="Filter lines, tubes, and drains"
            className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-9 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              <X strokeWidth={1.5} className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Device Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredDevices.map((d) => {
          const isHighlighted = highlightedItemId === d.id;
          return (
            <article
              key={d.id}
              id={d.id}
              data-testid={`drain-card-${d.id}`}
              style={{ breakInside: 'avoid' }}
              className={cn(
                'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
                isHighlighted
                  ? 'border-[#0F766E] dark:border-[#14B8A6]'
                  : 'border-[#E4E4E7] dark:border-[#27272A]'
              )}
            >
              <div className="space-y-3">
                {/* Header + Schematic SVG */}
                <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      {d.mechanism} · {d.shortTag}
                    </div>
                    <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {d.name}
                    </h2>
                    <div className="mt-2">
                      <AnkiClozeButton
                        id={d.id}
                        title={d.name}
                        clozeText={`<b>[Lines & Drains — ${d.name}]</b><br>Removal criteria: {{c1::${d.removalCriteria}}}<br>Key pearl: {{c2::${d.pearl}}}`}
                        extra={`<b>Red Flags:</b> ${d.redFlagOutput}`}
                        tags={['BladeAndBoards::Tools', 'BladeAndBoards::Drains']}
                        label="Cloze"
                      />
                    </div>
                  </div>
                  <DrainSchematicSvg id={d.id} />
                </div>

                {/* 5 AM Checklist */}
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    What to Check at 5 AM
                  </div>
                  <ul className="mt-1 space-y-1 text-xs leading-snug text-[#18181B] dark:text-[#F4F4F5]">
                    {d.checkAt5Am.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>

                {/* Normal vs Red Flag */}
                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      Normal Output
                    </div>
                    <p className="mt-0.5 leading-snug text-[#52525B] dark:text-[#A1A1AA]">
                      {d.normalOutput}
                    </p>
                  </div>
                  <div className="rounded border border-[#DC2626]/30 bg-[#DC2626]/5 p-2.5 dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
                    <div className="flex items-center gap-1 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                      <AlertTriangle strokeWidth={1.5} className="h-3 w-3" />
                      <span>Red Flags</span>
                    </div>
                    <p className="mt-0.5 leading-snug text-[#18181B] dark:text-[#F4F4F5]">
                      {d.redFlagOutput}
                    </p>
                  </div>
                </div>

                {/* Removal Criteria & Pearl */}
                <div className="space-y-1.5 text-xs">
                  <p className="text-[#18181B] dark:text-[#F4F4F5]">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Removal:{' '}
                    </span>
                    {d.removalCriteria}
                  </p>
                  <p className="border-l-2 border-[#0F766E] pl-2.5 leading-relaxed text-[#52525B] dark:border-[#14B8A6] dark:text-[#A1A1AA]">
                    {d.pearl}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <ClinicalFooter lastReviewed="Dec 2026" />
    </div>
  );
}
