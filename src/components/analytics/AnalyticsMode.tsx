import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3 } from 'lucide-react';
import {
  ERROR_TAGS,
  type ErrorTag,
  type PersistedState,
  type ShelfCase,
} from '../../types/clinical';
import { makeMissedNodeKey } from '../../utils/storage';
import { getCaseSlug } from '../../utils/routes';
import { Progress } from '../ui/progress';

interface AnalyticsModeProps {
  cases: ShelfCase[];
  state: PersistedState;
}

interface SystemRoiRow {
  organSystem: string;
  weightLabel: string;
  weightMidpoint: number; // e.g., 0.225 for 20-25%
  totalNodes: number;
  attemptedNodes: number;
  correctNodes: number;
  missedNodes: number;
  accuracy: number; // strictly 0..1
  roiScore: number; // strictly finite weightMidpoint * (1 - accuracy)
}

function safePercent(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return 0;
  }
  const pct = Math.round((numerator / denominator) * 100);
  return Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : 0;
}

function parseNbmeWeightMidpoint(raw: string): number {
  const rangeMatch = raw.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*%/);
  if (rangeMatch) {
    const low = Number(rangeMatch[1]);
    const high = Number(rangeMatch[2]);
    if (Number.isFinite(low) && Number.isFinite(high)) {
      return (low + high) / 2 / 100;
    }
  }
  const singleMatch = raw.match(/(\d+(?:\.\d+)?)\s*%/);
  if (singleMatch) {
    const val = Number(singleMatch[1]);
    if (Number.isFinite(val)) return val / 100;
  }
  return 0.1;
}

