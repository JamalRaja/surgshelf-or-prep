import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ClipboardCopy } from 'lucide-react';
import { toast } from 'sonner';
import { SURGERY_TEMPLATES } from '../data/surgeryTemplates';
import { copyTextToClipboard } from '../utils/anki';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { OrMobileSwitcher } from '../components/layout/OrMobileSwitcher';

export default function SurgeryTemplatesPage() {
  const [searchParams] = useSearchParams();
  const highlightedItemId = searchParams.get('item');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightedItemId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId]);

  const handleCopy = async (id: string, title: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(id);
      toast(`Copied ${title}`);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } else {
      toast.error('Clipboard unavailable — select text to copy manually.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <OrMobileSwitcher />

      <PageHeader
        eyebrow="SURGERY · FLOOR ROUNDING DOCUMENTATION"
        title="Surgery Floor Templates"
        subtitle="One-tap zero-PHI templates for POD1–POD3 SOAP post-op checks, Pre-Op H&Ps, and Quick Brief Op-Notes."
        printable
      />

      <div className="space-y-4">
        {SURGERY_TEMPLATES.map((tpl) => {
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
                <div>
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
                  data-testid={`copy-surg-tpl-${tpl.id}`}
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
                      <span>Copy Template</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 font-mono text-[11px] leading-relaxed text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#E4E4E7]">
                {tpl.templateText}
              </pre>

              <ul className="mt-3 space-y-1 border-l-2 border-[#0F766E] pl-2.5 text-xs text-[#52525B] dark:border-[#14B8A6] dark:text-[#A1A1AA]">
                {tpl.attendingTips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <ClinicalFooter lastReviewed="Dec 2026" />
    </div>
  );
}
