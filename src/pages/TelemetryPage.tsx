import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react';
import {
  ACLS_PROTOCOLS,
  QT_PROLONGING_DRUGS,
  STEMI_TERRITORIES,
  TELEMETRY_RHYTHMS,
  TWELVE_LEAD_GRID,
  type RhythmId,
  type StemiTerritoryId,
} from '../data/telemetryRhythms';
import {
  ANTIARRHYTHMICS,
  type AntiarrhythmicId,
  type EcgDeltaDirection,
} from '../data/antiarrhythmics';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { ImMobileSwitcher } from '../components/layout/ImMobileSwitcher';
import { Tabs, type TabOption } from '../components/ui/tabs';
import { EcgMonitorCanvas } from '../components/telemetry/EcgMonitorCanvas';
import { SyncedApEcgVisualizer } from '../components/telemetry/SyncedApEcgVisualizer';
import { SpotCulpritDrill } from '../components/telemetry/SpotCulpritDrill';

type TelemetryTab = 'drill' | 'acls' | 'stemi-qtc' | 'antiarrhythmics';

const VALID_TABS: readonly TelemetryTab[] = [
  'drill',
  'acls',
  'stemi-qtc',
  'antiarrhythmics',
];

function DeltaBadge({ dir }: { dir: EcgDeltaDirection }) {
  switch (dir) {
    case 'up-strong':
      return (
        <span className="inline-flex items-center rounded border border-[#DC2626]/30 bg-[#DC2626]/10 px-2 py-0.5 font-mono text-xs font-bold text-[#DC2626] dark:border-[#EF4444]/35 dark:bg-[#EF4444]/15 dark:text-[#F87171]">
          ↑↑ Marked
        </span>
      );
    case 'up':
      return (
        <span className="inline-flex items-center rounded border border-[#D97706]/35 bg-[#D97706]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#D97706] dark:border-[#F59E0B]/35 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]">
          ↑ Prolonged
        </span>
      );
    case 'down':
      return (
        <span className="inline-flex items-center rounded border border-[#0F766E]/35 bg-[#0F766E]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]">
          ↓ Decreased
        </span>
      );
    case 'block':
      return (
        <span className="inline-flex items-center rounded border border-[#DC2626]/35 bg-[#DC2626]/10 px-2 py-0.5 font-mono text-xs font-bold text-[#DC2626] dark:border-[#EF4444]/35 dark:bg-[#EF4444]/15 dark:text-[#F87171]">
          AV Block
        </span>
      );
    case 'unchanged':
      return (
        <span className="inline-flex items-center rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-xs font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
          ↔ Unchanged
        </span>
      );
  }
}

function parseTab(raw: string | null): TelemetryTab {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as TelemetryTab;
  }
  return 'drill';
}

