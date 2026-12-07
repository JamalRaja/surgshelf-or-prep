import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col justify-between gap-4 border-b border-[#E4E4E7] pb-5 dark:border-[#27272A] sm:flex-row sm:items-end',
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

      {actions && <div className="shrink-0">{actions}</div>}
    </header>
  );
}
