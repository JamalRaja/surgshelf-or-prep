import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Filter,
  RotateCcw,
  Shuffle,
  Sparkles,
  Stethoscope,
  Tag,
  XCircle,
} from 'lucide-react';
import {
  ERROR_TAGS,
  type ErrorTag,
  type PersistedState,
  type ShelfCase,
  type SiteOfCare,
  type YieldTier,
} from '../../types/clinical';
import { makeMissedNodeKey } from '../../utils/storage';

interface ShelfModeProps {
  cases: ShelfCase[];
  organSystems: string[];
  state: PersistedState;
  onRecordMissedNode: (caseId: string, nodeId: string, selectedOptionId: string) => void;
  onSetNodeErrorTag: (caseId: string, nodeId: string, tag: ErrorTag) => void;
  onMarkCaseCompleted: (caseId: string) => void;
  onToggleFlagCase: (caseId: string) => void;
  onToggleTimer: () => void;
}

const YIELD_TIERS: Array<YieldTier | 'All'> = ['All', 'High Yield', 'Medium Yield', 'Low Yield'];
const SITES_OF_CARE: Array<SiteOfCare | 'All'> = ['All', 'ED', 'Inpatient', 'Ambulatory'];

export function yieldBadgeClass(tier: YieldTier): string {
  switch (tier) {
    case 'High Yield':
      return 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40';
    case 'Medium Yield':
      return 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/40';
    case 'Low Yield':
      return 'bg-slate-700/60 text-slate-300 ring-1 ring-slate-600/60';
  }
}

