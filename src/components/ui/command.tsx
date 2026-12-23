import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CLINICAL_EASE } from '../motion/MotionPrimitives';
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

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#09090B]/45 p-4 pt-[12vh] backdrop-blur-sm dark:bg-black/65 print:hidden"
        >
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: CLINICAL_EASE }}
            className={cn(
              'w-full max-w-xl overflow-hidden rounded-lg border border-[#E4E4E7]/90 bg-[#FFFFFF]/92 backdrop-blur-md dark:border-[#27272A]/90 dark:bg-[#111113]/92',
              className
            )}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
