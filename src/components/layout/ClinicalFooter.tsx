import { useState } from 'react';
import { MessageSquare, ShieldAlert } from 'lucide-react';
import { cn } from '../../lib/cn';
import { FeedbackModal } from '../feedback/FeedbackModal';

interface ClinicalFooterProps {
  lastReviewed?: string;
  guidelineSource?: string;
  note?: string;
  className?: string;
}

export function ClinicalFooter({
  lastReviewed = 'Dec 2026',
  guidelineSource,
  note = 'Educational reference only. Not a medical device and does not replace clinical judgment, institutional protocols, or attending supervision.',
  className,
}: ClinicalFooterProps) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  return (
    <>
      <footer
        data-testid="clinical-footer"
        className={cn(
          'mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E4E4E7] pt-4 text-[11px] leading-relaxed text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA] sm:flex-row sm:items-center print:mt-4 print:border-[#D4D4D8] print:pt-2.5 print:text-[9.5px]',
          className
        )}
      >
        <p className="flex items-start gap-2 sm:items-center">
          <ShieldAlert
            strokeWidth={1.5}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#52525B] dark:text-[#A1A1AA] sm:mt-0 print:hidden"
          />
          <span>{note}</span>
        </p>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {guidelineSource && (
            <span className="inline-flex items-center rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] print:border-[#D4D4D8] print:bg-[#FFFFFF]">
              Sources: {guidelineSource}
            </span>
          )}

          <span
            data-testid="last-reviewed-badge"
            className="inline-flex shrink-0 items-center rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] print:border-[#D4D4D8] print:bg-[#FFFFFF] print:text-[#52525B]"
          >
            Last reviewed: {lastReviewed}
          </span>

          <button
            type="button"
            data-testid="quick-feedback-trigger"
            onClick={() => setFeedbackOpen(true)}
            className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6] print:hidden"
          >
            <MessageSquare strokeWidth={1.5} className="h-3 w-3" />
            <span>Quick feedback</span>
          </button>
        </div>
      </footer>

      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </>
  );
}
