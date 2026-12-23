import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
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
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { SUGGEST_EDIT_URL } from '../../config';
import type { ThemeMode } from '../../types/clinical';
import type { RotationId } from '../../utils/rotationState';
import { CLINICAL_EASE } from '../motion/MotionPrimitives';
import { cn } from '../../lib/cn';

interface SidebarProps {
  activeRotation: RotationId;
  onSelectRotation: (rotation: RotationId) => void;
  dueCount: number;
  ankiQueueCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAnkiModal: () => void;
  isOffline: boolean;
  isOfflineReady?: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: typeof BookOpen;
  active: boolean;
  badge?: number | null;
}

export function Sidebar({
  activeRotation,
  onSelectRotation,
  dueCount,
  ankiQueueCount,
  theme,
  onToggleTheme,
  onOpenAnkiModal,
  isOffline,
  isOfflineReady,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  const path = location.pathname;
  const isOrSurvival = path.startsWith('/or-survival');
  const isPeriopMeds = path.startsWith('/periop-meds');
  const isPocketCards = path.startsWith('/tools/pocket-cards');
  const isDrains = path.startsWith('/tools/drains');
  const isAnesthesia = path.startsWith('/anesthesia');
  const isOr = !isOrSurvival && (path === '/or' || path.startsWith('/or/'));
  const isSicu = path.startsWith('/sicu');
  const isVascular = path.startsWith('/vascular');
  const isAntibiotics = path.startsWith('/antibiotics');
  const isShelf =
    path.startsWith('/shelf') ||
    path.startsWith('/case/') ||
    path.startsWith('/analytics') ||
    path.startsWith('/surgery/templates');
  const isTelemetry = path.startsWith('/im/telemetry') || path.startsWith('/telemetry');
  const isImArrhythmias = path.startsWith('/im/arrhythmias');
  const isImTemplates = path.startsWith('/im/templates');
  const isImFluids = path.startsWith('/im/fluids-lytes');
  const isImAntibiotics = path.startsWith('/im/antibiotics');
  const isImCalcsOrMeds = path.startsWith('/im/calculators') || path.startsWith('/im/meds');
  const isAbout = path.startsWith('/about');

  // Strictly scoped 6 items per rotation
  const surgeryItems: NavItem[] = [
    {
      to: '/shelf',
      label: 'Shelf Algorithms',
      icon: BookOpen,
      active: isShelf,
      badge: dueCount > 0 ? dueCount : null,
    },
    { to: '/or', label: 'Pre-Scrub OR', icon: Scissors, active: isOr },
    { to: '/or-survival', label: 'OR Survival', icon: ClipboardCheck, active: isOrSurvival },
    { to: '/sicu', label: 'SICU Cheatsheet', icon: HeartPulse, active: isSicu },
    { to: '/vascular', label: 'Vascular', icon: Activity, active: isVascular },
    { to: '/antibiotics', label: 'Surgical Abx', icon: Pill, active: isAntibiotics },
  ];

  const imItems: NavItem[] = [
    { to: '/im/telemetry', label: 'ECG & Telemetry', icon: Zap, active: isTelemetry },
    { to: '/im/arrhythmias', label: 'Arrhythmias', icon: GitBranch, active: isImArrhythmias },
    { to: '/im/templates', label: 'A&P Templates', icon: FileText, active: isImTemplates },
    { to: '/im/fluids-lytes', label: 'Fluids & Lytes', icon: Droplets, active: isImFluids },
    { to: '/im/antibiotics', label: 'Empiric Abx', icon: Pill, active: isImAntibiotics },
    { to: '/im/calculators', label: 'Calcs & Meds', icon: Calculator, active: isImCalcsOrMeds },
  ];

  const scopedItems = activeRotation === 'im' ? imItems : surgeryItems;

  const sharedToolsItems: NavItem[] = [
    { to: '/periop-meds', label: 'Periop Meds', icon: CalendarClock, active: isPeriopMeds },
    { to: '/anesthesia', label: 'Anesthesia', icon: Syringe, active: isAnesthesia },
    { to: '/tools/drains', label: 'Lines & Drains', icon: Stethoscope, active: isDrains },
    { to: '/tools/pocket-cards', label: 'Pocket Cards', icon: Printer, active: isPocketCards },
  ];

  const handleRotationSwitch = (next: RotationId) => {
    onSelectRotation(next);
    if (next === 'im' && !path.startsWith('/im')) {
      navigate('/im/telemetry');
    } else if (next === 'surgery' && path.startsWith('/im')) {
      navigate('/shelf');
    }
  };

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
    <aside
      aria-hidden={collapsed}
      data-collapsed={collapsed ? 'true' : 'false'}
      data-testid="scoped-sidebar"
      className={cn(
        'hidden shrink-0 border-r border-[#E4E4E7] bg-[#FFFFFF] transition-transform duration-150 dark:border-[#27272A] dark:bg-[#111113] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[240px] lg:flex-col print:hidden',
        collapsed ? 'lg:-translate-x-full' : 'lg:translate-x-0'
      )}
    >
      <div className="flex h-full flex-col justify-between">
        {/* Top Wordmark + Rotation Switcher Pill */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E4E4E7] px-4 dark:border-[#27272A]">
            <Link to="/" className="flex items-baseline gap-2 focus:outline-none">
              <span className="text-[15px] font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                Blade &amp; Boards
              </span>
            </Link>

            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar (shortcut: [)"
              title="Collapse sidebar ([)"
              className="rounded-md p-1 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
            >
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Segmented Rotation Switcher Pill with Framer Motion layoutId */}
          <div className="shrink-0 border-b border-[#E4E4E7] p-2.5 dark:border-[#27272A]">
            <div
              role="group"
              aria-label="Active Rotation Switcher"
              data-testid="sidebar-rotation-switcher"
              className="grid grid-cols-2 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 dark:border-[#27272A] dark:bg-[#09090B]"
            >
              {(
                [
                  { id: 'surgery', label: 'Surgery' },
                  { id: 'im', label: 'Internal Med' },
                ] as const
              ).map((tab) => {
                const isSelected = activeRotation === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`sidebar-rot-${tab.id}`}
                    aria-pressed={isSelected}
                    onClick={() => handleRotationSwitch(tab.id)}
                    className={cn(
                      'relative rounded-[5px] py-1.5 text-center font-mono text-[11px] font-medium transition-colors duration-150',
                      isSelected
                        ? 'text-[#18181B] dark:text-[#F4F4F5]'
                        : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="sidebar-rotation-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-[5px] border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#18181B]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scoped Rotation Links (5–6 items) with layoutId hover highlight + stagger */}
          <nav
            aria-label="Rotation Navigation"
            onMouseLeave={() => setHoveredPath(null)}
            className="min-h-0 flex-1 overflow-y-auto p-2.5"
          >
            <div className="flex items-center justify-between px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              <span>{activeRotation === 'im' ? 'Internal Medicine' : 'Surgery Hub'}</span>
              {activeRotation === 'surgery' ? (
                <Link
                  to="/surgery/templates"
                  className="text-[#0F766E] hover:underline dark:text-[#14B8A6]"
                >
                  Templates
                </Link>
              ) : (
                <Link
                  to="/im/meds"
                  className="text-[#0F766E] hover:underline dark:text-[#14B8A6]"
                >
                  IM Meds
                </Link>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeRotation}
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.02 } },
                }}
                className="space-y-0.5"
              >
                {scopedItems.map((item) => {
                  const Icon = item.icon;
                  const isHovered = hoveredPath === item.to;
                  return (
                    <motion.div
                      key={item.to}
                      variants={{
                        hidden: { opacity: 0, x: -4 },
                        visible: {
                          opacity: 1,
                          x: 0,
                          transition: { duration: 0.16, ease: CLINICAL_EASE },
                        },
                      }}
                      className="relative"
                    >
                      <Link
                        to={item.to}
                        onMouseEnter={() => setHoveredPath(item.to)}
                        className={cn(
                          'relative flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 active:scale-[0.98]',
                          item.active
                            ? 'bg-[#F4F4F5] text-[#18181B] dark:bg-[#18181B] dark:text-[#F4F4F5]'
                            : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                        )}
                      >
                        {isHovered && !item.active && (
                          <motion.span
                            layoutId="sidebar-nav-hover"
                            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                            className="absolute inset-0 -z-0 rounded-md bg-[#FAFAFA] dark:bg-[#18181B]/60"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2.5">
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
                        {item.badge != null && (
                          <span
                            title="Due for review"
                            className="relative z-10 rounded border border-[#E4E4E7] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#D97706] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F59E0B]"
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Pinned Shared Tools Section */}
            <div className="mt-4 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
              <div className="px-2.5 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Shared Tools
              </div>
              <div className="space-y-0.5">
                {sharedToolsItems.map((item) => {
                  const Icon = item.icon;
                  const isHovered = hoveredPath === item.to;
                  return (
                    <div key={item.to} className="relative">
                      <Link
                        to={item.to}
                        onMouseEnter={() => setHoveredPath(item.to)}
                        className={cn(
                          'relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-150 active:scale-[0.98]',
                          item.active
                            ? 'bg-[#F4F4F5] text-[#18181B] dark:bg-[#18181B] dark:text-[#F4F4F5]'
                            : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                        )}
                      >
                        {isHovered && !item.active && (
                          <motion.span
                            layoutId="sidebar-nav-hover"
                            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                            className="absolute inset-0 -z-0 rounded-md bg-[#FAFAFA] dark:bg-[#18181B]/60"
                          />
                        )}
                        <Icon
                          strokeWidth={1.5}
                          className={cn(
                            'relative z-10 h-4 w-4',
                            item.active
                              ? 'text-[#0F766E] dark:text-[#14B8A6]'
                              : 'text-[#52525B] dark:text-[#A1A1AA]'
                          )}
                        />
                        <span className="relative z-10">{item.label}</span>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Anki Export Action */}
          <div className="shrink-0 border-t border-[#E4E4E7] p-2.5 dark:border-[#27272A]">
            <button
              type="button"
              onClick={onOpenAnkiModal}
              className="flex w-full items-center justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2 text-[13px] font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:bg-[#FFFFFF] active:scale-[0.98] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:bg-[#18181B]"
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

        {/* Bottom Footer: Theme + Sync + Quiet About */}
        <div className="space-y-2 border-t border-[#E4E4E7] p-3 dark:border-[#27272A]">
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
                  <CloudOff strokeWidth={1.5} className="h-3.5 w-3.5 text-[#D97706] dark:text-[#F59E0B]" />
                  <span>Offline</span>
                </>
              ) : (
                <>
                  <Cloud strokeWidth={1.5} className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
                  <span>{isOfflineReady ? 'Ready' : 'Synced'}</span>
                </>
              )}
            </button>

            <Link
              to="/about"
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

          <a
            href={SUGGEST_EDIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B] underline-offset-2 transition-colors duration-150 hover:text-[#0F766E] hover:underline dark:text-[#A1A1AA] dark:hover:text-[#14B8A6]"
          >
            <span>Suggest Edit / Report Issue</span>
            <ExternalLink strokeWidth={1.5} className="h-3 w-3" />
          </a>
        </div>
      </div>
    </aside>
  );
}