export default function ShelfMode({
  cases,
  organSystems,
  state,
  onRecordMissedNode,
  onSetNodeErrorTag,
  onMarkCaseCompleted,
  onToggleFlagCase,
  onToggleTimer,
}: ShelfModeProps) {
  // Filters
  const [yieldFilter, setYieldFilter] = useState<YieldTier | 'All'>('All');
  const [systemFilter, setSystemFilter] = useState<string>('All');
  const [siteFilter, setSiteFilter] = useState<SiteOfCare | 'All'>('All');
  const [flaggedOrMissedOnly, setFlaggedOrMissedOnly] = useState<boolean>(false);

  // Active case state
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [nodeIndex, setNodeIndex] = useState<number>(0);
  const [answersByNodeId, setAnswersByNodeId] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [revealedPimpingIds, setRevealedPimpingIds] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(90);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? null,
    [cases, activeCaseId]
  );

  const activeNode = activeCase && !showSummary ? activeCase.nodes[nodeIndex] ?? null : null;
  const selectedOptionId = activeNode ? (answersByNodeId[activeNode.id] ?? null) : null;

  // Compute error pattern counts across all persisted missed nodes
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

  const totalTaggedErrors = Object.values(errorCounts).reduce((sum, n) => sum + n, 0);

  // Filtered cases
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

  const startCase = useCallback((caseId: string) => {
    setActiveCaseId(caseId);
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
      for (let i = 0; i < weight; i++) {
        weighted.push(c);
      }
    }
    const chosen = weighted[Math.floor(Math.random() * weighted.length)];
    if (chosen) {
      startCase(chosen.id);
    }
  }, [filteredCases, cases, startCase]);

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (!activeCase || !activeNode || selectedOptionId !== null) return;
      setAnswersByNodeId((prev) => ({ ...prev, [activeNode.id]: optionId }));
      const chosen = activeNode.options.find((o) => o.id === optionId);
      if (chosen && !chosen.isCorrect) {
        onRecordMissedNode(activeCase.id, activeNode.id, optionId);
      }
    },
    [activeCase, activeNode, selectedOptionId, onRecordMissedNode]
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
    if (nodeIndex > 0) {
      setNodeIndex((prev) => prev - 1);
    }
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

  // 90-second pace timer countdown
  useEffect(() => {
    if (!state.timerEnabled || !activeNode || selectedOptionId !== null) return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.timerEnabled, activeNode, selectedOptionId, secondsLeft]);

  // Keyboard shortcuts: 1-4 answer, P reveal pimping pearl, Enter/Space advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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

  // ==================== ACTIVE CASE VIEW ====================
  if (activeCase) {
    const isFlagged = state.flaggedCaseIds.includes(activeCase.id);
    const missedKey = activeNode ? makeMissedNodeKey(activeCase.id, activeNode.id) : '';
    const currentMissedRecord = missedKey ? state.missedNodes[missedKey] : undefined;
    const chosenOption = activeNode?.options.find((o) => o.id === selectedOptionId) ?? null;

    return (
      <div className="space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveCaseId(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Cases
            </button>
            <h2 className="text-base font-bold text-white sm:text-lg">{activeCase.title}</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${yieldBadgeClass(activeCase.yieldTier)}`}
            >
              {activeCase.yieldTier} · {activeCase.nbmeWeight}
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300 ring-1 ring-slate-700">
              {activeCase.siteOfCare}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* 90-Second Pace Timer */}
            <button
              type="button"
              onClick={onToggleTimer}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ring-1 ${
                state.timerEnabled
                  ? secondsLeft <= 20
                    ? 'bg-rose-500/20 text-rose-200 ring-rose-500/50'
                    : 'bg-cyan-500/15 text-cyan-200 ring-cyan-400/40'
                  : 'bg-slate-950 text-slate-400 ring-slate-700 hover:text-slate-200'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {state.timerEnabled ? (
                <span>{secondsLeft}s left</span>
              ) : (
                <span>90s Timer: Off</span>
              )}
            </button>

            {/* Flag Case */}
            <button
              type="button"
              onClick={() => onToggleFlagCase(activeCase.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ring-1 ${
                isFlagged
                  ? 'bg-amber-500/20 text-amber-200 ring-amber-400/40'
                  : 'bg-slate-950 text-slate-400 ring-slate-700 hover:text-slate-200'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
            </button>
          </div>
        </div>

        {/* Progress Steps (clickable for already-answered nodes) */}
        <div className="flex items-center gap-2">
          {activeCase.nodes.map((node, idx) => {
            const isAnswered = Boolean(answersByNodeId[node.id]);
            const isCurrent = !showSummary && idx === nodeIndex;
            const canJump = isAnswered || idx <= nodeIndex || showSummary;
            const wasMissed = Boolean(state.missedNodes[makeMissedNodeKey(activeCase.id, node.id)]);
            return (
              <button
                key={node.id}
                type="button"
                disabled={!canJump}
                title={canJump ? `Jump to Node ${idx + 1}: ${node.stageTitle}` : undefined}
                onClick={() => {
                  if (!canJump) return;
                  setShowSummary(false);
                  setNodeIndex(idx);
                }}
                className={`h-2.5 flex-1 rounded-full transition-all ${
                  canJump ? 'cursor-pointer hover:brightness-125' : 'cursor-default'
                } ${
                  isCurrent
                    ? 'bg-cyan-400'
                    : isAnswered
                      ? wasMissed
                        ? 'bg-rose-500/75'
                        : 'bg-emerald-500/80'
                      : 'bg-slate-800'
                }`}
              />
            );
          })}
        </div>

        {/* ==================== DECISION NODE ==================== */}
        {!showSummary && activeNode && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/20">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {nodeIndex > 0 && (
                    <button
                      type="button"
                      onClick={handleGoBack}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/60 hover:text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Previous Node</span>
                    </button>
                  )}
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    {activeNode.stageTitle} ({nodeIndex + 1} of {activeCase.nodes.length})
                  </span>
                </div>
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/40">
                  Physician Task: {activeNode.physicianTask}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-slate-100 sm:text-base">
                {activeNode.vignette}
              </p>

              {/* Clinical Data Grid */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                    Vitals
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">{activeNode.vitals}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    Physical Exam
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">{activeNode.exam}</p>
                </div>
                {activeNode.labsOrImaging && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 sm:col-span-2 lg:col-span-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                      Labs / Imaging
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {activeNode.labsOrImaging}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-slate-800 pt-4">
                <h3 className="text-sm font-bold text-white sm:text-base">{activeNode.prompt}</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Shortcuts: press <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">1</kbd>–
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">4</kbd> to answer
                  {selectedOptionId && (
                    <>
                      {' · '}
                      <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">Enter</kbd> to
                      continue
                    </>
                  )}
                </p>
              </div>

              {/* Options */}
              <div className="mt-4 space-y-2.5">
                {activeNode.options.map((opt, idx) => {
                  const isSelected = selectedOptionId === opt.id;
                  const isAnswered = selectedOptionId !== null;
                  let btnStyle =
                    'border-slate-700/80 bg-slate-950/70 text-slate-200 hover:border-cyan-500/60 hover:bg-slate-900';
                  if (isAnswered) {
                    if (opt.isCorrect) {
                      btnStyle =
                        'border-emerald-500/70 bg-emerald-500/15 text-emerald-100';
                    } else if (isSelected && !opt.isCorrect) {
                      btnStyle = 'border-rose-500/70 bg-rose-500/15 text-rose-100';
                    } else {
                      btnStyle = 'border-slate-800 bg-slate-950/40 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition ${btnStyle}`}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800/90 text-xs font-bold text-slate-200">
                        {idx + 1}
                      </span>
                      <span className="flex-1 font-medium leading-snug">{opt.label}</span>
                      {isAnswered && opt.isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      )}
                      {isAnswered && isSelected && !opt.isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Post-Answer Feedback, 1-Click Error Tagging & Distractor Breakdown */}
            {selectedOptionId !== null && chosenOption && (
              <div className="space-y-4">
                {/* Banner + Next Button */}
                <div
                  className={`rounded-2xl border p-4 ${
                    chosenOption.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-950/30'
                      : 'border-rose-500/40 bg-rose-950/30'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm font-bold">
                        {chosenOption.isCorrect ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            <span className="text-emerald-300">Correct Next Step</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-rose-400" />
                            <span className="text-rose-300">
                              Missed Node — Queued for Anki Export
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-slate-200">
                        {activeNode.correctExplanation}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {nodeIndex > 0 && (
                        <button
                          type="button"
                          onClick={handleGoBack}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>Previous Node</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
                      >
                        <span>
                          {nodeIndex + 1 < activeCase.nodes.length
                            ? 'Next Decision Node'
                            : 'View Case Takeaways'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* 1-Click Error Tagging on Missed Nodes */}
                  {!chosenOption.isCorrect && (
                    <div className="mt-4 border-t border-rose-500/25 pt-3">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-200">
                        <Tag className="h-3.5 w-3.5" />
                        <span>1-Click Error Tag (persisted to your Error Pattern bar):</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {ERROR_TAGS.map((tag) => {
                          const isTagged = currentMissedRecord?.errorTag === tag;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => onSetNodeErrorTag(activeCase.id, activeNode.id, tag)}
                              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                                isTagged
                                  ? 'bg-rose-500 text-white shadow-sm'
                                  : 'bg-slate-900/90 text-slate-300 ring-1 ring-slate-700 hover:ring-rose-400/60'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Key Distractor Breakdown */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Key Distractor Breakdown — Why Wrong &amp; When It WOULD Be Correct
                  </h4>
                  <div className="space-y-3">
                    {activeNode.options
                      .filter((o) => !o.isCorrect)
                      .map((opt) => (
                        <div
                          key={opt.id}
                          className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs leading-relaxed"
                        >
                          <div className="font-semibold text-slate-100">{opt.label}</div>
                          <p className="mt-1 text-rose-300/90">
                            <span className="font-semibold text-rose-300">NBME Distractor: </span>
                            {opt.whyDistractor}
                          </p>
                          <p className="mt-1 text-emerald-300/90">
                            <span className="font-semibold text-emerald-300">
                              When It WOULD Be Correct:{' '}
                            </span>
                            {opt.whenCorrect}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== CASE COMPLETION SUMMARY ==================== */}
        {showSummary && (
          <div className="space-y-5">
            {/* Bottom-Line Shelf Pearl */}
            <div className="rounded-2xl border border-cyan-500/40 bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-900 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Sparkles className="h-4 w-4" />
                <span>Bottom-Line Shelf Pearl</span>
              </div>
              <p className="mt-2 text-base font-medium leading-relaxed text-white">
                {activeCase.bottomLinePearl}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    Gold-Standard Diagnostic Test
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-200">
                    {activeCase.goldStandardTest}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Definitive Management
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-200">
                    {activeCase.definitiveManagement}
                  </p>
                </div>
              </div>
            </div>

            {/* Typical vs Atypical Presentation Card */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5">
                <h3 className="text-sm font-bold text-emerald-300">
                  Classic Textbook Presentation
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-200">
                  {activeCase.presentationComparison.classicTextbook.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-amber-500/35 bg-slate-900/80 p-5">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  <span>NBME Atypical / High-Yield Traps</span>
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-200">
                  {activeCase.presentationComparison.atypicalTraps.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* OR / Rounds Pimping Pearl (Surgical Recall & BTK Style) */}
            <div className="rounded-2xl border border-indigo-500/40 bg-indigo-950/25 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                    <Stethoscope className="h-4 w-4" />
                    <span>OR / Rounds Pimping Pearl (Surgical Recall &amp; BTK Style)</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Click any card or press{' '}
                    <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-indigo-200">
                      P
                    </kbd>{' '}
                    to reveal attending answers
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleAllPimpingPearls}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/40 transition hover:bg-indigo-500/30"
                >
                  {activeCase.orPimpingPearls.every((p) => revealedPimpingIds[p.id]) ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide Answers (P)</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Reveal Answers (P)</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 space-y-3">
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
                      className="w-full rounded-xl border border-indigo-500/30 bg-slate-950/75 p-4 text-left transition hover:border-indigo-400/60"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-white">{pearl.question}</p>
                        <span className="shrink-0 rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
                          {isRevealed ? 'Hide' : 'Tap / P'}
                        </span>
                      </div>
                      {isRevealed && (
                        <div className="mt-3 border-t border-indigo-500/20 pt-3 text-xs leading-relaxed text-cyan-100">
                          <p>{pearl.answer}</p>
                          {pearl.highYieldRule && (
                            <p className="mt-2 font-semibold text-amber-300">
                              Rule: {pearl.highYieldRule}
                            </p>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/60 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Review Previous Nodes
                </button>
                <button
                  type="button"
                  onClick={() => startCase(activeCase.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
                >
                  <RotateCcw className="h-4 w-4" />
                  Replay Case
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveCaseId(null)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
              >
                Back to Shelf Cases
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== CASE BROWSER & FILTER HUB ====================
  return (
    <div className="space-y-6">
      {/* Hero / Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/30 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            NBME-Weighted Shelf Algorithm Trainer
          </h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Sequential decision nodes with classic NBME distractors, atypical traps, and OR pimping
            pearls.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTimer}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ring-1 ${
              state.timerEnabled
                ? 'bg-cyan-500/20 text-cyan-200 ring-cyan-400/40'
                : 'bg-slate-950 text-slate-300 ring-slate-700 hover:text-white'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>90s Shelf Pace Timer: {state.timerEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <button
            type="button"
            onClick={handleWeightedRandomBlock}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-cyan-400 sm:text-sm"
          >
            <Shuffle className="h-4 w-4" />
            <span>Weighted Random Shelf Block</span>
          </button>
        </div>
      </div>

      {/* Compact Error Pattern Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Tag className="h-3.5 w-3.5 text-rose-400" />
            <span>Error Pattern Summary</span>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
              {Object.keys(state.missedNodes).length} Missed Nodes · {totalTaggedErrors} Tagged
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ERROR_TAGS.map((tag) => (
              <span
                key={tag}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  errorCounts[tag] > 0
                    ? 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/35'
                    : 'bg-slate-950/70 text-slate-500 ring-1 ring-slate-800'
                }`}
              >
                <span>{tag}</span>
                <span className="font-bold">{errorCounts[tag]}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Multi-Facet Filter Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Filter className="h-3.5 w-3.5 text-cyan-400" />
          <span>Filter Cases</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Yield Tier */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Yield Tier
            </label>
            <select
              aria-label="Filter by Yield Tier"
              value={yieldFilter}
              onChange={(e) => setYieldFilter(e.target.value as YieldTier | 'All')}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {YIELD_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
          </div>

          {/* Organ System */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Organ System
            </label>
            <select
              aria-label="Filter by Organ System"
              value={systemFilter}
              onChange={(e) => setSystemFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              <option value="All">All Systems</option>
              {organSystems.map((sys) => (
                <option key={sys} value={sys}>
                  {sys}
                </option>
              ))}
            </select>
          </div>

          {/* Site of Care */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Site of Care
            </label>
            <select
              aria-label="Filter by Site of Care"
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value as SiteOfCare | 'All')}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {SITES_OF_CARE.map((site) => (
                <option key={site} value={site}>
                  {site}
                </option>
              ))}
            </select>
          </div>

          {/* Flagged / Missed Toggle */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setFlaggedOrMissedOnly((prev) => !prev)}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                flaggedOrMissedOnly
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
              }`}
            >
              {flaggedOrMissedOnly ? 'Showing: Flagged / Missed Only' : 'Flagged / Missed Only'}
            </button>
          </div>
        </div>
      </div>

      {/* Case Grid */}
      {filteredCases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center">
          <p className="text-sm font-medium text-slate-300">No cases match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setYieldFilter('All');
              setSystemFilter('All');
              setSiteFilter('All');
              setFlaggedOrMissedOnly(false);
            }}
            className="mt-3 rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-slate-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCases.map((c) => {
            const isCompleted = state.completedCaseIds.includes(c.id);
            const isFlagged = state.flaggedCaseIds.includes(c.id);
            const missedCount = c.nodes.filter((n) =>
              Boolean(state.missedNodes[makeMissedNodeKey(c.id, n.id)])
            ).length;

            return (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-5 transition hover:border-cyan-500/40"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${yieldBadgeClass(c.yieldTier)}`}
                    >
                      {c.yieldTier}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                        {c.siteOfCare}
                      </span>
                      <button
                        type="button"
                        aria-label={`Flag ${c.title}`}
                        onClick={() => onToggleFlagCase(c.id)}
                        className={`rounded-lg p-1 transition ${
                          isFlagged
                            ? 'text-amber-300 hover:text-amber-200'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-white">{c.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-cyan-400/90">{c.nbmeWeight}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{c.summary}</p>
                </div>

                <div className="mt-5 border-t border-slate-800 pt-3.5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>
                      {c.nodes.length} Decision Nodes · ~{c.estimatedMinutes} min
                    </span>
                    <div className="flex items-center gap-2">
                      {missedCount > 0 && (
                        <span className="font-semibold text-rose-300">{missedCount} missed</span>
                      )}
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startCase(c.id)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2.5 text-xs font-bold text-white transition hover:bg-cyan-500 hover:text-slate-950"
                  >
                    <span>{isCompleted ? 'Review Case' : 'Start Case'}</span>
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
