import { cn } from '../../lib/cn';

interface ProgressProps {
  value: number;
  className?: string;
  indicatorClassName?: string;
  'aria-label'?: string;
}

export function Progress({
  value,
  className,
  indicatorClassName,
  'aria-label': ariaLabel,
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      className={cn(
        'relative h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-[#27272A]',
        className
      )}
    >
      <div
        className={cn(
          'h-full rounded-full bg-[#0F766E] transition-[width] duration-150 dark:bg-[#14B8A6]',
          indicatorClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
