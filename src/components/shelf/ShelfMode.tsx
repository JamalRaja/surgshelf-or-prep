import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  Send,
  Shuffle,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ERROR_TAGS,
  type ErrorTag,
  type PersistedState,
  type ShelfCase,
  type SiteOfCare,
  type YieldTier,
} from '../../types/clinical';
import { makeMissedNodeKey } from '../../utils/storage';
import { findCaseByParam, getCaseSlug } from '../../utils/routes';
import { cn } from '../../lib/cn';
import { Kbd } from '../ui/kbd';
import { Progress } from '../ui/progress';

interface ShelfModeProps {
  cases: ShelfCase[];
  organSystems: string[];
  state: PersistedState;
  onRecordNodeAnswer: (
    caseId: string,
    nodeId: string,
    selectedOptionId: string,
    isCorrect: boolean
  ) => void;
  onSetNodeErrorTag: (caseId: string, nodeId: string, tag: ErrorTag) => void;
  onMarkCaseCompleted: (caseId: string) => void;
  onToggleFlagCase: (caseId: string) => void;
  onQuickPushAnki: () => Promise<void>;
  onTimerSecondsChange: (seconds: number) => void;
}

const YIELD_TIERS: Array<YieldTier | 'All'> = ['All', 'High Yield', 'Medium Yield', 'Low Yield'];
const SITES_OF_CARE: Array<SiteOfCare | 'All'> = ['All', 'ED', 'Inpatient', 'Ambulatory'];

function parseYieldParam(raw: string | null): YieldTier | 'All' {
  if (!raw) return 'All';
  const v = raw.trim().toLowerCase();
  if (v === 'high' || v === 'high yield' || v === 'high-yield') return 'High Yield';
  if (v === 'medium' || v === 'medium yield' || v === 'medium-yield') return 'Medium Yield';
  if (v === 'low' || v === 'low yield' || v === 'low-yield') return 'Low Yield';
  return 'All';
}

function serializeYieldParam(tier: YieldTier | 'All'): string | null {
  if (tier === 'High Yield') return 'high';
  if (tier === 'Medium Yield') return 'medium';
  if (tier === 'Low Yield') return 'low';
  return null;
}

function parseSiteParam(raw: string | null): SiteOfCare | 'All' {
  if (!raw) return 'All';
  const v = raw.trim().toLowerCase();
  if (v === 'ed' || v === 'emergency') return 'ED';
  if (v === 'inpatient') return 'Inpatient';
  if (v === 'ambulatory' || v === 'clinic' || v === 'outpatient') return 'Ambulatory';
  return 'All';
}

function parseSystemParam(raw: string | null, systems: string[]): string {
  if (!raw) return 'All';
  const v = raw.trim().toLowerCase();
  const match = systems.find(
    (s) => s.toLowerCase() === v || s.toLowerCase().includes(v)
  );
  return match ?? 'All';
}

interface VitalCell {
  label: string;
  value: string;
}

/**
 * Parses a vitals string like "T 36.4°C · BP 78/46 mmHg · HR 132/min · RR 26/min · SpO2 97%"
 * into clean tabular cells for the horizontal monospace vitals strip.
 */
