import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/cn';

const IM_LINKS = [
  { to: '/im/telemetry', label: 'Telemetry' },
  { to: '/im/arrhythmias', label: 'Arrhythmias' },
  { to: '/im/templates', label: 'Templates' },
  { to: '/im/fluids-lytes', label: 'Fluids' },
  { to: '/im/antibiotics', label: 'Abx' },
  { to: '/im/meds', label: 'Meds' },
  { to: '/im/calculators', label: 'Calcs' },
] as const;

export function ImMobileSwitcher() {
  const location = useLocation();

  return (
    <nav
      aria-label="Internal Medicine Switcher"
      data-testid="im-mobile-switcher"
      className="mb-4 flex w-full items-center gap-0.5 overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-0.5 dark:border-[#27272A] dark:bg-[#111113] lg:hidden print:hidden"
    >
      {IM_LINKS.map((item) => {
        const active =
          item.to === '/im/telemetry'
            ? location.pathname.startsWith('/im/telemetry') ||
              location.pathname.startsWith('/telemetry')
            : location.pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-[5px] px-2.5 py-1.5 text-center font-mono text-[10.5px] font-medium transition-colors duration-150',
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
