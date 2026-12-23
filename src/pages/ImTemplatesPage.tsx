import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, ClipboardCopy, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { IM_AP_TEMPLATES, MS3_HP_SKELETON } from '../data/imTemplates';
import { copyTextToClipboard } from '../utils/anki';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { ImMobileSwitcher } from '../components/layout/ImMobileSwitcher';
import { Tabs, type TabOption } from '../components/ui/tabs';

type TemplatesTab = 'ap' | 'hp';

function parseTab(raw: string | null): TemplatesTab {
  return raw === 'hp' ? 'hp' : 'ap';
}

export default function ImTemplatesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const setActiveTab = (nextTab: TemplatesTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (!highlightedItemId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId, activeTab]);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return IM_AP_TEMPLATES;
    return IM_AP_TEMPLATES.filter((t) =>
      `${t.title} ${t.shortTitle} ${t.category} ${t.keywords} ${t.oneLiner} ${t.keyMedications.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [query]);

  const handleCopy = async (id: string, title: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(id);
      toast(`Copied ${title} template`);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } else {
      toast.error('Clipboard unavailable — select text to copy manually.');
    }
  };

  const tabOptions: TabOption<TemplatesTab>[] = [
    { value: 'ap', label: 'A&P Floor Templates', count: IM_AP_TEMPLATES.length },
    { value: 'hp', label: 'MS3 Admission H&P Skeleton', count: MS3_HP_SKELETON.length },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <ImMobileSwitcher />

      <PageHeader
        eyebrow="INTERNAL MEDICINE · FLOOR DOCUMENTATION"
        title="Problem-Based A&P Templates"
        subtitle="Zero-PHI clinical Assessment & Plan templates and standard floor orders with one-tap copy, plus an MS3 Admission H&P skeleton."
        printable
      />

      <Tabs<TemplatesTab>
        options={tabOptions}
        value={activeTab}
        onValueChange={setActiveTab}
        ariaLabel="IM Templates Sections"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] print:hidden">
        <span>Need 5 AM drain checks, chest tube troubleshooting, or central/art line removal criteria?</span>
        <Link
          to="/tools/drains"
          className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#0F766E] hover:underline dark:text-[#14B8A6]"
        >
          <span>Lines, Tubes &amp; Drains</span>
          <ArrowRight strokeWidth={1.5} className="h-3 w-3" />
        </Link>
      </div>

      {activeTab === 'ap' && (
        <div className="space-y-4">
          {/* Search bar */}
          <div className="relative print:hidden">
            <Search
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Filter templates or drugs (e.g. "DKA", "Lasix", "Sepsis", "GI Bleed")...'
              aria-label="Filter A&P templates"
              className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-9 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <X strokeWidth={1.5} className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Templates list */}
          <div className="space-y-4">
            {filteredTemplates.map((tpl) => {
              const isCopied = copiedId === tpl.id;
              const isHighlighted = highlightedItemId === tpl.id;
              return (
                <article
                  key={tpl.id}
                  id={tpl.id}
                  style={{ breakInside: 'avoid' }}
                  className={cn(
                    'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
                    isHighlighted
                      ? 'border-[#0F766E] dark:border-[#14B8A6]'
                      : 'border-[#E4E4E7] dark:border-[#27272A]'
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                        {tpl.category}
                      </div>
                      <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                        {tpl.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                        {tpl.oneLiner}
                      </p>
                    </div>

                    <button
                      type="button"
                      data-testid={`copy-template-${tpl.id}`}
                      onClick={() => handleCopy(tpl.id, tpl.shortTitle, tpl.templateText)}
                      className={cn(
                        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] font-medium transition-colors duration-150 print:hidden',
                        isCopied
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]'
                      )}
                    >
                      {isCopied ? (
                        <>
                          <Check strokeWidth={1.75} className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy strokeWidth={1.5} className="h-3.5 w-3.5" />
                          <span>Copy A&amp;P</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Quick Floor Order Highlights */}
                  <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {tpl.floorOrderHighlights.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]"
                      >
                        <span className="mt-0.5 font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                          +
                        </span>
                        <span className="leading-snug">{item}</span>
                      </div>
                    ))}
                  </div>

                  {/* Raw Copyable Note Block */}
                  <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 font-mono text-[11px] leading-relaxed text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#E4E4E7]">
                    {tpl.templateText}
                  </pre>

                  {/* Hidden-Curriculum Pearl */}
                  <div className="mt-3 border-l-2 border-[#0F766E] pl-2.5 dark:border-[#14B8A6]">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      Hidden-Curriculum Pearl
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {tpl.hiddenCurriculumPearl}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'hp' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-4 py-3 text-xs text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
            <span>
              Target <span className="font-mono font-semibold text-[#18181B] dark:text-[#F4F4F5]">~5–6 minutes</span> for a crisp new-admission oral presentation on Internal Medicine rounds.
            </span>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  'hp-skeleton',
                  'MS3 H&P Skeleton',
                  MS3_HP_SKELETON.map((s) => `${s.section} (${s.timeTarget})\n${s.structure}`).join('\n\n')
                )
              }
              className={cn(
                'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] font-medium transition-colors duration-150 print:hidden',
                copiedId === 'hp-skeleton'
                  ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                  : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]'
              )}
            >
              {copiedId === 'hp-skeleton' ? (
                <>
                  <Check strokeWidth={1.75} className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <ClipboardCopy strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>Copy Skeleton</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-3">
            {MS3_HP_SKELETON.map((item) => (
              <article
                key={item.id}
                id={item.id}
                style={{ breakInside: 'avoid' }}
                className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {item.section}
                  </h2>
                  <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    {item.timeTarget}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#18181B] dark:text-[#E4E4E7]">
                  {item.structure}
                </p>
                <div className="mt-2.5 border-l-2 border-[#0F766E] pl-2.5 dark:border-[#14B8A6]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                    Hidden Curriculum
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    {item.hiddenCurriculumTip}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <ClinicalFooter
        guidelineSource="AHA/ACC · ATS/IDSA · KDIGO · ADA · SSC"
        lastReviewed="Dec 2026"
      />
    </div>
  );
}