function parsePositive(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const inputClass =
  'h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 font-mono text-xs tabular-nums text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]';

function classifyQtc(qtcMs: number): {
  label: string;
  tone: string;
} {
  if (qtcMs >= 500) {
    return {
      label: 'High Torsades Risk (>=500 ms)',
      tone: 'border-[#DC2626]/40 bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10 dark:text-[#F87171]',
    };
  }
  if (qtcMs > 450) {
    return {
      label: 'Prolonged (>450M / >460F)',
      tone: 'border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/10 dark:text-[#F59E0B]',
    };
  }
  return {
    label: 'Normal (<450M / <460F)',
    tone: 'border-[#059669]/40 bg-[#059669]/10 text-[#059669] dark:border-[#10B981]/40 dark:bg-[#10B981]/10 dark:text-[#10B981]',
  };
}

export default function TelemetryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  const [selectedRhythmId, setSelectedRhythmId] = useState<RhythmId>('nsr');
  const [blindMode, setBlindMode] = useState(false);
  const [quizGuessRhythm, setQuizGuessRhythm] = useState<RhythmId | null>(null);
  const [quizGuessAction, setQuizGuessAction] = useState<number | null>(null);
  const [blindRevealed, setBlindRevealed] = useState(false);

  // STEMI Territory state
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<StemiTerritoryId>('inferior');

  // Antiarrhythmics & AP state
  const [selectedAbxClassId, setSelectedAbxClassId] = useState<AntiarrhythmicId>('ia');

  // QTc Calculator state
  const [qtMs, setQtMs] = useState('420');
  const [rateMode, setRateMode] = useState<'hr' | 'rr'>('hr');
  const [hrBpm, setHrBpm] = useState('78');
  const [rrMs, setRrMs] = useState('769');
  const [qtDrugsOpen, setQtDrugsOpen] = useState(false);

  const setActiveTab = (nextTab: TelemetryTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  // Handle deep-linking via Cmd+K (?tab=...&item=...)
  useEffect(() => {
    if (!highlightedItemId) return;
    if (activeTab === 'drill') {
      const matched = TELEMETRY_RHYTHMS.find((r) => r.id === highlightedItemId);
      if (matched) {
        setSelectedRhythmId(matched.id);
        setBlindMode(false);
        setBlindRevealed(false);
      }
    } else if (activeTab === 'stemi-qtc') {
      const matchedTerr = STEMI_TERRITORIES.find((t) => `stemi-${t.id}` === highlightedItemId);
      if (matchedTerr) {
        setSelectedTerritoryId(matchedTerr.id);
      }
    } else if (activeTab === 'antiarrhythmics') {
      const matchedClass = ANTIARRHYTHMICS.find(
        (a) => a.id === highlightedItemId || `vw-${a.id}` === highlightedItemId
      );
      if (matchedClass) {
        setSelectedAbxClassId(matchedClass.id);
      }
    }

    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId, activeTab]);

  const activeRhythm = useMemo(
    () => TELEMETRY_RHYTHMS.find((r) => r.id === selectedRhythmId) ?? TELEMETRY_RHYTHMS[0],
    [selectedRhythmId]
  );

  const activeTerritory = useMemo(
    () =>
      STEMI_TERRITORIES.find((t) => t.id === selectedTerritoryId) ?? STEMI_TERRITORIES[0],
    [selectedTerritoryId]
  );

  const activeAntiarrhythmic = useMemo(
    () =>
      ANTIARRHYTHMICS.find((a) => a.id === selectedAbxClassId) ?? ANTIARRHYTHMICS[0],
    [selectedAbxClassId]
  );

  const handleSelectRhythm = (id: RhythmId) => {
    setSelectedRhythmId(id);
    setQuizGuessRhythm(null);
    setQuizGuessAction(null);
    setBlindRevealed(false);
  };

  const handleNextRandomBlind = () => {
    const others = TELEMETRY_RHYTHMS.filter((r) => r.id !== selectedRhythmId);
    const pick = others[Math.floor(Math.random() * others.length)] ?? TELEMETRY_RHYTHMS[0];
    setSelectedRhythmId(pick.id);
    setQuizGuessRhythm(null);
    setQuizGuessAction(null);
    setBlindRevealed(false);
  };

  const handleToggleBlindMode = () => {
    setBlindMode((prev) => {
      const next = !prev;
      setQuizGuessRhythm(null);
      setQuizGuessAction(null);
      setBlindRevealed(false);
      if (next) {
        // Pick a non-NSR high-yield rhythm immediately so Blind Quiz starts challenging
        const pool = TELEMETRY_RHYTHMS.filter((r) => r.id !== 'nsr');
        const pick = pool[Math.floor(Math.random() * pool.length)] ?? TELEMETRY_RHYTHMS[2];
        setSelectedRhythmId(pick.id);
      }
      return next;
    });
  };

  // QTc computations (guarded against 0 / empty / negative / non-finite)
  const qtVal = parsePositive(qtMs);
  const rrSec = useMemo<number | null>(() => {
    if (rateMode === 'hr') {
      const hr = parsePositive(hrBpm);
      return hr !== null ? 60 / hr : null;
    }
    const rr = parsePositive(rrMs);
    return rr !== null ? rr / 1000 : null;
  }, [rateMode, hrBpm, rrMs]);

  const bazettQtc =
    qtVal !== null && rrSec !== null && rrSec > 0
      ? Math.round(qtVal / Math.sqrt(rrSec))
      : null;
  const fridericiaQtc =
    qtVal !== null && rrSec !== null && rrSec > 0
      ? Math.round(qtVal / Math.cbrt(rrSec))
      : null;

  const bazettStatus = bazettQtc !== null ? classifyQtc(bazettQtc) : null;
  const fridericiaStatus = fridericiaQtc !== null ? classifyQtc(fridericiaQtc) : null;

  const tabOptions: TabOption<TelemetryTab>[] = [
    { value: 'drill', label: 'Telemetry Drill', count: TELEMETRY_RHYTHMS.length },
    { value: 'acls', label: 'ACLS & Post-Op Protocols', count: ACLS_PROTOCOLS.length },
    { value: 'stemi-qtc', label: 'STEMI & QTc Toolkit' },
    { value: 'antiarrhythmics', label: 'Antiarrhythmics & AP', count: ANTIARRHYTHMICS.length },
  ];

  const showClinicalDrawer = !blindMode || blindRevealed;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <ImMobileSwitcher />

      <PageHeader
        eyebrow="INTERNAL MEDICINE · TELEMETRY & ARRHYTHMIA"
        title="ECG & Telemetry"
        subtitle="Calibrated 25 mm/s Lead II rhythm simulator with calipers, blind arrhythmia drill, ACLS protocols, 12-lead STEMI territories, and QTc calculator."
        actions={
          activeTab === 'drill' ? (
            <div className="flex items-center gap-2">
              {blindMode && (
                <button
                  type="button"
                  data-testid="blind-next-rhythm"
                  onClick={handleNextRandomBlind}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
                >
                  <Shuffle strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>Next Strip</span>
                </button>
              )}
              <button
                type="button"
                data-testid="telemetry-blind-toggle"
                aria-pressed={blindMode}
                onClick={handleToggleBlindMode}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150',
                  blindMode
                    ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                    : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]'
                )}
              >
                {blindMode ? (
                  <EyeOff strokeWidth={1.5} className="h-3.5 w-3.5" />
                ) : (
                  <Eye strokeWidth={1.5} className="h-3.5 w-3.5" />
                )}
                <span>{blindMode ? 'Blind Quiz: ON' : 'Blind Quiz Mode'}</span>
              </button>
            </div>
          ) : undefined
        }
      />

      <Tabs<TelemetryTab>
        options={tabOptions}
        value={activeTab}
        onValueChange={setActiveTab}
        ariaLabel="ECG & Telemetry Sections"
      />

      {/* ==================== TAB 1: TELEMETRY DRILL ==================== */}
      {activeTab === 'drill' && (
        <div className="space-y-5">
          {/* Monitor Card */}
          <section className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  {blindMode && !blindRevealed
                    ? 'BLIND TELEMETRY STRIP · IDENTIFY RHYTHM & ACTION'
                    : `${activeRhythm.category.toUpperCase()} · LEAD II TELEMETRY`}
                </div>
                <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                  {blindMode && !blindRevealed ? 'Unknown Telemetry Rhythm' : activeRhythm.name}
                </h2>
              </div>
            </div>

            <EcgMonitorCanvas
              rhythm={activeRhythm}
              blindMode={blindMode}
              blindRevealed={blindRevealed}
            />

            {/* Rhythm Selector Chips (visible when NOT in Blind Mode) */}
            {!blindMode && (
              <div className="mt-4 border-t border-[#E4E4E7] pt-3.5 dark:border-[#27272A]">
                <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Select Rhythm ({TELEMETRY_RHYTHMS.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TELEMETRY_RHYTHMS.map((r) => {
                    const active = r.id === activeRhythm.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        data-rhythm-chip={r.id}
                        onClick={() => handleSelectRhythm(r.id)}
                        className={cn(
                          'rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150',
                          active
                            ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                            : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                        )}
                      >
                        {r.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Blind Quiz Panel */}
          {blindMode && (
            <section
              data-testid="blind-quiz-panel"
              className="space-y-4 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
            >
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  Step 1 · Identify the Rhythm
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TELEMETRY_RHYTHMS.map((r) => {
                    const chosen = quizGuessRhythm === r.id;
                    const isCorrect = blindRevealed && r.id === activeRhythm.id;
                    const isWrongGuess = blindRevealed && chosen && r.id !== activeRhythm.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        disabled={blindRevealed}
                        onClick={() => setQuizGuessRhythm(r.id)}
                        className={cn(
                          'rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150',
                          isCorrect
                            ? 'border-[#059669] bg-[#059669]/15 text-[#059669] dark:border-[#10B981] dark:text-[#10B981]'
                            : isWrongGuess
                              ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444] dark:text-[#F87171]'
                              : chosen
                                ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                                : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                        )}
                      >
                        {r.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#E4E4E7] pt-3.5 dark:border-[#27272A]">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  Step 2 · Unstable vs. Stable First-Line Action
                </div>
                <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  {activeRhythm.quizActionPrompt}
                </p>
                <div className="mt-2.5 space-y-2">
                  {activeRhythm.quizActionOptions.map((opt, idx) => {
                    const chosen = quizGuessAction === idx;
                    const isCorrect = blindRevealed && idx === activeRhythm.quizCorrectActionIdx;
                    const isWrong = blindRevealed && chosen && idx !== activeRhythm.quizCorrectActionIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={blindRevealed}
                        onClick={() => setQuizGuessAction(idx)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors duration-150',
                          isCorrect
                            ? 'border-[#059669] bg-[#059669]/10 font-medium text-[#18181B] dark:border-[#10B981] dark:text-[#F4F4F5]'
                            : isWrong
                              ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444] dark:text-[#F87171]'
                              : chosen
                                ? 'border-[#0F766E] bg-[#0F766E]/10 font-medium text-[#18181B] dark:border-[#14B8A6] dark:text-[#F4F4F5]'
                                : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]'
                        )}
                      >
                        <span>{opt}</span>
                        {isCorrect && (
                          <Check strokeWidth={1.5} className="h-4 w-4 shrink-0 text-[#059669] dark:text-[#10B981]" />
                        )}
                        {isWrong && (
                          <X strokeWidth={1.5} className="h-4 w-4 shrink-0 text-[#DC2626] dark:text-[#EF4444]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                {!blindRevealed ? (
                  <button
                    type="button"
                    data-testid="blind-reveal-btn"
                    onClick={() => setBlindRevealed(true)}
                    className="rounded-md bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
                  >
                    Reveal Diagnosis &amp; Pearl
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      Answer: {activeRhythm.name}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextRandomBlind}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B]"
                    >
                      <Shuffle strokeWidth={1.5} className="h-3.5 w-3.5" />
                      <span>Next Random Strip</span>
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Clinical Pearl Drawer */}
          {showClinicalDrawer && (
            <section
              id={activeRhythm.id}
              data-testid="telemetry-pearl-drawer"
              className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
            >
              <div className="grid gap-5 md:grid-cols-12">
                <div className="space-y-3 md:col-span-5">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Key ECG Criteria
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                      {activeRhythm.criteria.map((c) => (
                        <li
                          key={c}
                          className="border-l-2 border-[#E4E4E7] pl-2.5 dark:border-[#27272A]"
                        >
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Common Surgical / Ward Trigger
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {activeRhythm.wardTrigger}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 md:col-span-7">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                        Stable Management
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                        {activeRhythm.stableRx}
                      </p>
                    </div>

                    <div className="rounded-md border border-[#DC2626]/30 bg-[#DC2626]/5 p-3 dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                        Unstable / Arrest Action
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                        {activeRhythm.unstableRx}
                      </p>
                    </div>
                  </div>

                  <div className="border-l-2 border-[#0F766E] pl-3 dark:border-[#14B8A6]">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      Attending Pearl
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                      {activeRhythm.attendingPearl}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ==================== TAB 2: ACLS & POST-OP PROTOCOLS ==================== */}
      {activeTab === 'acls' && (
        <div className="grid gap-4 md:grid-cols-2">
          {ACLS_PROTOCOLS.map((proto) => {
            const isHighlighted = highlightedItemId === proto.id;
            return (
              <article
                key={proto.id}
                id={proto.id}
                className={cn(
                  'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
                  isHighlighted
                    ? 'border-[#0F766E] dark:border-[#14B8A6]'
                    : 'border-[#E4E4E7] dark:border-[#27272A]'
                )}
              >
                <div className="space-y-3">
                  <div className="border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                      {proto.tag}
                    </div>
                    <h2 className="mt-1 text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                      {proto.title}
                    </h2>
                  </div>

                  <dl className="space-y-2.5 text-xs">
                    <div>
                      <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        First-Line (Stable)
                      </dt>
                      <dd className="mt-0.5 font-medium leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                        {proto.firstLine}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                        Unstable / Shock / Arrest
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                        {proto.unstableAction}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        Bedside Sequence
                      </dt>
                      <dd className="mt-1">
                        <ol className="space-y-1 text-[#52525B] dark:text-[#A1A1AA]">
                          {proto.steps.map((s, i) => (
                            <li key={s} className="flex gap-2">
                              <span className="font-mono text-[10.5px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                                0{i + 1}
                              </span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ol>
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-3.5 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                  <div className="flex items-start gap-2 rounded border border-[#DC2626]/25 bg-[#DC2626]/5 px-2.5 py-2 text-xs dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
                    <AlertTriangle
                      strokeWidth={1.5}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626] dark:text-[#EF4444]"
                    />
                    <p className="leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                      {proto.keyPitfall}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 3: STEMI & QTc TOOLKIT ==================== */}
      {activeTab === 'stemi-qtc' && (
        <div className="space-y-6">
          {/* Interactive 12-Lead STEMI Territory Map */}
          <section
            id="stemi-territory-map"
            className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
          >
            <div className="border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                12-LEAD CORONARY LOCALIZATION
              </div>
              <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Interactive STEMI Territory Map
              </h2>
            </div>

            {/* Territory Chips */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STEMI_TERRITORIES.map((t) => {
                const active = t.id === activeTerritory.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-stemi-territory={t.id}
                    onClick={() => setSelectedTerritoryId(t.id)}
                    className={cn(
                      'rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors duration-150',
                      active
                        ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                        : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    {t.label} · {t.leadsChip}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-12">
              {/* Crisp 4x3 Monospace 12-Lead Grid */}
              <div className="space-y-2.5 lg:col-span-6">
                <div className="grid grid-cols-4 gap-2">
                  {TWELVE_LEAD_GRID.flat().map((lead) => {
                    const isPrimary = activeTerritory.primaryLeads.includes(lead);
                    const isReciprocal = activeTerritory.reciprocalLeads.includes(lead);
                    return (
                      <div
                        key={lead}
                        data-lead-cell={lead}
                        data-lead-state={
                          isPrimary ? 'primary' : isReciprocal ? 'reciprocal' : 'idle'
                        }
                        className={cn(
                          'flex flex-col items-center justify-center rounded-md border py-3 font-mono transition-colors duration-150',
                          isPrimary
                            ? 'border-[#0F766E] bg-[#0F766E]/12 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                            : isReciprocal
                              ? 'border-[#D97706]/50 bg-[#D97706]/10 text-[#D97706] dark:border-[#F59E0B]/50 dark:text-[#F59E0B]'
                              : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                        )}
                      >
                        <span className="text-xs font-semibold">{lead}</span>
                        <span className="mt-0.5 text-[9.5px] uppercase">
                          {isPrimary
                            ? activeTerritory.id === 'posterior'
                              ? 'ST↓ + R↑'
                              : 'ST↑'
                            : isReciprocal
                              ? 'Recip ↓'
                              : '—'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Supplemental Right-Sided / Posterior Leads Bar */}
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                  <span
                    className={cn(
                      'rounded border px-2 py-0.5',
                      activeTerritory.primaryLeads.includes('V4R')
                        ? 'border-[#DC2626] bg-[#DC2626]/10 font-semibold text-[#DC2626] dark:border-[#EF4444] dark:text-[#F87171]'
                        : 'border-[#E4E4E7] text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]'
                    )}
                  >
                    V4R (Right-Sided)
                  </span>
                  <span
                    className={cn(
                      'rounded border px-2 py-0.5',
                      activeTerritory.id === 'posterior'
                        ? 'border-[#0F766E] bg-[#0F766E]/10 font-semibold text-[#0F766E] dark:border-[#14B8A6] dark:text-[#5EEAD4]'
                        : 'border-[#E4E4E7] text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]'
                    )}
                  >
                    V7–V9 (Posterior ST↑)
                  </span>
                </div>
              </div>

              {/* Culprit Artery & Hemodynamic Trap Detail */}
              <div className="space-y-3 lg:col-span-6">
                <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Culprit Artery
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {activeTerritory.culpritArtery}
                  </p>
                  <div className="mt-2 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                    Reciprocal / Confirm Leads:{' '}
                    <span className="font-semibold text-[#D97706] dark:text-[#F59E0B]">
                      {activeTerritory.reciprocalLeads.join(', ')}
                    </span>
                  </div>
                </div>

                <div className="rounded-md border border-[#DC2626]/30 bg-[#DC2626]/5 p-3 dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                    Critical Hemodynamic Trap
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {activeTerritory.hemodynamicTrap}
                  </p>
                </div>

                <div className="border-l-2 border-[#0F766E] pl-3 dark:border-[#14B8A6]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                    Management Pearl
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                    {activeTerritory.managementPearl}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 30-Second Active-Recall Micro-Drill */}
          <SpotCulpritDrill />

          {/* QTc Calculator (Bazett + Fridericia) */}
          <section
            id="calc-qtc"
            className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  TORSADES RISK STRATIFICATION
                </div>
                <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  QTc Calculator (Bazett &amp; Fridericia)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQtMs('');
                  setHrBpm('');
                  setRrMs('');
                }}
                className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-12">
              {/* Inputs */}
              <div className="space-y-3 md:col-span-5">
                <div>
                  <label
                    htmlFor="qtc-qt-input"
                    className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
                  >
                    Measured QT (ms)
                  </label>
                  <input
                    id="qtc-qt-input"
                    data-testid="qtc-qt-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={qtMs}
                    onChange={(e) => setQtMs(e.target.value)}
                    placeholder="e.g. 420"
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="qtc-rate-input"
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
                    >
                      {rateMode === 'hr' ? 'Heart Rate (bpm)' : 'R–R Interval (ms)'}
                    </label>
                    <div className="inline-flex rounded border border-[#E4E4E7] p-0.5 font-mono text-[10px] dark:border-[#27272A]">
                      <button
                        type="button"
                        onClick={() => setRateMode('hr')}
                        className={cn(
                          'rounded px-1.5 py-0.5',
                          rateMode === 'hr'
                            ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#09090B]'
                            : 'text-[#52525B] dark:text-[#A1A1AA]'
                        )}
                      >
                        HR
                      </button>
                      <button
                        type="button"
                        onClick={() => setRateMode('rr')}
                        className={cn(
                          'rounded px-1.5 py-0.5',
                          rateMode === 'rr'
                            ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#09090B]'
                            : 'text-[#52525B] dark:text-[#A1A1AA]'
                        )}
                      >
                        R–R
                      </button>
                    </div>
                  </div>
                  <input
                    id="qtc-rate-input"
                    data-testid="qtc-rate-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={rateMode === 'hr' ? hrBpm : rrMs}
                    onChange={(e) =>
                      rateMode === 'hr' ? setHrBpm(e.target.value) : setRrMs(e.target.value)
                    }
                    placeholder={rateMode === 'hr' ? 'e.g. 78' : 'e.g. 769'}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Outputs */}
              <div className="grid gap-3 sm:grid-cols-2 md:col-span-7">
                <div className="flex flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Bazett · QT / &radic;(R–R)
                    </div>
                    <div
                      data-testid="qtc-bazett-val"
                      className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]"
                    >
                      {bazettQtc !== null ? `${bazettQtc} ms` : '—'}
                    </div>
                  </div>
                  {bazettStatus ? (
                    <div
                      className={cn(
                        'mt-2.5 rounded border px-2 py-1 font-mono text-[10px] font-semibold',
                        bazettStatus.tone
                      )}
                    >
                      {bazettStatus.label}
                    </div>
                  ) : (
                    <div className="mt-2.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      Enter positive QT &amp; rate
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Fridericia · QT / &#8731;(R–R)
                    </div>
                    <div
                      data-testid="qtc-fridericia-val"
                      className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]"
                    >
                      {fridericiaQtc !== null ? `${fridericiaQtc} ms` : '—'}
                    </div>
                  </div>
                  {fridericiaStatus ? (
                    <div
                      className={cn(
                        'mt-2.5 rounded border px-2 py-1 font-mono text-[10px] font-semibold',
                        fridericiaStatus.tone
                      )}
                    >
                      {fridericiaStatus.label}
                    </div>
                  ) : (
                    <div className="mt-2.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                      More accurate at HR &gt;100 or &lt;60
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Collapsible Inpatient QT-Prolonging Drugs */}
            <div className="mt-4 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
              <button
                type="button"
                onClick={() => setQtDrugsOpen((prev) => !prev)}
                aria-expanded={qtDrugsOpen}
                className="flex w-full items-center justify-between text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <span>Common Inpatient QT-Prolonging Drugs ({QT_PROLONGING_DRUGS.length})</span>
                {qtDrugsOpen ? (
                  <ChevronDown strokeWidth={1.5} className="h-4 w-4" />
                ) : (
                  <ChevronRight strokeWidth={1.5} className="h-4 w-4" />
                )}
              </button>

              {qtDrugsOpen && (
                <div className="mt-2.5 divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FAFAFA] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#09090B]">
                  {QT_PROLONGING_DRUGS.map((item) => (
                    <div
                      key={item.drug}
                      className="grid gap-1 px-3 py-2 text-xs sm:grid-cols-12 sm:items-baseline sm:gap-2"
                    >
                      <div className="font-semibold text-[#18181B] dark:text-[#F4F4F5] sm:col-span-4">
                        {item.drug}
                      </div>
                      <div className="font-mono text-[10.5px] text-[#0F766E] dark:text-[#14B8A6] sm:col-span-3">
                        {item.className}
                      </div>
                      <p className="text-[#52525B] dark:text-[#A1A1AA] sm:col-span-5">
                        {item.note}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 4: ANTIARRHYTHMICS & AP ==================== */}
      {activeTab === 'antiarrhythmics' && (
        <div className="space-y-5">
          {/* Top Vaughan Williams Segmented Selector */}
          <div
            role="tablist"
            aria-label="Vaughan Williams Antiarrhythmic Classes"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ANTIARRHYTHMICS.map((item) => {
              const active = item.id === activeAntiarrhythmic.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-vw-pill={item.id}
                  onClick={() => setSelectedAbxClassId(item.id)}
                  className={cn(
                    'rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150',
                    active
                      ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  {item.shortPill}
                </button>
              );
            })}
          </div>

          {/* Synced Dual-Trace Action Potential + Surface ECG Panel */}
          <section
            id={`vw-${activeAntiarrhythmic.id}`}
            className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
          >
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  {activeAntiarrhythmic.classLabel}
                </div>
                <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                  {activeAntiarrhythmic.agents.join(' · ')}
                </h2>
              </div>
              <span className="font-mono text-[10.5px] text-[#52525B] dark:text-[#A1A1AA]">
                {activeAntiarrhythmic.apType === 'ventricular'
                  ? 'Ventricular Fast-Response AP'
                  : 'SA / AV Nodal Slow-Response AP'}
              </span>
            </div>

            <SyncedApEcgVisualizer entry={activeAntiarrhythmic} />
          </section>

          {/* 4-Cell Monospace ECG Interval Delta Strip */}
          <section
            data-testid="ecg-delta-strip"
            className="grid grid-cols-2 divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            {(
              [
                ['PR Interval', activeAntiarrhythmic.ecgChanges.pr],
                ['QRS Duration', activeAntiarrhythmic.ecgChanges.qrs],
                ['QT / QTc', activeAntiarrhythmic.ecgChanges.qt],
                ['Heart Rate', activeAntiarrhythmic.ecgChanges.hr],
              ] as const
            ).map(([label, dir]) => (
              <div key={label} className="flex flex-col gap-1.5 p-3.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  {label}
                </span>
                <div>
                  <DeltaBadge dir={dir} />
                </div>
              </div>
            ))}
          </section>

          {/* 2-Column Clinical Pharmacology Card */}
          <section className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  Primary Channel &amp; Mechanism
                </div>
                <div className="mt-1 font-mono text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {activeAntiarrhythmic.primaryChannel}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {activeAntiarrhythmic.mechanismSummary}
                </p>
              </div>

              <div className="border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Key Clinical Indications
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                  {activeAntiarrhythmic.indications}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-3 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="rounded-md border border-[#DC2626]/30 bg-[#DC2626]/5 p-3 dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                  <AlertTriangle strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>Hard Contraindications</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                  {activeAntiarrhythmic.contraindications}
                </p>
              </div>

              <div className="border-l-2 border-[#0F766E] pl-3 dark:border-[#14B8A6]">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  EP &amp; Shelf Pearl
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                  {activeAntiarrhythmic.epPearl}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      <ClinicalFooter />
    </div>
  );
}
