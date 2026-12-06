import { useEffect, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}

export function CommandDialog({
  open,
  onOpenChange,
  ariaLabel,
  className,
  children,
}: CommandDialogProps) {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#18181B]/45 p-4 pt-[12vh] backdrop-blur-[1px] dark:bg-black/70"
    >
      <div
        className={cn(
          'w-full max-w-xl overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]',
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