export default function AnalyticsMode({ cases, state }: AnalyticsModeProps) {
  const navigate = useNavigate();

  const systemRows = useMemo<SystemRoiRow[]>(() => {
    const grouped = new Map<string, ShelfCase[]>();
    for (const c of cases) {
      const list = grouped.get(c.organSystem) ?? [];
      list.push(c);
      grouped.set(c.organSystem, list);
    }

    const rows: SystemRoiRow[] = [];
    for (const [organSystem, sysCases] of grouped.entries()) {
      const weightLabel = sysCases[0]?.nbmeWeight ?? organSystem;
      const weightMidpoint = parseNbmeWeightMidpoint(weightLabel);

      let totalNodes = 0;
      let attemptedNodes = 0;
      let correctNodes = 0;
      let missedNodes = 0;

      for (const c of sysCases) {
        for (const n of c.nodes) {
          totalNodes += 1;
          const key = makeMissedNodeKey(c.id, n.id);
          const ans = state.answeredNodes[key];
          const missed = state.missedNodes[key];

          if (ans) {
            attemptedNodes += 1;
            if (ans.isCorrect) correctNodes += 1;
            else missedNodes += 1;
          } else if (missed) {
            attemptedNodes += 1;
            missedNodes += 1;
          }
        }
      }

      const accuracy =
        attemptedNodes > 0 && Number.isFinite(correctNodes / attemptedNodes)
          ? correctNodes / attemptedNodes
          : 0;
      const rawRoi = weightMidpoint * (1 - accuracy);
      const roiScore = Number.isFinite(rawRoi) ? rawRoi : 0;

      rows.push({
        organSystem,
        weightLabel,
        weightMidpoint,
        totalNodes,
        attemptedNodes,
        correctNodes,
        missedNodes,
        accuracy,
        roiScore,
      });
    }

    rows.sort((a, b) => b.roiScore - a.roiScore);
    return rows;
  }, [cases, state]);

  const topRoi = systemRows[0] ?? null;
  const firstHighYieldCase = useMemo(
    () => cases.find((c) => c.yieldTier === 'High Yield') ?? cases[0] ?? null,
    [cases]
  );

  const errorBreakdown = useMemo(() => {
    const counts: Record<ErrorTag, number> = {
      'Wrong Sequence': 0,
      'Missed Atypical Trap': 0,
      'Over-Operated / Wrong Test': 0,
      'Knowledge Gap': 0,
    };
    let untagged = 0;
    const allMissed = Object.values(state.missedNodes);
    for (const rec of allMissed) {
      if (rec.errorTag) counts[rec.errorTag] += 1;
      else untagged += 1;
    }
    return {
      counts,
      untagged,
      totalMissed: allMissed.length,
    };
  }, [state.missedNodes]);

  const totalAttempted = systemRows.reduce((s, r) => s + r.attemptedNodes, 0);
  const totalCorrect = systemRows.reduce((s, r) => s + r.correctNodes, 0);
  const overallAccuracy = safePercent(totalCorrect, totalAttempted);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Header */}
      <header className="border-b border-[#E4E4E7] pb-5 dark:border-[#27272A]">
        <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
          NBME BLUEPRINT PERFORMANCE · ROI ENGINE
        </div>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-semibold tracking-tight [text-wrap:balance] text-[#18181B] dark:text-[#F4F4F5]">
            NBME Analytics
          </h1>
          <div className="font-mono text-xs tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
            OVERALL ACCURACY:{' '}
            <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              {totalAttempted > 0 ? `${overallAccuracy}%` : '0%'}
            </span>{' '}
            ({totalCorrect}/{totalAttempted} nodes)
          </div>
        </div>
      </header>

      {/* Designed Empty State when 0 nodes have been completed */}
      {totalAttempted === 0 ? (
        <section
          data-testid="analytics-empty-state"
          className="flex flex-col items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-16 text-center dark:border-[#27272A] dark:bg-[#111113]"
        >
          <BarChart3
            strokeWidth={1.5}
            className="h-6 w-6 text-[#A1A1AA] dark:text-[#52525B]"
          />
          <h2 className="mt-3 text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            No Shelf performance data yet
          </h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Complete your first clinical decision node to unlock NBME blueprint ROI rankings and
            root-cause error tracking.
          </p>
          <button
            type="button"
            onClick={() =>
              navigate(
                firstHighYieldCase ? `/case/${getCaseSlug(firstHighYieldCase)}` : '/?yield=high'
              )
            }
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
          >
            <span>Start a High-Yield Case</span>
            <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
          </button>
        </section>
      ) : (
        <>
          {/* Top: Single High-Contrast Highest-ROI Study Recommendation Banner */}
          {topRoi && (
            <section className="flex flex-col justify-between gap-4 rounded-md border border-[#18181B] bg-[#18181B] p-5 text-[#FAFAFA] dark:border-[#27272A] dark:bg-[#111113] sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#14B8A6]">
                  HIGHEST-ROI STUDY RECOMMENDATION · WEIGHT × (1 − ACCURACY)
                </div>
                <h2 className="text-lg font-semibold tracking-tight [text-wrap:balance] text-white">
                  Prioritize {topRoi.organSystem}
                </h2>
                <p className="font-mono text-xs tabular-nums text-[#A1A1AA]">
                  NBME Weight {(topRoi.weightMidpoint * 100).toFixed(1)}% · Current Accuracy{' '}
                  {safePercent(topRoi.correctNodes, topRoi.attemptedNodes)}% · ROI Score{' '}
                  {(topRoi.roiScore * 100).toFixed(1)}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(`/?system=${encodeURIComponent(topRoi.organSystem)}`)
                }
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#14B8A6] px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors duration-150 hover:bg-[#0D9488]"
              >
                <span>Drill This System</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </button>
            </section>
          )}

          {/* Body: Clean 2-Column Layout */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Left: System Accuracy vs NBME Weight */}
            <section className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-5 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                  System Accuracy vs. NBME Weight
                </h3>
                <span className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                  SORTED BY ROI
                </span>
              </div>

              <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                {systemRows.map((row) => {
                  const accPct = safePercent(row.correctNodes, row.attemptedNodes);
                  const weightPct = (row.weightMidpoint * 100).toFixed(1);
                  return (
                    <div key={row.organSystem} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/?system=${encodeURIComponent(row.organSystem)}`)
                          }
                          className="text-left text-sm font-medium text-[#18181B] transition-colors duration-150 hover:text-[#0F766E] dark:text-[#F4F4F5] dark:hover:text-[#14B8A6]"
                        >
                          {row.organSystem}
                        </button>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                          {row.attemptedNodes > 0 ? `${accPct}%` : '—'}
                        </span>
                      </div>

                      <Progress
                        value={row.attemptedNodes > 0 ? accPct : 0}
                        aria-label={`${row.organSystem} accuracy`}
                        indicatorClassName={
                          row.attemptedNodes === 0
                            ? 'bg-[#A1A1AA] dark:bg-[#52525B]'
                            : accPct >= 75
                              ? 'bg-[#059669] dark:bg-[#10B981]'
                              : accPct >= 50
                                ? 'bg-[#D97706] dark:bg-[#F59E0B]'
                                : 'bg-[#DC2626] dark:bg-[#EF4444]'
                        }
                      />

                      <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                        <span>
                          WT {weightPct}% · ROI {(row.roiScore * 100).toFixed(1)}
                        </span>
                        <span>
                          {row.correctNodes}/{row.attemptedNodes} correct ({row.totalNodes} total)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Right: Error Pattern Breakdown */}
            <section className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-5 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                  Error Pattern Breakdown
                </h3>
                <span className="font-mono text-[10px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                  {errorBreakdown.totalMissed} MISSED TOTAL
                </span>
              </div>

              <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                {ERROR_TAGS.map((tag) => {
                  const count = errorBreakdown.counts[tag];
                  const pct = safePercent(count, errorBreakdown.totalMissed);
                  return (
                    <div key={tag} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                          {tag}
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                          {count}{' '}
                          <span className="font-normal text-[#52525B] dark:text-[#A1A1AA]">
                            ({pct}%)
                          </span>
                        </span>
                      </div>

                      <Progress
                        value={pct}
                        aria-label={`${tag} error share`}
                        indicatorClassName={
                          count > 0
                            ? 'bg-[#DC2626] dark:bg-[#EF4444]'
                            : 'bg-[#E4E4E7] dark:bg-[#27272A]'
                        }
                      />
                    </div>
                  );
                })}
              </div>

              {errorBreakdown.untagged > 0 && (
                <div className="mt-4 border-t border-[#E4E4E7] pt-3 font-mono text-[11px] tabular-nums text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
                  UNTAGGED MISSED NODES: {errorBreakdown.untagged}
                </div>
              )}

              {errorBreakdown.totalMissed === 0 && (
                <p className="mt-4 border-t border-[#E4E4E7] pt-3 text-xs text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
                  Zero missed nodes so far—tag root causes on any missed Shelf step to populate
                  this breakdown.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
