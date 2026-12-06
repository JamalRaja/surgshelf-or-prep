import { ExternalLink, ShieldAlert } from 'lucide-react';
import { SUGGEST_EDIT_URL } from '../../config';

export function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-800/80 bg-slate-950/80 py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5 text-xs text-slate-400">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400/80" />
          <p className="leading-relaxed">
            For medical student study and board preparation only. Not intended for clinical
            decision-making or patient care.
          </p>
        </div>
        <a
          href={SUGGEST_EDIT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-200"
        >
          <span>Suggest Edit / Report Issue</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  );
}
