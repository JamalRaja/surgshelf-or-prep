import { Activity, BookOpen, Download, Scissors, WifiOff } from 'lucide-react';
import { APP_NAME } from '../../config';

export type AppMode = 'shelf' | 'or';

interface HeaderProps {
  activeMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  ankiQueueCount: number;
  onOpenAnkiModal: () => void;
  isOffline: boolean;
}

export function Header({
  activeMode,
  onSelectMode,
  ankiQueueCount,
  onOpenAnkiModal,
  isOffline,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/25 ring-1 ring-cyan-400/30">
            <Activity className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                {APP_NAME}
              </h1>
              {isOffline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300 ring-1 ring-amber-500/30">
                  <WifiOff className="h-3 w-3" />
                  Offline Ready
                </span>
              )}
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              NBME Surgery Shelf Trainer &amp; Pre-Scrub Anatomy Hub
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <nav
          aria-label="Primary Modes"
          className="order-3 flex w-full rounded-xl bg-slate-900/90 p-1 ring-1 ring-slate-800 sm:order-2 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => onSelectMode('shelf')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
              activeMode === 'shelf'
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Shelf Trainer</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('or')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
              activeMode === 'or'
                ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scissors className="h-4 w-4" />
            <span>Pre-Scrub OR Prep</span>
          </button>
        </nav>

        {/* Export to Anki CTA */}
        <div className="order-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenAnkiModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-950/50 transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 sm:text-sm"
          >
            <Download className="h-4 w-4" />
            <span>Export to Anki</span>
            <span
              data-testid="anki-queue-badge"
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-950/60 px-1.5 py-0.5 text-[11px] font-bold text-cyan-300 ring-1 ring-indigo-300/30"
            >
              {ankiQueueCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
