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
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              '-mb-px shrink-0 border-b-2 px-3 py-2 text-xs font-medium transition-colors duration-150',
              isActive
                ? 'border-[#0F766E] text-[#18181B] dark:border-[#14B8A6] dark:text-[#F4F4F5]'
                : 'border-transparent text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
            )}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
