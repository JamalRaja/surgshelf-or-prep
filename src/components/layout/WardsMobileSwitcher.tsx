import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/cn';

const WARDS_LINKS = [
  { to: '/sicu', label: 'SICU' },
  { to: '/vascular', label: 'Vascular' },
  { to: '/antibiotics', label: 'Abx' },
  { to: '/telemetry', label: 'Telemetry' },
] as const;

export function WardsMobileSwitcher() {
  const location = useLocation();

  return (
    <nav
      aria-label="Wards & ICU Switcher"
      data-testid="wards-mobile-switcher"
      className="mb-4 flex w-full items-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-0.5 dark:border-[#27272A] dark:bg-[#111113] lg:hidden print:hidden"
    >
      {WARDS_LINKS.map((item) => {
        const active = location.pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              'flex-1 rounded-[5px] py-1.5 text-center font-mono text-[11px] font-medium transition-colors duration-150',
              active
                ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#09090B]'
                : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
