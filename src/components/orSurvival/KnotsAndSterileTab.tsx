import { useEffect } from 'react';
import { KNOT_RULES, STERILE_FIELD_CHECKLIST } from '../../data/orSurvival';
import { cn } from '../../lib/cn';

interface KnotsAndSterileTabProps {
  highlightedId?: string | null;
  quizMode: boolean;
  revealedKeys: Record<string, boolean>;
  onToggleReveal: (key: string) => void;
}

export function KnotsAndSterileTab({
  highlightedId,
  quizMode,
  revealedKeys,
  onToggleReveal,
}: KnotsAndSterileTabProps) {
  useEffect(() => {
    if (!highlightedId) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(highlightedId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [highlightedId]);

  return (
    <div className="space-y-6">
      {/* 1. Knot Selection & Throw Counts Table */}
      <section
        id="knots-table"
        className={cn(
          'space-y-3 rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'knots-table'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            KNOT SECURITY &amp; THROW COUNTS
          </div>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            Surgical Knot Selection &amp; Mechanics
          </h2>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#E4E4E7] dark:border-[#27272A]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                <th className="w-[26%] px-3.5 py-2.5">Knot / Suture</th>
                <th className="w-[26%] px-3.5 py-2.5">Throws / Indication</th>
                <th className="w-[48%] px-3.5 py-2.5">Clinical Pearl &amp; Trap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
              {KNOT_RULES.map((row) => {
                const revealKey = `knot-${row.id}`;
                const masked = quizMode && !revealedKeys[revealKey];
                return (
                  <tr
                    key={row.id}
                    id={row.id}
                    className={cn(
                      highlightedId === row.id && 'bg-[#0F766E]/8 dark:bg-[#14B8A6]/12'
                    )}
                  >
                    <td className="px-3.5 py-3 align-top font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {row.technique}
                    </td>
                    <td className="px-3.5 py-3 align-top">
                      <button
                        type="button"
                        onClick={() => quizMode && onToggleReveal(revealKey)}
                        className={cn(
                          'text-left font-mono text-[11.5px] font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]',
                          quizMode && 'cursor-pointer rounded px-1 -mx-1',
                          masked && 'select-none blur-[5px] opacity-65'
                        )}
                      >
                        {row.throwsOrRule}
                      </button>
                    </td>
                    <td className="px-3.5 py-3 align-top leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      <p>{row.clinicalPearl}</p>
                      {row.trap && (
                        <div className="mt-1.5 inline-block rounded border border-[#DC2626]/35 bg-[#DC2626]/5 px-2 py-0.5 font-mono text-[10px] font-medium text-[#DC2626] dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10 dark:text-[#EF4444]">
                          TRAP: {row.trap}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Pre-Scrub & Sterile Field Etiquette Checklist */}
      <section
        id="sterile-checklist"
        className={cn(
          'space-y-3 rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'sterile-checklist'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            PRE-SCRUB &amp; ROOM REFLEXES
          </div>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            Sterile Field Etiquette Checklist
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {STERILE_FIELD_CHECKLIST.map((item) => (
            <div
              key={item.id}
              id={item.id}
              className={cn(
                'rounded-md border bg-[#FAFAFA] p-3.5 dark:bg-[#09090B]',
                highlightedId === item.id
                  ? 'border-[#0F766E] dark:border-[#14B8A6]'
                  : 'border-[#E4E4E7] dark:border-[#27272A]'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {item.title}
                </span>
                <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
                  {item.phase}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
