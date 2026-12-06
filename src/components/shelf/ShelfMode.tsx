import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
import { findCaseByParam, getCaseSlug } from '../../utils/routes';
import { CopyLinkButton } from '../common/CopyLinkButton';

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

export function yieldBadgeClass(tier: YieldTier): string {
  switch (tier) {
    case 'High Yield':
      return 'bg-rose-100 text-rose-800 ring-1 ring-rose-400/60 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/40';
    case 'Medium Yield':
      return 'bg-amber-100 text-amber-900 ring-1 ring-amber-400/60 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/40';
    case 'Low Yield':
      return 'bg-slate-200 text-slate-700 ring-1 ring-slate-300 dark:bg-slate-700/60 dark:text-slate-300 dark:ring-slate-600/60';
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
  const { caseId: caseParam } = useParams<{ caseId?: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Derive filters directly from URL query parameters so /?yield=high&site=ed works seamlessly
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

  // Resolve active case from URL param
  const activeCase = useMemo(
    () => findCaseByParam(cases, caseParam),
    [cases, caseParam]
  );

  // Active case run state
  const [nodeIndex, setNodeIndex] = useState<number>(0);
  const [answersByNodeId, setAnswersByNodeId] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [revealedPimpingIds, setRevealedPimpingIds] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(90);

  // Reset run state whenever navigating to a different case
  useEffect(() => {
    setNodeIndex(0);
    setAnswersByNodeId({});
    setShowSummary(false);
    setRevealedPimpingIds({});
    setSecondsLeft(90);
  }, [activeCase?.id]);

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
      for (let i = 0; i < weight; i++) {
        weighted.push(c);
      }
    }
    const chosen = weighted[Math.floor(Math.random() * weighted.length)];
    if (chosen) {
      openCase(chosen);
    }
  }, [filteredCases, cases, openCase]);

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

  // Unknown deep-link slug fallback
  if (caseParam && !activeCase) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Case Not Found</h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          No Shelf case matched <code>/case/{caseParam}</code>.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Shelf Cases
        </button>
      </div>
    );
  }

  // ==================== ACTIVE CASE VIEW ====================
  if (activeCase) {
    const isFlagged = state.flaggedCaseIds.includes(activeCase.id);
    const missedKey = activeNode ? makeMissedNodeKey(activeCase.id, activeNode.id) : '';
    const currentMissedRecord = missedKey ? state.missedNodes[missedKey] : undefined;
    const chosenOption = activeNode?.options.find((o) => o.id === selectedOptionId) ?? null;
    const caseDirectPath = `/case/${getCaseSlug(activeCase)}`;

    return (
      <div className="space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Cases
            </button>
            <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
              {activeCase.title}
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${yieldBadgeClass(activeCase.yieldTier)}`}
            >
              {activeCase.yieldTier} · {activeCase.nbmeWeight}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
              {activeCase.siteOfCare}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Copy Direct Link */}
            <CopyLinkButton path={caseDirectPath} />

            {/* 90-Second Pace Timer */}
            <button
              type="button"
              onClick={onToggleTimer}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ring-1 ${
                state.timerEnabled
                  ? secondsLeft <= 20
                    ? 'bg-rose-100 text-rose-800 ring-rose-400/60 dark:bg-rose-500/20 dark:text-rose-200 dark:ring-rose-500/50'
                    : 'bg-cyan-100 text-cyan-900 ring-cyan-400/60 dark:bg-cyan-500/15 dark:text-cyan-200 dark:ring-cyan-400/40'
                  : 'bg-white text-slate-600 ring-slate-300 hover:text-slate-900 dark:bg-slate-950 dark:text-slate-400 dark:ring-slate-700 dark:hover:text-slate-200'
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
                  ? 'bg-amber-100 text-amber-900 ring-amber-400/60 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/40'
                  : 'bg-white text-slate-600 ring-slate-300 hover:text-slate-900 dark:bg-slate-950 dark:text-slate-400 dark:ring-slate-700 dark:hover:text-slate-200'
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
                  canJump ? 'cursor-pointer hover:brightness-110' : 'cursor-default'
                } ${
                  isCurrent
                    ? 'bg-cyan-600 dark:bg-cyan-400'
                    : isAnswered
                      ? wasMissed
                        ? 'bg-rose-500/80'
                        : 'bg-emerald-500/85'
                      : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            );
          })}
        </div>

        {/* ==================== DECISION NODE ==================== */}
        {!showSummary && activeNode && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-lg dark:shadow-black/20">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {nodeIndex > 0 && (
                    <button
                      type="button"
                      onClick={handleGoBack}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-cyan-400/60 dark:hover:text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Previous Node</span>
                    </button>
                  )}
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                    {activeNode.stageTitle} ({nodeIndex + 1} of {activeCase.nodes.length})
                  </span>
                </div>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 ring-1 ring-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/40">
                  Physician Task: {activeNode.physicianTask}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100 sm:text-base">
                {activeNode.vignette}
              </p>

              {/* Clinical Data Grid */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/75">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                    Vitals
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                    {activeNode.vitals}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/75">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                    Physical Exam
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                    {activeNode.exam}
                  </p>
                </div>
                {activeNode.labsOrImaging && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/75 sm:col-span-2 lg:col-span-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      Labs / Imaging
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                      {activeNode.labsOrImaging}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  {activeNode.prompt}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Shortcuts: press{' '}
                  <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:border-0 dark:bg-slate-800 dark:text-slate-200">
                    1
                  </kbd>
                  –
                  <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:border-0 dark:bg-slate-800 dark:text-slate-200">
                    4
                  </kbd>{' '}
                  to answer
                  {selectedOptionId && (
                    <>
                      {' · '}
                      <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:border-0 dark:bg-slate-800 dark:text-slate-200">
                        Enter
                      </kbd>{' '}
                      to continue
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
                    'border-slate-300 bg-slate-50 text-slate-900 hover:border-cyan-500 hover:bg-cyan-50/40 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:border-cyan-500/60 dark:hover:bg-slate-900';
                  if (isAnswered) {
                    if (opt.isCorrect) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/70 dark:bg-emerald-500/15 dark:text-emerald-100';
                    } else if (isSelected && !opt.isCorrect) {
                      btnStyle =
                        'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500/70 dark:bg-rose-500/15 dark:text-rose-100';
                    } else {
                      btnStyle =
                        'border-slate-200 bg-slate-50/60 text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400';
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
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-200 text-xs font-bold text-slate-800 dark:bg-slate-800/90 dark:text-slate-200">
                        {idx + 1}
                      </span>
                      <span className="flex-1 font-medium leading-snug">{opt.label}</span>
                      {isAnswered && opt.isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {isAnswered && isSelected && !opt.isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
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
                      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-950/30'
                      : 'border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-950/30'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm font-bold">
                        {chosenOption.isCorrect ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-800 dark:text-emerald-300">
                              Correct Next Step
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                            <span className="text-rose-800 dark:text-rose-300">
                              Missed Node — Queued for Anki Export
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                        {activeNode.correctExplanation}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {nodeIndex > 0 && (
                        <button
                          type="button"
                          onClick={handleGoBack}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-white"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>Previous Node</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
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
                    <div className="mt-4 border-t border-rose-300/70 pt-3 dark:border-rose-500/25">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-800 dark:text-rose-200">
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
                                  ? 'bg-rose-600 text-white shadow-sm dark:bg-rose-500'
                                  : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:ring-rose-500 dark:bg-slate-900/90 dark:text-slate-300 dark:ring-slate-700 dark:hover:ring-rose-400/60'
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
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Key Distractor Breakdown — Why Wrong &amp; When It WOULD Be Correct
                  </h4>
                  <div className="space-y-3">
                    {activeNode.options
                      .filter((o) => !o.isCorrect)
                      .map((opt) => (
                        <div
                          key={opt.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-950/75"
                        >
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {opt.label}
                          </div>
                          <p className="mt-1 text-rose-800 dark:text-rose-300/90">
                            <span className="font-semibold text-rose-700 dark:text-rose-300">
                              NBME Distractor:{' '}
                            </span>
                            {opt.whyDistractor}
                          </p>
                          <p className="mt-1 text-emerald-800 dark:text-emerald-300/90">
                            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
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
            <div className="rounded-2xl border border-cyan-300 bg-gradient-to-br from-cyan-50 via-white to-white p-5 dark:border-cyan-500/40 dark:from-cyan-950/40 dark:via-slate-900 dark:to-slate-900">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">
                <Sparkles className="h-4 w-4" />
                <span>Bottom-Line Shelf Pearl</span>
              </div>
              <p className="mt-2 text-base font-medium leading-relaxed text-slate-900 dark:text-white">
                {activeCase.bottomLinePearl}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white/90 p-3 dark:border-slate-800 dark:bg-slate-950/70">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                    Gold-Standard Diagnostic Test
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                    {activeCase.goldStandardTest}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white/90 p-3 dark:border-slate-800 dark:bg-slate-950/70">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Definitive Management
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                    {activeCase.definitiveManagement}
                  </p>
                </div>
              </div>
            </div>

            {/* Typical vs Atypical Presentation Card */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-300 bg-white p-5 dark:border-emerald-500/30 dark:bg-slate-900/80">
                <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  Classic Textbook Presentation
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeCase.presentationComparison.classicTextbook.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-amber-300 bg-white p-5 dark:border-amber-500/35 dark:bg-slate-900/80">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  <span>NBME Atypical / High-Yield Traps</span>
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeCase.presentationComparison.atypicalTraps.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600 dark:bg-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* OR / Rounds Pimping Pearl (Surgical Recall & BTK Style) */}
            <div className="rounded-2xl border border-indigo-300 bg-indigo-50/70 p-5 dark:border-indigo-500/40 dark:bg-indigo-950/25">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                    <Stethoscope className="h-4 w-4" />
                    <span>OR / Rounds Pimping Pearl (Surgical Recall &amp; BTK Style)</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Click any card or press{' '}
                    <kbd className="rounded border border-indigo-300 bg-white px-1.5 py-0.5 font-mono text-indigo-800 dark:border-0 dark:bg-slate-800 dark:text-indigo-200">
                      P
                    </kbd>{' '}
                    to reveal attending answers
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleAllPimpingPearls}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200 dark:ring-1 dark:ring-indigo-400/40 dark:hover:bg-indigo-500/30"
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
                      className="w-full rounded-xl border border-indigo-200 bg-white p-4 text-left transition hover:border-indigo-400 dark:border-indigo-500/30 dark:bg-slate-950/75 dark:hover:border-indigo-400/60"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {pearl.question}
                        </p>
                        <span className="shrink-0 rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300">
                          {isRevealed ? 'Hide' : 'Tap / P'}
                        </span>
                      </div>
                      {isRevealed && (
                        <div className="mt-3 border-t border-indigo-200 pt-3 text-xs leading-relaxed text-slate-800 dark:border-indigo-500/20 dark:text-cyan-100">
                          <p>{pearl.answer}</p>
                          {pearl.highYieldRule && (
                            <p className="mt-2 font-semibold text-amber-800 dark:text-amber-300">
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-cyan-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-400/60 dark:hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Review Previous Nodes
                </button>
                <button
                  type="button"
                  onClick={replayCurrentCase}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <RotateCcw className="h-4 w-4" />
                  Replay Case
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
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
  const activeQueryString = searchParams.toString();
  const shareFilterPath = activeQueryString ? `/?${activeQueryString}` : '/';

  return (
    <div className="space-y-6">
      {/* Hero / Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-cyan-50 p-5 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-cyan-950/30 dark:shadow-none sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            NBME-Weighted Shelf Algorithm Trainer
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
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
                ? 'bg-cyan-100 text-cyan-900 ring-cyan-500/50 dark:bg-cyan-500/20 dark:text-cyan-200 dark:ring-cyan-400/40'
                : 'bg-white text-slate-700 ring-slate-300 hover:text-slate-900 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-700 dark:hover:text-white'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>90s Shelf Pace Timer: {state.timerEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <button
            type="button"
            onClick={handleWeightedRandomBlock}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 sm:text-sm"
          >
            <Shuffle className="h-4 w-4" />
            <span>Weighted Random Shelf Block</span>
          </button>
        </div>
      </div>

      {/* Compact Error Pattern Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Tag className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
            <span>Error Pattern Summary</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {Object.keys(state.missedNodes).length} Missed Nodes · {totalTaggedErrors} Tagged
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ERROR_TAGS.map((tag) => (
              <span
                key={tag}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  errorCounts[tag] > 0
                    ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-400/50 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/35'
                    : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200 dark:bg-slate-950/70 dark:text-slate-500 dark:ring-slate-800'
                }`}
              >
                <span>{tag}</span>
                <span className="font-bold">{errorCounts[tag]}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Multi-Facet Filter Bar (Synced with URL Query Params) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Filter className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>Filter Cases</span>
          </div>
          {activeQueryString && (
            <CopyLinkButton path={shareFilterPath} label="Copy Filtered Block Link" />
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Yield Tier */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              Yield Tier
            </label>
            <select
              aria-label="Filter by Yield Tier"
              value={yieldFilter}
              onChange={(e) => updateFilterParam({ yield: e.target.value as YieldTier | 'All' })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400"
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
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              Organ System
            </label>
            <select
              aria-label="Filter by Organ System"
              value={systemFilter}
              onChange={(e) => updateFilterParam({ system: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400"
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
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              Site of Care
            </label>
            <select
              aria-label="Filter by Site of Care"
              value={siteFilter}
              onChange={(e) => updateFilterParam({ site: e.target.value as SiteOfCare | 'All' })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400"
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
              onClick={() => updateFilterParam({ flagged: !flaggedOrMissedOnly })}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                flaggedOrMissedOnly
                  ? 'border-amber-500 bg-amber-100 text-amber-900 dark:border-amber-400/60 dark:bg-amber-500/15 dark:text-amber-200'
                  : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-500'
              }`}
            >
              {flaggedOrMissedOnly ? 'Showing: Flagged / Missed Only' : 'Flagged / Missed Only'}
            </button>
          </div>
        </div>
      </div>

      {/* Case Grid */}
      {filteredCases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No cases match your current filters.
          </p>
          <button
            type="button"
            onClick={() => setSearchParams({}, { replace: true })}
            className="mt-3 rounded-lg bg-slate-200 px-3.5 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-cyan-300 dark:hover:bg-slate-700"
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
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-cyan-500 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none dark:hover:border-cyan-500/40"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${yieldBadgeClass(c.yieldTier)}`}
                    >
                      {c.yieldTier}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {c.siteOfCare}
                      </span>
                      <button
                        type="button"
                        aria-label={`Flag ${c.title}`}
                        onClick={() => onToggleFlagCase(c.id)}
                        className={`rounded-lg p-1 transition ${
                          isFlagged
                            ? 'text-amber-600 hover:text-amber-500 dark:text-amber-300 dark:hover:text-amber-200'
                            : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {c.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-cyan-700 dark:text-cyan-400/90">
                    {c.nbmeWeight}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-3.5 dark:border-slate-800">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {c.nodes.length} Decision Nodes · ~{c.estimatedMinutes} min
                    </span>
                    <div className="flex items-center gap-2">
                      {missedCount > 0 && (
                        <span className="font-semibold text-rose-700 dark:text-rose-300">
                          {missedCount} missed
                        </span>
                      )}
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCase(c)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition hover:bg-cyan-600 dark:bg-slate-800 dark:hover:bg-cyan-500 dark:hover:text-slate-950"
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
