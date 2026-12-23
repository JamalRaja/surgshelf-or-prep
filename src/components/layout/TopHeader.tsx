import { Clock, Download, Menu, PanelLeftOpen, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CopyLinkButton } from '../common/CopyLinkButton';
import { Kbd } from '../ui/kbd';
import { MagneticButton } from '../motion/MotionPrimitives';
import { cn } from '../../lib/cn';

export interface BreadcrumbCrumb {
  label: string;
  to?: string;
}

interface TopHeaderProps {
  breadcrumbs: BreadcrumbCrumb[];
  directPath: string;
  showTimerToggle: boolean;
  timerEnabled: boolean;
  timerSeconds: number;
  onToggleTimer: () => void;
  onOpenQuickSearch: () => void;
  onOpenAnkiModal: () => void;
  ankiQueueCount: number;
  onOpenMobileMenu: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
}

function formatMMSS(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TopHeader({
  breadcrumbs,
  directPath,
  showTimerToggle,
  timerEnabled,
  timerSeconds,
  onToggleTimer,
  onOpenQuickSearch,
  onOpenAnkiModal,
  ankiQueueCount,
  onOpenMobileMenu,
  sidebarCollapsed,
  onToggleSidebarCollapse,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#E4E4E7] bg-[#FFFFFF]/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm dark:border-[#27272A] dark:bg-[#111113]/95 print:hidden">
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-5">
      {/* Left: Mobile Drawer Trigger + Desktop Expand Trigger (when collapsed) + Breadcrumbs */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:bg-[#18181B] lg:hidden"
        >
          <Menu strokeWidth={1.5} className="h-4 w-4" />
        </button>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            aria-label="Expand sidebar (shortcut: [)"
            title="Expand sidebar ([)"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5] lg:inline-flex"
          >
            <PanelLeftOpen strokeWidth={1.5} className="h-4 w-4" />
          </button>
        )}

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 overflow-hidden text-[13px]"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.label}-${idx}`} className="flex min-w-0 items-center gap-1.5">
                {idx > 0 && (
                  <span className="shrink-0 text-[#A1A1AA] dark:text-[#52525B]">/</span>
                )}
                {crumb.to && !isLast ? (
                  <Link
                    to={crumb.to}
                    className="shrink-0 text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      'truncate',
                      isLast
                        ? 'font-medium text-[#18181B] dark:text-[#F4F4F5]'
                        : 'text-[#52525B] dark:text-[#A1A1AA]'
                    )}
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      {/* Right: Quick Search (Cmd+K), 90s Pace Timer (tabular-nums), Copy Direct Link */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <MagneticButton strength={3}>
          <button
            type="button"
            onClick={onOpenQuickSearch}
            aria-label="Open Quick Search (Cmd+K)"
            className="inline-flex h-8 items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
          >
            <Search strokeWidth={1.5} className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
            <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
          </button>
        </MagneticButton>

        <MagneticButton strength={3}>
          <button
            type="button"
            onClick={onOpenAnkiModal}
            data-testid="header-anki-btn"
            aria-label={`Export ${ankiQueueCount} cards to Anki`}
            title="Export to Anki (AnkiConnect / CSV)"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
          >
            <Download strokeWidth={1.5} className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
            <span className="hidden sm:inline">Anki</span>
            <span className="rounded bg-[#E4E4E7]/80 px-1 py-0.5 font-mono text-[10px] font-semibold leading-none tabular-nums text-[#18181B] dark:bg-[#27272A] dark:text-[#F4F4F5]">
              {ankiQueueCount}
            </span>
          </button>
        </MagneticButton>

        {showTimerToggle && (
          <button
            type="button"
            onClick={onToggleTimer}
            aria-label="Toggle 90-second Shelf pace timer"
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 font-mono text-xs font-medium tabular-nums transition-colors duration-150',
              timerEnabled
                ? timerSeconds <= 20
                  ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444] dark:text-[#EF4444]'
                  : 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:text-[#14B8A6]'
                : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
            )}
          >
            <Clock strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span className="tabular-nums">
              {timerEnabled ? formatMMSS(timerSeconds) : '01:30'}
            </span>
          </button>
        )}

        <CopyLinkButton path={directPath} iconOnly />
      </div>
      </div>
    </header>
  );
}
