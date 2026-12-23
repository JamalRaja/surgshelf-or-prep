import { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/cn';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: Array<TabOption<T>>;
  ariaLabel: string;
  className?: string;
}

export function Tabs<T extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  className,
}: TabsProps<T>) {
  const layoutGroupId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'flex items-center gap-1 overflow-x-auto border-b border-[#E4E4E7] dark:border-[#27272A] print:hidden',
        className
      )}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <motion.button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            whileTap={{ scale: 0.97 }}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              'relative -mb-px shrink-0 px-3 py-2 text-xs font-medium transition-colors duration-150',
              isActive
                ? 'text-[#18181B] dark:text-[#F4F4F5]'
                : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
            )}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                {opt.count}
              </span>
            )}
            {isActive && (
              <motion.span
                layoutId={`tab-underline-${layoutGroupId}`}
                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0F766E] dark:bg-[#14B8A6]"
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
