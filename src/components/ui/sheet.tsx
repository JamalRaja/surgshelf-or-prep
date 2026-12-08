import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: 'left' | 'bottom';
  ariaLabel: string;
  title?: string;
  testId?: string;
  className?: string;
  children: ReactNode;
}

export function Sheet({
  open,
  onOpenChange,
  side = 'bottom',
  ariaLabel,
  title,
  testId,
  className,
  children,
}: SheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const isBottom = side === 'bottom';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      data-testid={testId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      className={cn(
        'fixed inset-0 z-50 flex bg-[#18181B]/45 backdrop-blur-[1px] dark:bg-black/70',
        isBottom ? 'items-end justify-center' : 'items-stretch justify-start'
      )}
    >
      <div
        className={cn(
          'border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]',
          isBottom
            ? 'animate-sheet-up max-h-[80vh] w-full overflow-y-auto rounded-t-xl border-t px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]'
            : 'animate-sheet-left flex h-full w-[260px] flex-col border-r pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]',
          className
        )}
      >
        {isBottom && (
          <div className="mb-3 flex items-center justify-between border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
            <div className="min-w-0 flex-1 pr-2">
              {title && (
                <h3 className="truncate text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {title}
                </h3>
              )}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close panel"
              className="rounded-md p-1 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
            >
              <X strokeWidth={1.5} className="h-4 w-4" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
