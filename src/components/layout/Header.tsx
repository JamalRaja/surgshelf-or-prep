import {
  Activity,
  BookOpen,
  Download,
  Moon,
  Scissors,
  Search,
  Sun,
  WifiOff,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_NAME } from '../../config';
import type { ThemeMode } from '../../types/clinical';

export type AppMode = 'shelf' | 'or';

interface HeaderProps {
  activeMode: AppMode;
  ankiQueueCount: number;
  onOpenAnkiModal: () => void;
  onOpenQuickSearch: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  isOffline: boolean;
}

export function Header({
  activeMode,
  ankiQueueCount,
  onOpenAnkiModal,
  onOpenQuickSearch,
  theme,
  onToggleTheme,
  isOffline,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 focus:outline-none">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/25 ring-1 ring-cyan-600/30 dark:ring-cyan-400/30">
            <Activity className="h-5 w-5 text-cyan-700 dark:text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                {APP_NAME}
              </h1>
              {isOffline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 ring-1 ring-amber-400/60 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
                  <WifiOff className="h-3 w-3" />
                  Offline
                </span>
              )}
            </div>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              NBME Surgery Shelf Trainer &amp; Pre-Scrub Anatomy Hub
            </p>
          </div>
        </Link>

        {/* Mode Switcher */}
        <nav
          aria-label="Primary Modes"
          className="order-3 flex w-full rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200 dark:bg-slate-900/90 dark:ring-slate-800 md:order-2 md:w-auto"
        >
          <Link
            to="/"
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition md:flex-none md:px-3.5 md:py-2 md:text-sm ${
              activeMode === 'shelf'
                ? 'bg-white text-cyan-800 shadow-sm ring-1 ring-cyan-600/30 dark:bg-cyan-500/20 dark:text-cyan-200 dark:ring-cyan-400/40'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Shelf Trainer</span>
          </Link>
          <Link
            to="/or"
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition md:flex-none md:px-3.5 md:py-2 md:text-sm ${
              activeMode === 'or'
                ? 'bg-white text-indigo-800 shadow-sm ring-1 ring-indigo-600/30 dark:bg-indigo-500/20 dark:text-indigo-200 dark:ring-indigo-400/40'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Scissors className="h-4 w-4" />
            <span>Pre-Scrub OR Prep</span>
          </Link>
        </nav>

        {/* Right Controls: Quick Search, Theme Toggle, Export to Anki */}
        <div className="order-2 flex items-center gap-1.5 sm:gap-2 md:order-3">
          {/* Quick Search Button */}
          <button
            type="button"
            onClick={onOpenQuickSearch}
            aria-label="Open Quick Search (Cmd+K)"
            title="Quick Search (Cmd+K / Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:text-cyan-200"
          >
            <Search className="h-4 w-4" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 sm:inline">
              ⌘K
            </kbd>
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to High-Contrast Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-700 transition hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-amber-400"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Export to Anki CTA */}
          <button
            type="button"
            onClick={onOpenAnkiModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export to Anki</span>
            <span className="sm:hidden">Anki</span>
            <span
              data-testid="anki-queue-badge"
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-950/60 px-1.5 py-0.5 text-[11px] font-bold text-cyan-200 ring-1 ring-indigo-300/30"
            >
              {ankiQueueCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
