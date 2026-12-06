import { ExternalLink, ShieldAlert } from 'lucide-react';
import { SUGGEST_EDIT_URL } from '../../config';

export function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white py-6 dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400/80" />
          <p className="leading-relaxed">
            For medical student study and board preparation only. Not intended for clinical
            decision-making or patient care.
          </p>
        </div>
        <a
          href={SUGGEST_EDIT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-cyan-600 hover:text-cyan-800 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-500/50 dark:hover:text-cyan-200"
        >
          <span>Suggest Edit / Report Issue</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  );
}
