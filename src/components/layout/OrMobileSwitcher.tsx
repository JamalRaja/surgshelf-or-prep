import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/cn';

const OR_LINKS = [
  { to: '/or', label: 'Pre-Scrub' },
  { to: '/or-survival', label: 'Survival' },
  { to: '/periop-meds', label: 'Periop' },
  { to: '/anesthesia', label: 'Anesthesia' },
] as const;

export function OrMobileSwitcher() {
  const location = useLocation();

  return (
    <nav
      aria-label="Operating Room Switcher"
      data-testid="or-mobile-switcher"
      className="mb-4 flex w-full items-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-0.5 dark:border-[#27272A] dark:bg-[#111113] lg:hidden print:hidden"
    >
      {OR_LINKS.map((item) => {
        const active =
          item.to === '/or'
            ? location.pathname === '/or' || location.pathname.startsWith('/or/')
            : location.pathname.startsWith(item.to);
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