function parseVitalsStrip(raw: string): VitalCell[] {
  const parts = raw
    .split(/\s*·\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.map((segment) => {
    const match = segment.match(/^(Temp|T|BP|HR|RR|SpO2|SpO₂|BMI|EF)\s+(.+)$/i);
    if (match) {
      let label = match[1].toUpperCase();
      if (label === 'T') label = 'TEMP';
      if (label === 'SPO2') label = 'SpO₂';
      return { label, value: match[2] };
    }
    return { label: 'NOTE', value: segment };
  });
}

function yieldDotColor(tier: YieldTier): string {
  switch (tier) {
    case 'High Yield':
      return 'bg-[#0F766E] dark:bg-[#14B8A6]';
    case 'Medium Yield':
      return 'bg-[#D97706] dark:bg-[#F59E0B]';
    case 'Low Yield':
      return 'bg-[#A1A1AA] dark:bg-[#52525B]';
  }
}

export default function ShelfMode({
  cases,
  organSystems,
  state,
  onRecordNodeAnswer,
  onSetNodeErrorTag,
  onMarkCaseCompleted,
  onToggleFlagCase,
  onQuickPushAnki,
  onTimerSecondsChange,
}: ShelfModeProps) {
  const { caseId: caseParam } = useParams<{ caseId?: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const yieldFilter = parseYieldParam(searchParams.get('yield'));
  const siteFilter = parseSiteParam(searchParams.get('site'));
  const systemFilter = parseSystemParam(searchParams.get('system'), organSystems);
  const flaggedOrMissedOnly =
    searchParams.get('flagged') === '1' || searchParams.get('flagged') === 'true';

  const updateFilterParam = useCallback(
    (patch: {
      yield?: YieldTier | 'All';
      site?: SiteOfCare | 'All';
      system?: string;
      flagged?: boolean;
    }) => {
      const next = new URLSearchParams(searchParams);
      if (patch.yield !== undefined) {
        const val = serializeYieldParam(patch.yield);
        if (val) next.set('yield', val);
        else next.delete('yield');
      }
      if (patch.site !== undefined) {
        if (patch.site !== 'All') next.set('site', patch.site.toLowerCase());
        else next.delete('site');
      }
      if (patch.system !== undefined) {
        if (patch.system !== 'All') next.set('system', patch.system);
        else next.delete('system');
      }
      if (patch.flagged !== undefined) {
        if (patch.flagged) next.set('flagged', '1');
        else next.delete('flagged');
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const activeCase = useMemo(
    () => findCaseByParam(cases, caseParam),
    [cases, caseParam]
  );

  const [nodeIndex, setNodeIndex] = useState<number>(0);
  const [answersByNodeId, setAnswersByNodeId] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [revealedPimpingIds, setRevealedPimpingIds] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(90);
  const [isPushingAnki, setIsPushingAnki] = useState<boolean>(false);

  useEffect(() => {
    setNodeIndex(0);
    setAnswersByNodeId({});
    setShowSummary(false);
    setRevealedPimpingIds({});
    setSecondsLeft(90);
  }, [activeCase?.id]);

  // Sync timer seconds upward to TopHeader pill
  useEffect(() => {
    onTimerSecondsChange(secondsLeft);
  }, [secondsLeft, onTimerSecondsChange]);

  const activeNode = activeCase && !showSummary ? activeCase.nodes[nodeIndex] ?? null : null;
  const selectedOptionId = activeNode ? (answersByNodeId[activeNode.id] ?? null) : null;

  const errorCounts = useMemo(() => {
    const counts: Record<ErrorTag, number> = {
      'Wrong Sequence': 0,
      'Missed Atypical Trap': 0,
      'Over-Operated / Wrong Test': 0,
      'Knowledge Gap': 0,
    };
    for (const rec of Object.values(state.missedNodes)) {
      if (rec.errorTag) {
        counts[rec.errorTag] += 1;
      }
    }
    return counts;
  }, [state.missedNodes]);

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (yieldFilter !== 'All' && c.yieldTier !== yieldFilter) return false;
      if (systemFilter !== 'All' && c.organSystem !== systemFilter) return false;
      if (siteFilter !== 'All' && c.siteOfCare !== siteFilter) return false;
      if (flaggedOrMissedOnly) {
        const isFlagged = state.flaggedCaseIds.includes(c.id);
        const hasMissed = c.nodes.some((n) =>
          Boolean(state.missedNodes[makeMissedNodeKey(c.id, n.id)])
        );
        if (!isFlagged && !hasMissed) return false;
      }
      return true;
    });
  }, [cases, yieldFilter, systemFilter, siteFilter, flaggedOrMissedOnly, state]);

  const openCase = useCallback(
    (c: ShelfCase) => {
      navigate(`/case/${getCaseSlug(c)}`);
    },
    [navigate]
  );

  const replayCurrentCase = useCallback(() => {
    setNodeIndex(0);
    setAnswersByNodeId({});
    setShowSummary(false);
    setRevealedPimpingIds({});
    setSecondsLeft(90);
  }, []);

  const handleWeightedRandomBlock = useCallback(() => {
    const pool = filteredCases.length > 0 ? filteredCases : cases;
    if (pool.length === 0) return;
    const weighted: ShelfCase[] = [];
    for (const c of pool) {
      const weight = c.yieldTier === 'High Yield' ? 3 : c.yieldTier === 'Medium Yield' ? 2 : 1;
      for (let i = 0; i < weight; i++) weighted.push(c);
    }
    const chosen = weighted[Math.floor(Math.random() * weighted.length)];
    if (chosen) openCase(chosen);
  }, [filteredCases, cases, openCase]);

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (!activeCase || !activeNode || selectedOptionId !== null) return;
      setAnswersByNodeId((prev) => ({ ...prev, [activeNode.id]: optionId }));
      const chosen = activeNode.options.find((o) => o.id === optionId);
      if (chosen) {
        onRecordNodeAnswer(activeCase.id, activeNode.id, optionId, chosen.isCorrect);
      }
    },
    [activeCase, activeNode, selectedOptionId, onRecordNodeAnswer]
  );

  const handleAdvance = useCallback(() => {
    if (!activeCase || selectedOptionId === null) return;
    if (nodeIndex + 1 < activeCase.nodes.length) {
      const nextIdx = nodeIndex + 1;
      const nextNode = activeCase.nodes[nextIdx];
      setNodeIndex(nextIdx);
      if (nextNode && !answersByNodeId[nextNode.id]) {
        setSecondsLeft(90);
      }
    } else {
      setShowSummary(true);
      onMarkCaseCompleted(activeCase.id);
    }
  }, [activeCase, nodeIndex, selectedOptionId, answersByNodeId, onMarkCaseCompleted]);

  const handleGoBack = useCallback(() => {
    if (!activeCase) return;
    if (showSummary) {
      setShowSummary(false);
      setNodeIndex(activeCase.nodes.length - 1);
      return;
    }
    if (nodeIndex > 0) setNodeIndex((prev) => prev - 1);
  }, [activeCase, showSummary, nodeIndex]);

  const toggleAllPimpingPearls = useCallback(() => {
    if (!activeCase) return;
    setRevealedPimpingIds((prev) => {
      const allRevealed = activeCase.orPimpingPearls.every((p) => prev[p.id]);
      const next: Record<string, boolean> = {};
      for (const p of activeCase.orPimpingPearls) {
        next[p.id] = !allRevealed;
      }
      return next;
    });
  }, [activeCase]);

  const handlePushClick = async () => {
    setIsPushingAnki(true);
    try {
      await onQuickPushAnki();
    } finally {
      setIsPushingAnki(false);
    }
  };

  // 90-second countdown
  useEffect(() => {
    if (!state.timerEnabled || !activeNode || selectedOptionId !== null) return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.timerEnabled, activeNode, selectedOptionId, secondsLeft]);

  // Keyboard shortcuts: 1-4 answer, P reveal pimping pearl, Enter advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (showSummary && activeCase) {
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          toggleAllPimpingPearls();
        }
        return;
      }

      if (!activeNode) return;

      if (selectedOptionId === null && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const opt = activeNode.options[idx];
        if (opt) {
          e.preventDefault();
          handleSelectOption(opt.id);
        }
      } else if (selectedOptionId !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleAdvance();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeCase,
    activeNode,
    selectedOptionId,
    showSummary,
    handleSelectOption,
    handleAdvance,
    toggleAllPimpingPearls,
  ]);

  if (caseParam && !activeCase) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <h2 className="text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
          Case not found
        </h2>
        <p className="mt-1 font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
          /case/{caseParam}
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shelf Algorithms
        </button>
      </div>
    );
  }

  // ==================== ACTIVE CASE EDITORIAL VIEW (/case/:caseId) ====================
  if (activeCase) {
    const isFlagged = state.flaggedCaseIds.includes(activeCase.id);
    const missedKey = activeNode ? makeMissedNodeKey(activeCase.id, activeNode.id) : '';
    const currentMissedRecord = missedKey ? state.missedNodes[missedKey] : undefined;
    const chosenOption = activeNode?.options.find((o) => o.id === selectedOptionId) ?? null;
    const vitalsCells = activeNode ? parseVitalsStrip(activeNode.vitals) : [];
    const progressPct = showSummary
      ? 100
      : ((nodeIndex + (selectedOptionId ? 1 : 0)) / activeCase.nodes.length) * 100;

    return (
      <article className="mx-auto max-w-3xl pb-16">
        {/* Quiet Uppercase Metadata Strip + Case Title */}
        <header className="border-b border-[#E4E4E7] pb-5 dark:border-[#27272A]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              <span className={cn('h-1.5 w-1.5 rounded-full', yieldDotColor(activeCase.yieldTier))} />
              <span>{activeCase.yieldTier}</span>
              <span>·</span>
              <span>{activeCase.nbmeWeight}</span>
              <span>·</span>
              <span>{activeCase.siteOfCare}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleFlagCase(activeCase.id);
                  toast(isFlagged ? 'Case unflagged' : 'Case flagged for review');
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                  isFlagged
                    ? 'border-[#D97706] bg-[#D97706]/10 text-[#D97706] dark:border-[#F59E0B] dark:text-[#F59E0B]'
                    : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                )}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Cases</span>
              </button>
            </div>
          </div>

          <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            {activeCase.title}
          </h1>

          {/* Clickable Stepper + Hairline Progress */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
              <span>
                {showSummary
                  ? `COMPLETED · ${activeCase.nodes.length}/${activeCase.nodes.length} NODES`
                  : `NODE ${nodeIndex + 1} OF ${activeCase.nodes.length} · ${activeNode?.physicianTask.toUpperCase()}`}
              </span>
              <div className="flex items-center gap-1.5">
                {activeCase.nodes.map((node, idx) => {
                  const isAnswered = Boolean(answersByNodeId[node.id]);
                  const isCurrent = !showSummary && idx === nodeIndex;
                  const canJump = isAnswered || idx <= nodeIndex || showSummary;
                  const wasMissed = Boolean(
                    state.missedNodes[makeMissedNodeKey(activeCase.id, node.id)]
                  );
                  return (
                    <button
                      key={node.id}
                      type="button"
                      disabled={!canJump}
                      title={canJump ? `Node ${idx + 1}: ${node.stageTitle}` : undefined}
                      onClick={() => {
                        if (!canJump) return;
                        setShowSummary(false);
                        setNodeIndex(idx);
                      }}
                      className={cn(
                        'h-5 min-w-5 rounded border px-1 font-mono text-[10px] font-semibold transition-colors duration-150',
                        canJump ? 'cursor-pointer' : 'cursor-default opacity-40',
                        isCurrent
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : isAnswered
                            ? wasMissed
                              ? 'border-[#DC2626]/60 text-[#DC2626] dark:border-[#EF4444]/60 dark:text-[#EF4444]'
                              : 'border-[#059669]/60 text-[#059669] dark:border-[#10B981]/60 dark:text-[#10B981]'
                            : 'border-[#E4E4E7] text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]'
                      )}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
            <Progress value={progressPct} aria-label="Case node progress" />
          </div>
        </header>

        {/* ==================== DECISION NODE ==================== */}
        {!showSummary && activeNode && (
          <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
            {/* Vignette + Tabular Vitals Strip + Exam/Labs */}
            <section className="space-y-5 py-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  {activeNode.stageTitle}
                </span>
                {nodeIndex > 0 && (
                  <button
                    type="button"
                    onClick={handleGoBack}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    Previous Node
                  </button>
                )}
              </div>

              <p className="text-[15px] leading-[1.7] text-[#18181B] dark:text-[#F4F4F5]">
                {activeNode.vignette}
              </p>

              {/* Tabular Vitals Strip (JetBrains Mono bordered horizontal grid) */}
              <div className="overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
                <div
                  className="grid divide-y divide-[#E4E4E7] dark:divide-[#27272A] sm:divide-x sm:divide-y-0"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(vitalsCells.length, 5)}, minmax(0, 1fr))`,
                  }}
                >
                  {vitalsCells.map((cell, i) => (
                    <div key={`${cell.label}-${i}`} className="px-3 py-2.5">
                      <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        {cell.label}
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {cell.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Physical Exam & Labs/Imaging (flat hairline table rows) */}
              <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7] text-sm dark:divide-[#27272A] dark:border-[#27272A]">
                <div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:gap-4">
                  <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA] sm:col-span-3">
                    Physical Exam
                  </div>
                  <div className="text-[13px] leading-relaxed text-[#18181B] dark:text-[#F4F4F5] sm:col-span-9">
                    {activeNode.exam}
                  </div>
                </div>
                {activeNode.labsOrImaging && (
                  <div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:gap-4">
                    <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA] sm:col-span-3">
                      Labs / Imaging
                    </div>
                    <div className="font-mono text-[12.5px] leading-relaxed text-[#18181B] dark:text-[#F4F4F5] sm:col-span-9">
                      {activeNode.labsOrImaging}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Q-Bank Prompt & Full-Width Flat Answer Rows */}
            <section className="space-y-4 py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {activeNode.prompt}
                </h2>
                <span className="hidden items-center gap-1.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA] sm:inline-flex">
                  <Kbd>1</Kbd>–<Kbd>4</Kbd>
                  <span>select</span>
                  {selectedOptionId && (
                    <>
                      <span>·</span>
                      <Kbd>Enter</Kbd>
                      <span>next</span>
                    </>
                  )}
                </span>
              </div>

              <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
                {activeNode.options.map((opt, idx) => {
                  const isSelected = selectedOptionId === opt.id;
                  const isAnswered = selectedOptionId !== null;

                  let rowClass =
                    'hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/70 border-l-[3px] border-l-transparent';
                  if (isAnswered) {
                    if (opt.isCorrect) {
                      rowClass =
                        'border-l-[3px] border-l-[#059669] bg-[#059669]/[0.05] dark:border-l-[#10B981] dark:bg-[#10B981]/[0.07]';
                    } else if (isSelected && !opt.isCorrect) {
                      rowClass =
                        'border-l-[3px] border-l-[#DC2626] bg-[#DC2626]/[0.05] dark:border-l-[#EF4444] dark:bg-[#EF4444]/[0.07]';
                    } else {
                      rowClass = 'border-l-[3px] border-l-transparent opacity-65';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(opt.id)}
                      className={cn(
                        'flex w-full items-start gap-3.5 px-4 py-3.5 text-left transition-colors duration-150',
                        rowClass
                      )}
                    >
                      <Kbd className="mt-0.5 shrink-0">{idx + 1}</Kbd>
                      <span className="flex-1 text-sm leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                        {opt.label}
                      </span>
                      {isAnswered && opt.isCorrect && (
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669] dark:text-[#10B981]" />
                      )}
                      {isAnswered && isSelected && !opt.isCorrect && (
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626] dark:text-[#EF4444]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Post-Answer Rationale, Error Tags, Push to Anki & Distractor Breakdown */}
            {selectedOptionId !== null && chosenOption && (
              <section className="space-y-6 py-6">
                {/* Optimal Rationale Header + Advance Controls */}
                <div
                  className={cn(
                    'border-l-[3px] pl-4',
                    chosenOption.isCorrect
                      ? 'border-[#059669] dark:border-[#10B981]'
                      : 'border-[#DC2626] dark:border-[#EF4444]'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        'font-mono text-xs font-semibold uppercase tracking-wider',
                        chosenOption.isCorrect
                          ? 'text-[#059669] dark:text-[#10B981]'
                          : 'text-[#DC2626] dark:text-[#EF4444]'
                      )}
                    >
                      {chosenOption.isCorrect
                        ? 'Optimal Management Step'
                        : 'Missed Step · Added to Anki Queue'}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isPushingAnki}
                        onClick={() => void handlePushClick()}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
                      >
                        <Send className="h-3 w-3" />
                        <span>{isPushingAnki ? 'Pushing...' : 'Push to Anki'}</span>
                      </button>

                      {nodeIndex > 0 && (
                        <button
                          type="button"
                          onClick={handleGoBack}
                          className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Previous</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
                      >
                        <span>
                          {nodeIndex + 1 < activeCase.nodes.length
                            ? 'Next Node'
                            : 'Case Takeaways'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {activeNode.correctExplanation}
                  </p>

                  {/* 1-Click Error Tag Selector Pills on Missed Nodes */}
                  {!chosenOption.isCorrect && (
                    <div className="mt-4 pt-3 border-t border-[#E4E4E7] dark:border-[#27272A]">
                      <div className="mb-2 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        Tag Root Cause (Saved to NBME Analytics)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {ERROR_TAGS.map((tag) => {
                          const isTagged = currentMissedRecord?.errorTag === tag;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => {
                                onSetNodeErrorTag(activeCase.id, activeNode.id, tag);
                                toast(isTagged ? `Removed tag: ${tag}` : `Tagged error: ${tag}`);
                              }}
                              className={cn(
                                'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                                isTagged
                                  ? 'border-[#DC2626] bg-[#DC2626] text-white dark:border-[#EF4444] dark:bg-[#EF4444] dark:text-[#09090B]'
                                  : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:border-[#DC2626] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#EF4444] dark:hover:text-[#F4F4F5]'
                              )}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Distractor Breakdown */}
                <div className="space-y-3">
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Distractor Breakdown · Why Wrong vs. When Correct
                  </h3>
                  <div className="divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
                    {activeNode.options
                      .filter((o) => !o.isCorrect)
                      .map((opt) => (
                        <div key={opt.id} className="space-y-1.5 p-3.5 text-xs leading-relaxed">
                          <div className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                            {opt.label}
                          </div>
                          <p className="text-[#52525B] dark:text-[#A1A1AA]">
                            <span className="font-mono text-[11px] font-semibold uppercase text-[#DC2626] dark:text-[#EF4444]">
                              Distractor:{' '}
                            </span>
                            {opt.whyDistractor}
                          </p>
                          <p className="text-[#52525B] dark:text-[#A1A1AA]">
                            <span className="font-mono text-[11px] font-semibold uppercase text-[#059669] dark:text-[#10B981]">
                              Correct When:{' '}
                            </span>
                            {opt.whenCorrect}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ==================== CASE COMPLETION TAKEAWAYS ==================== */}
        {showSummary && (
          <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
            {/* Bottom-Line Shelf Pearl */}
            <section className="space-y-4 py-6">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Bottom-Line Shelf Pearl
              </div>
              <p className="text-[15px] font-medium leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {activeCase.bottomLinePearl}
              </p>
              <div className="grid divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="p-3.5">
                  <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Gold-Standard Test
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {activeCase.goldStandardTest}
                  </p>
                </div>
                <div className="p-3.5">
                  <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Definitive Management
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {activeCase.definitiveManagement}
                  </p>
                </div>
              </div>
            </section>

            {/* Typical vs Atypical Presentation */}
            <section className="py-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#059669] dark:text-[#10B981]">
                    Classic Textbook Presentation
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {activeCase.presentationComparison.classicTextbook.map((item, i) => (
                      <li key={i} className="border-l-2 border-[#E4E4E7] pl-3 dark:border-[#27272A]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706] dark:text-[#F59E0B]">
                    NBME Atypical / High-Yield Traps
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {activeCase.presentationComparison.atypicalTraps.map((item, i) => (
                      <li
                        key={i}
                        className="border-l-2 border-[#D97706]/50 pl-3 dark:border-[#F59E0B]/50"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* OR / Rounds Pimping Pearls (P-key reveal) */}
            <section className="space-y-4 py-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                    OR / Rounds Pimping Pearls · Surgical Recall &amp; BTK
                  </h3>
                  <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    Click a row or press <Kbd>P</Kbd> to reveal attending answers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleAllPimpingPearls}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
                >
                  {activeCase.orPimpingPearls.every((p) => revealedPimpingIds[p.id]) ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide Answers</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Reveal All</span>
                    </>
                  )}
                  <Kbd>P</Kbd>
                </button>
              </div>

              <div className="divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
                {activeCase.orPimpingPearls.map((pearl) => {
                  const isRevealed = Boolean(revealedPimpingIds[pearl.id]);
                  return (
                    <button
                      key={pearl.id}
                      type="button"
                      onClick={() =>
                        setRevealedPimpingIds((prev) => ({
                          ...prev,
                          [pearl.id]: !prev[pearl.id],
                        }))
                      }
                      className="w-full p-4 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium leading-snug text-[#18181B] dark:text-[#F4F4F5]">
                          {pearl.question}
                        </p>
                        <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                          {isRevealed ? 'HIDE' : 'REVEAL'}
                        </span>
                      </div>
                      {isRevealed && (
                        <div className="mt-3 border-l-2 border-[#0F766E] pl-3 text-xs leading-relaxed text-[#52525B] dark:border-[#14B8A6] dark:text-[#A1A1AA]">
                          <p className="text-[#18181B] dark:text-[#F4F4F5]">{pearl.answer}</p>
                          {pearl.highYieldRule && (
                            <p className="mt-1.5 font-mono text-[11px] font-medium text-[#0F766E] dark:text-[#14B8A6]">
                              RULE: {pearl.highYieldRule}
                            </p>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Summary Footer Actions */}
            <section className="flex flex-wrap items-center justify-between gap-3 pt-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Review Previous Nodes
                </button>
                <button
                  type="button"
                  onClick={replayCurrentCase}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay Case
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPushingAnki}
                  onClick={() => void handlePushClick()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Push to Anki
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
                >
                  <span>Back to Shelf Algorithms</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          </div>
        )}
      </article>
    );
  }

  // ==================== CASE INDEX DIRECTORY (/) ====================
  const hasMissedErrors = Object.keys(state.missedNodes).length > 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E4E7] pb-5 dark:border-[#27272A] sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            NBME SURGERY SHELF · {cases.length} ALGORITHMS
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            Shelf Algorithms
          </h1>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Sequential management cases weighted by NBME exam blueprint with distractor breakdowns.
          </p>
        </div>

        <button
          type="button"
          onClick={handleWeightedRandomBlock}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>Weighted Random Block</span>
        </button>
      </div>

      {/* Compact Monospace Error Pattern Strip */}
      {hasMissedErrors && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-2.5 dark:border-[#27272A] dark:bg-[#111113]">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            ERROR PATTERNS · {Object.keys(state.missedNodes).length} MISSED
          </span>
          <div className="flex flex-wrap gap-3 font-mono text-[11px]">
            {ERROR_TAGS.map((tag) => (
              <span
                key={tag}
                className={cn(
                  errorCounts[tag] > 0
                    ? 'font-semibold text-[#DC2626] dark:text-[#EF4444]'
                    : 'text-[#A1A1AA] dark:text-[#52525B]'
                )}
              >
                {tag}: {errorCounts[tag]}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Flat Filter Controls */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <select
          aria-label="Filter by Yield Tier"
          value={yieldFilter}
          onChange={(e) => updateFilterParam({ yield: e.target.value as YieldTier | 'All' })}
          className="h-9 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#18181B] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:focus:border-[#14B8A6]"
        >
          {YIELD_TIERS.map((tier) => (
            <option key={tier} value={tier}>
              {tier === 'All' ? 'Yield: All Tiers' : tier}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Organ System"
          value={systemFilter}
          onChange={(e) => updateFilterParam({ system: e.target.value })}
          className="h-9 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#18181B] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:focus:border-[#14B8A6]"
        >
          <option value="All">System: All</option>
          {organSystems.map((sys) => (
            <option key={sys} value={sys}>
              {sys}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Site of Care"
          value={siteFilter}
          onChange={(e) => updateFilterParam({ site: e.target.value as SiteOfCare | 'All' })}
          className="h-9 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#18181B] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:focus:border-[#14B8A6]"
        >
          {SITES_OF_CARE.map((site) => (
            <option key={site} value={site}>
              {site === 'All' ? 'Site: All' : site}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => updateFilterParam({ flagged: !flaggedOrMissedOnly })}
          className={cn(
            'h-9 rounded-md border px-3 text-xs font-medium transition-colors duration-150',
            flaggedOrMissedOnly
              ? 'border-[#D97706] bg-[#D97706]/10 text-[#D97706] dark:border-[#F59E0B] dark:text-[#F59E0B]'
              : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
          )}
        >
          {flaggedOrMissedOnly ? 'Flagged / Missed: ON' : 'Flagged / Missed Only'}
        </button>
      </div>

      {/* Hairline-Separated Case Directory Table */}
      {filteredCases.length === 0 ? (
        <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] py-12 text-center dark:border-[#27272A] dark:bg-[#111113]">
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
            No cases match the active filters.
          </p>
          <button
            type="button"
            onClick={() => setSearchParams({}, { replace: true })}
            className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:text-[#F4F4F5]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
          {filteredCases.map((c) => {
            const isCompleted = state.completedCaseIds.includes(c.id);
            const isFlagged = state.flaggedCaseIds.includes(c.id);
            const missedCount = c.nodes.filter((n) =>
              Boolean(state.missedNodes[makeMissedNodeKey(c.id, n.id)])
            ).length;

            return (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-3 p-4 transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    <span className={cn('h-1.5 w-1.5 rounded-full', yieldDotColor(c.yieldTier))} />
                    <span>{c.yieldTier}</span>
                    <span>·</span>
                    <span>{c.nbmeWeight}</span>
                    <span>·</span>
                    <span>{c.siteOfCare}</span>
                    {isCompleted && (
                      <>
                        <span>·</span>
                        <span className="text-[#059669] dark:text-[#10B981]">DONE</span>
                      </>
                    )}
                    {missedCount > 0 && (
                      <>
                        <span>·</span>
                        <span className="text-[#DC2626] dark:text-[#EF4444]">
                          {missedCount} MISSED
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openCase(c)}
                    className="block text-left text-[15px] font-semibold text-[#18181B] transition-colors duration-150 hover:text-[#0F766E] dark:text-[#F4F4F5] dark:hover:text-[#14B8A6]"
                  >
                    {c.title}
                  </button>

                  <p className="text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    {c.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                    {c.nodes.length} nodes · {c.estimatedMinutes}m
                  </span>
                  <button
                    type="button"
                    aria-label={`Flag ${c.title}`}
                    onClick={() => onToggleFlagCase(c.id)}
                    className={cn(
                      'rounded-md border p-1.5 transition-colors duration-150',
                      isFlagged
                        ? 'border-[#D97706] text-[#D97706] dark:border-[#F59E0B] dark:text-[#F59E0B]'
                        : 'border-[#E4E4E7] text-[#A1A1AA] hover:text-[#18181B] dark:border-[#27272A] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openCase(c)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
                  >
                    <span>{isCompleted ? 'Review' : 'Start'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
