import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Printer, Scissors, Search, Stethoscope } from 'lucide-react';
import type { RotationId } from '../../utils/rotationState';
import { cn } from '../../lib/cn';

interface MobileBottomDockProps {
  activeRotation: RotationId;
  onOpenQuickSearch: () => void;
}

export function MobileBottomDock({
  activeRotation,
  onOpenQuickSearch,
}: MobileBottomDockProps) {
  const location = useLocation();
  const path = location.pathname;

  const isHome = path === '/';
  const isPocket = path.startsWith('/tools/pocket-cards');
  const isRotationHub = !isHome && !isPocket && !path.startsWith('/about');

  const rotationTarget = activeRotation === 'im' ? '/im/telemetry' : '/shelf';
  const rotationLabel = activeRotation === 'im' ? 'IM' : 'Surgery';
  const RotationIcon = activeRotation === 'im' ? Stethoscope : Scissors;

  return (
    <nav
      aria-label="Mobile Navigation Dock"
      data-testid="mobile-bottom-dock"
      className="fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 pointer-events-none lg:hidden print:hidden"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#E4E4E7]/90 bg-[#FFFFFF]/88 p-1.5 backdrop-blur-md dark:border-[#27272A]/90 dark:bg-[#111113]/88">
        <Link
          to="/"
          aria-current={isHome ? 'page' : undefined}
          className={cn(
            'relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 active:scale-[0.96]',
            isHome
              ? 'text-[#18181B] dark:text-[#F4F4F5]'
              : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
          )}
        >
          {isHome && (
            <motion.span
              layoutId="mobile-dock-active"
              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              className="absolute inset-0 -z-0 rounded-full bg-[#F4F4F5] dark:bg-[#18181B]"
            />
          )}
          <Home
            strokeWidth={1.5}
            className={cn(
              'relative z-10 h-4 w-4',
              isHome ? 'text-[#0F766E] dark:text-[#14B8A6]' : ''
            )}
          />
          <span className="relative z-10">Home</span>
        </Link>

        <Link
          to={rotationTarget}
          aria-current={isRotationHub ? 'page' : undefined}
          className={cn(
            'relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 active:scale-[0.96]',
            isRotationHub
              ? 'text-[#18181B] dark:text-[#F4F4F5]'
              : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
          )}
        >
          {isRotationHub && (
            <motion.span
              layoutId="mobile-dock-active"
              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              className="absolute inset-0 -z-0 rounded-full bg-[#F4F4F5] dark:bg-[#18181B]"
            />
          )}
          <RotationIcon
            strokeWidth={1.5}
            className={cn(
              'relative z-10 h-4 w-4',
              isRotationHub ? 'text-[#0F766E] dark:text-[#14B8A6]' : ''
            )}
          />
          <span className="relative z-10">{rotationLabel}</span>
        </Link>

        <button
          type="button"
          onClick={onOpenQuickSearch}
          data-testid="mobile-dock-search"
          aria-label="Open Quick Search"
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] active:scale-[0.96] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
        >
          <Search strokeWidth={1.5} className="h-4 w-4" />
          <span>Search</span>
        </button>

        <Link
          to="/tools/pocket-cards"
          aria-current={isPocket ? 'page' : undefined}
          className={cn(
            'relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 active:scale-[0.96]',
            isPocket
              ? 'text-[#18181B] dark:text-[#F4F4F5]'
              : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
          )}
        >
          {isPocket && (
            <motion.span
              layoutId="mobile-dock-active"
              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              className="absolute inset-0 -z-0 rounded-full bg-[#F4F4F5] dark:bg-[#18181B]"
            />
          )}
          <Printer
            strokeWidth={1.5}
            className={cn(
              'relative z-10 h-4 w-4',
              isPocket ? 'text-[#0F766E] dark:text-[#14B8A6]' : ''
            )}
          />
          <span className="relative z-10">Cards</span>
        </Link>
      </div>
    </nav>
  );
}
