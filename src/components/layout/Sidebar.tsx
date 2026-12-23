import {
  Activity,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarClock,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Download,
  Droplets,
  ExternalLink,
  FileText,
  GitBranch,
  HeartPulse,
  Info,
  Moon,
  PanelLeftClose,
  Pill,
  Printer,
  Scissors,
  Stethoscope,
  Sun,
  Syringe,
  X,
  Zap,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { SUGGEST_EDIT_URL } from '../../config';
import type { ThemeMode } from '../../types/clinical';
import { cn } from '../../lib/cn';
import { Sheet } from '../ui/sheet';

interface SidebarProps {
  dueCount: number;
  ankiQueueCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAnkiModal: () => void;
  isOffline: boolean;
  isOfflineReady?: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

function SidebarContent({
  dueCount,
  ankiQueueCount,
  theme,
  onToggleTheme,
  onOpenAnkiModal,
  isOffline,
  isOfflineReady,
  onToggleCollapse,
  onNavigateItem,
  isMobileDrawer,
}: {
  dueCount: number;
  ankiQueueCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAnkiModal: () => void;
  isOffline: boolean;
  isOfflineReady?: boolean;
  onToggleCollapse?: () => void;
  onNavigateItem?: () => void;
  isMobileDrawer?: boolean;
}) {
  const location = useLocation();
  const isOrSurvival = location.pathname.startsWith('/or-survival');
  const isPeriopMeds = location.pathname.startsWith('/periop-meds');
  const isPocketCards = location.pathname.startsWith('/tools/pocket-cards');
  const isDrains = location.pathname.startsWith('/tools/drains');
  const isSurgeryTemplates = location.pathname.startsWith('/surgery/templates');
  const isAnesthesia = location.pathname.startsWith('/anesthesia');
  const isOr =
    !isOrSurvival &&
    (location.pathname === '/or' || location.pathname.startsWith('/or/'));
  const isSicu = location.pathname.startsWith('/sicu');
  const isLinesDrains =
    isSicu && new URLSearchParams(location.search).get('tab') === 'abbrevs';
  const isVascular = location.pathname.startsWith('/vascular');
  const isAntibiotics = location.pathname.startsWith('/antibiotics');
  const isTelemetry =
    location.pathname.startsWith('/im/telemetry') ||
    location.pathname.startsWith('/telemetry');
  const isImArrhythmias = location.pathname.startsWith('/im/arrhythmias');
  const isImTemplates = location.pathname.startsWith('/im/templates');
  const isImFluids = location.pathname.startsWith('/im/fluids-lytes');
  const isImAntibiotics = location.pathname.startsWith('/im/antibiotics');
  const isImMeds = location.pathname.startsWith('/im/meds');
  const isImCalculators = location.pathname.startsWith('/im/calculators');
  const isAnalytics = location.pathname.startsWith('/analytics');
  const isAbout = location.pathname.startsWith('/about');
  const isShelf =
    !isOr &&
    !isOrSurvival &&
    !isPeriopMeds &&
    !isPocketCards &&
    !isDrains &&
    !isSurgeryTemplates &&
    !isAnesthesia &&
    !isSicu &&
    !isVascular &&
    !isAntibiotics &&
    !isTelemetry &&
    !isImArrhythmias &&
    !isImTemplates &&
    !isImFluids &&
    !isImAntibiotics &&
    !isImMeds &&
    !isImCalculators &&
    !isAnalytics &&
    !isAbout;

  const surgeryItems = [
    {
      to: '/',
      label: 'Shelf Algorithms',
      icon: BookOpen,
      active: isShelf,
      badge: null as number | null,
    },
    {
      to: '/analytics',
      label: 'NBME Analytics',
      icon: BarChart3,
      active: isAnalytics,
      badge: dueCount > 0 ? dueCount : null,
    },
    {
      to: '/or',
      label: 'Pre-Scrub OR',
      icon: Scissors,
      active: isOr,
      badge: null as number | null,
    },
    {
      to: '/or-survival',
      label: 'OR Survival',
      icon: ClipboardCheck,
      active: isOrSurvival,
      badge: null as number | null,
    },
    {
      to: '/anesthesia',
      label: 'Anesthesia',
      icon: Syringe,
      active: isAnesthesia,
      badge: null as number | null,
    },
    {
      to: '/sicu',
      label: 'SICU Cheatsheet',
      icon: HeartPulse,
      active: isSicu && !isLinesDrains,
      badge: null as number | null,
    },
    {
      to: '/vascular',
      label: 'Vascular',
      icon: Activity,
      active: isVascular,
      badge: null as number | null,
    },
    {
      to: '/antibiotics',
      label: 'Surgical Antibiotics',
      icon: Pill,
      active: isAntibiotics,
      badge: null as number | null,
    },
    {
      to: '/surgery/templates',
      label: 'Floor Templates',
      icon: FileText,
      active: isSurgeryTemplates,
      badge: null as number | null,
    },
  ];

  const internalMedItems = [
    {
      to: '/im/telemetry',
      label: 'ECG & Telemetry',
      icon: Zap,
      active: isTelemetry,
      badge: null as number | null,
    },
    {
      to: '/im/arrhythmias',
      label: 'Arrhythmia Flowcharts',
      icon: GitBranch,
      active: isImArrhythmias,
      badge: null as number | null,
    },
    {
      to: '/im/templates',
      label: 'A&P Templates',
      icon: FileText,
      active: isImTemplates,
      badge: null as number | null,
    },
    {
      to: '/im/fluids-lytes',
      label: 'Fluids & Lytes',
      icon: Droplets,
      active: isImFluids,
      badge: null as number | null,
    },
    {
      to: '/im/antibiotics',
      label: 'Empiric Antibiotics',
      icon: Pill,
      active: isImAntibiotics,
      badge: null as number | null,
    },
    {
      to: '/im/meds',
      label: 'IM Meds & Holds',
      icon: HeartPulse,
      active: isImMeds,
      badge: null as number | null,
    },
    {
      to: '/im/calculators',
      label: 'IM Calculators',
      icon: Calculator,
      active: isImCalculators,
      badge: null as number | null,
    },
  ];

  const toolsItems = [
    {
      to: '/periop-meds',
      label: 'Periop Meds',
      icon: CalendarClock,
      active: isPeriopMeds,
      badge: null as number | null,
    },
    {
      to: '/tools/drains',
      label: 'Lines & Drains',
      icon: Stethoscope,
      active: isDrains || isLinesDrains,
      badge: null as number | null,
    },
    {
      to: '/tools/pocket-cards',
      label: 'Pocket Cards',
      icon: Printer,
      active: isPocketCards,
      badge: null as number | null,
    },
  ];

  const handleSyncClick = () => {
    if (isOffline) {
      toast('Offline mode active', {
        description: 'All progress is stored locally in blade_boards_state_v1 and ready offline.',
      });
    } else {
      toast('Local workspace synced', {
        description: 'Progress, error tags, and Anki queue are persisted automatically on this device.',
      });
    }
  };

  return (
    <div className="flex h-full flex-col justify-between bg-[#FFFFFF] dark:bg-[#111113]">
      {/* Top Wordmark + Collapse Button + Primary Navigation */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E4E4E7] px-4 dark:border-[#27272A]">
          <Link
            to="/"
            onClick={onNavigateItem}
            className="flex items-baseline gap-2 focus:outline-none"
          >
            <span className="text-[15px] font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              Blade &amp; Boards
            </span>
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onNavigateItem}
              aria-label="Close navigation menu"
              className="rounded-md p-1 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          ) : (
            onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar (shortcut: [)"
                title="Collapse sidebar ([)"
                className="rounded-md p-1 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
              >
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )
          )}
        </div>

        <nav aria-label="Primary Navigation" className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2.5">
          <div className="px-2.5 pb-1.5 pt-2 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Surgery
          </div>
          {surgeryItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigateItem}
                className={cn(
                  'flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
                  item.active
                    ? 'bg-[#F4F4F5] text-[#18181B] dark:bg-[#18181B] dark:text-[#F4F4F5]'
                    : 'text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60 dark:hover:text-[#F4F4F5]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    strokeWidth={1.5}
                    className={cn(
                      'h-4 w-4',
                      item.active
                        ? 'text-[#0F766E] dark:text-[#14B8A6]'
                        : 'text-[#52525B] dark:text-[#A1A1AA]'
                    )}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge !== null && (
                  <span
                    title="Due for review"
                    className="rounded border border-[#E4E4E7] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#D97706] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F59E0B]"
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="px-2.5 pb-1.5 pt-3.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Internal Medicine
          </div>
          {internalMedItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigateItem}
                className={cn(
                  'flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
                  item.active
                    ? 'bg-[#F4F4F5] text-[#18181B] dark:bg-[#18181B] dark:text-[#F4F4F5]'
                    : 'text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60 dark:hover:text-[#F4F4F5]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    strokeWidth={1.5}
                    className={cn(
                      'h-4 w-4',
                      item.active
                        ? 'text-[#0F766E] dark:text-[#14B8A6]'
                        : 'text-[#52525B] dark:text-[#A1A1AA]'
                    )}
                  />
                  <span>{item.label}</span>
                </span>
              </Link>
            );
          })}

          <div className="px-2.5 pb-1.5 pt-3.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Tools
          </div>
          {toolsItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigateItem}
                className={cn(
                  'flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
                  item.active
                    ? 'bg-[#F4F4F5] text-[#18181B] dark:bg-[#18181B] dark:text-[#F4F4F5]'
                    : 'text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60 dark:hover:text-[#F4F4F5]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    strokeWidth={1.5}
                    className={cn(
                      'h-4 w-4',
                      item.active
                        ? 'text-[#0F766E] dark:text-[#14B8A6]'
                        : 'text-[#52525B] dark:text-[#A1A1AA]'
                    )}
                  />
                  <span>{item.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Anki Export Action */}
        <div className="shrink-0 border-t border-[#E4E4E7] p-2.5 dark:border-[#27272A]">
          <div className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Spaced Repetition
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigateItem?.();
              onOpenAnkiModal();
            }}
            className="flex w-full items-center justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2 text-[13px] font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:bg-[#18181B]"
          >
            <span className="flex items-center gap-2">
              <Download
                strokeWidth={1.5}
                className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6]"
              />
              <span>Export to Anki</span>
            </span>
            <span
              data-testid="anki-queue-badge"
              className="rounded bg-[#E4E4E7]/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#18181B] dark:bg-[#27272A] dark:text-[#F4F4F5]"
            >
              {ankiQueueCount}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Footer: Theme Toggle + Sync Pill + Quiet About Link */}
      <div className="space-y-2.5 border-t border-[#E4E4E7] p-3 dark:border-[#27272A]">
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:bg-[#18181B]"
          >
            {theme === 'dark' ? (
              <>
                <Sun strokeWidth={1.5} className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon strokeWidth={1.5} className="h-3.5 w-3.5 text-[#52525B]" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSyncClick}
            className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1.5 font-mono text-[11px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
          >
            {isOffline ? (
              <>
                <CloudOff
                  strokeWidth={1.5}
                  className="h-3.5 w-3.5 text-[#D97706] dark:text-[#F59E0B]"
                />
                <span>Offline</span>
              </>
            ) : (
              <>
                <Cloud
                  strokeWidth={1.5}
                  className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]"
                />
                <span>{isOfflineReady ? 'Offline Ready' : 'Synced'}</span>
              </>
            )}
          </button>

          <Link
            to="/about"
            onClick={onNavigateItem}
            data-testid="sidebar-footer-about"
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-1.5 py-1.5 text-xs transition-colors duration-150',
              isAbout
                ? 'font-medium text-[#0F766E] dark:text-[#14B8A6]'
                : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
            )}
          >
            <Info strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span>About</span>
          </Link>
        </div>

        <div className="space-y-1.5 pt-1 text-[11px] leading-snug text-[#52525B] dark:text-[#A1A1AA]">
          <p>Study &amp; board prep only. Not for clinical decision-making.</p>
          <a
            href={SUGGEST_EDIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#52525B] underline-offset-2 transition-colors duration-150 hover:text-[#0F766E] hover:underline dark:text-[#A1A1AA] dark:hover:text-[#14B8A6]"
          >
            <span>Suggest Edit / Report Issue</span>
            <ExternalLink strokeWidth={1.5} className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  return (
    <>
      {/* Desktop Persistent Left Sidebar (240px -> smoothly collapses in Zen Mode) */}
      <aside
        aria-hidden={props.collapsed}
        data-collapsed={props.collapsed ? 'true' : 'false'}
        className={cn(
          'hidden shrink-0 border-r border-[#E4E4E7] transition-transform duration-150 dark:border-[#27272A] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[240px] lg:flex-col print:hidden',
          props.collapsed ? 'lg:-translate-x-full' : 'lg:translate-x-0'
        )}
      >
        <SidebarContent
          dueCount={props.dueCount}
          ankiQueueCount={props.ankiQueueCount}
          theme={props.theme}
          onToggleTheme={props.onToggleTheme}
          onOpenAnkiModal={props.onOpenAnkiModal}
          isOffline={props.isOffline}
          isOfflineReady={props.isOfflineReady}
          onToggleCollapse={props.onToggleCollapse}
        />
      </aside>

      {/* Mobile Slide-Over Sheet */}
      <Sheet
        open={props.mobileOpen}
        onOpenChange={props.onMobileOpenChange}
        side="left"
        ariaLabel="Mobile Navigation"
      >
        <SidebarContent
          dueCount={props.dueCount}
          ankiQueueCount={props.ankiQueueCount}
          theme={props.theme}
          onToggleTheme={props.onToggleTheme}
          onOpenAnkiModal={props.onOpenAnkiModal}
          isOffline={props.isOffline}
          isOfflineReady={props.isOfflineReady}
          isMobileDrawer
          onNavigateItem={() => props.onMobileOpenChange(false)}
        />
      </Sheet>
    </>
  );
}
