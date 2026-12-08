import type { ReactNode } from 'react';
import { Printer } from 'lucide-react';
import { cn } from '../../lib/cn';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  printable?: boolean;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  printable = false,
  className,
}: PageHeaderProps) {
  return (
    <>
      {printable && (
        <div
          data-testid="print-pocket-header"
          className="hidden items-baseline justify-between border-b border-[#D4D4D8] pb-2 mb-3 print:flex"
        >
          <span className="text-xs font-semibold tracking-tight text-[#09090B]">
            SurgShelf &amp; OR Prep · {title}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
            Offline Reference · Zero-PHI
          </span>
        </div>
      )}

      <header
        className={cn(
          'flex flex-col justify-between gap-4 border-b border-[#E4E4E7] pb-5 dark:border-[#27272A] sm:flex-row sm:items-end',
          printable && 'print:hidden',
          className
        )}
      >
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            {eyebrow}
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight [text-wrap:balance] text-[#18181B] dark:text-[#F4F4F5]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {subtitle}
            </p>
          )}
        </div>

        {(actions || printable) && (
          <div className="flex shrink-0 items-center gap-2 print:hidden">
            {actions}
            {printable && (
              <button
                type="button"
                data-testid="page-print-btn"
                onClick={() => window.print()}
                aria-label={`Print ${title} pocket card`}
                title={`Print ${title} pocket card`}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
              >
                <Printer strokeWidth={1.5} className="h-4 w-4" />
                <span className="hidden sm:inline">Print</span>
              </button>
            )}
          </div>
        )}
      </header>
    </>
  );
}
