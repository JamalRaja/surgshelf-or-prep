import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Bookmark,
  Check,
  Clock,
  Eye,
  EyeOff,
  Layers,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import type { OrProcedure, PersistedState, SvgHotspot } from '../../types/clinical';
import { LapCholeSvg } from './LapCholeSvg';
import { InguinalHerniaSvg } from './InguinalHerniaSvg';
import { ThyroidectomySvg } from './ThyroidectomySvg';
import { BreastSlnbSvg } from './BreastSlnbSvg';
import { CarotidEndarterectomySvg } from './CarotidEndarterectomySvg';
import { AvFistulaSvg } from './AvFistulaSvg';

interface OrPrepModeProps {
  procedures: OrProcedure[];
  state: PersistedState;
  onToggleFlagPreScrub: (questionId: string) => void;
}

function categoryBadgeClass(cat: SvgHotspot['category']): string {
  switch (cat) {
    case 'vessel':
      return 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40';
    case 'nerve':
      return 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/40';
    case 'duct':
      return 'bg-lime-500/15 text-lime-300 ring-1 ring-lime-500/40';
    case 'triangle':
      return 'bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/40';
    case 'landmark':
      return 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40';
  }
}

export default function OrPrepMode({
  procedures,
  state,
  onToggleFlagPreScrub,
}: OrPrepModeProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProcId, setSelectedProcId] = useState<string>(procedures[0]?.id ?? '');
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    procedures[0]?.hotspots[0]?.id ?? null
  );
  const [quizLabels, setQuizLabels] = useState(false);
  const [revealedQuestions, setRevealedQuestions] = useState<Record<string, boolean>>({});

  const filteredProcedures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return procedures;
    return procedures.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.approach.toLowerCase().includes(q)
    );
  }, [procedures, searchQuery]);

  const activeProc = useMemo(
    () => procedures.find((p) => p.id === selectedProcId) ?? procedures[0] ?? null,
    [procedures, selectedProcId]
  );

  const activeHotspot = useMemo(() => {
    if (!activeProc) return null;
    return (
      activeProc.hotspots.find((h) => h.id === selectedHotspotId) ??
      activeProc.hotspots[0] ??
      null
    );
  }, [activeProc, selectedHotspotId]);

  const handleSelectProcedure = (proc: OrProcedure) => {
    setSelectedProcId(proc.id);
    setSelectedHotspotId(proc.hotspots[0]?.id ?? null);
    setQuizLabels(false);
  };

  return (
    <div className="space-y-6">
      {/* Hub Header + Search */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/35 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              What Surgery Are You Scrubbing Into?
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              60-second operative blueprints, interactive offline SVG anatomy, and rapid-fire
              Surgical Recall / BTK pimping decks.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search procedure (e.g. Chole, Hernia)..."
              aria-label="Search OR procedures"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Quick-Click Procedure Cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {filteredProcedures.map((proc) => {
            const isSelected = activeProc?.id === proc.id;
            const flaggedInProc = proc.pimpingDeck.filter((q) =>
              state.flaggedPreScrubIds.includes(q.id)
            ).length;

            return (
              <button
                key={proc.id}
                type="button"
                onClick={() => handleSelectProcedure(proc)}
                className={`rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-indigo-400/70 bg-indigo-500/15 shadow-sm shadow-indigo-950/60'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{proc.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                    <Clock className="h-3 w-3 text-indigo-400" />
                    {proc.durationEstimate}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="text-indigo-300">{proc.approach}</span>
                  <span>·</span>
                  <span>{proc.category}</span>
                  {flaggedInProc > 0 && (
                    <>
                      <span>·</span>
                      <span className="font-semibold text-amber-300">
                        {flaggedInProc} flagged for Anki
                      </span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Procedure Workspace */}
      {activeProc && (
        <div className="space-y-6">
          {/* 1. Interactive Offline SVG Schematic + Hotspot Callout */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
                  <Layers className="h-4 w-4" />
                  <span>Interactive Offline Anatomy Schematic</span>
                </div>
                <h3 className="mt-1 text-base font-bold text-white sm:text-lg">
                  {activeProc.svgTitle}
                </h3>
                <p className="text-xs text-slate-400">{activeProc.svgSubtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => setQuizLabels((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ring-1 ${
                  quizLabels
                    ? 'bg-amber-500/20 text-amber-200 ring-amber-400/50'
                    : 'bg-slate-950 text-slate-200 ring-slate-700 hover:border-cyan-400 hover:text-cyan-200'
                }`}
              >
                {quizLabels ? (
                  <>
                    <Eye className="h-4 w-4" />
                    <span>Quiz Labels: ON (Show Labels)</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4" />
                    <span>Quiz Labels</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              {/* SVG Canvas */}
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-2">
                  {activeProc.svgType === 'lapChole' ? (
                    <LapCholeSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={setSelectedHotspotId}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'inguinalHernia' ? (
                    <InguinalHerniaSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={setSelectedHotspotId}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'thyroidectomy' ? (
                    <ThyroidectomySvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={setSelectedHotspotId}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'breastSlnb' ? (
                    <BreastSlnbSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={setSelectedHotspotId}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'carotidEndarterectomy' ? (
                    <CarotidEndarterectomySvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={setSelectedHotspotId}
                      quizMode={quizLabels}
                    />
                  ) : (
                    <AvFistulaSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={setSelectedHotspotId}
                      quizMode={quizLabels}
                    />
                  )}
                </div>

                {/* Quick Hotspot Selector Chips (great on small phones) */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeProc.hotspots.map((h, idx) => {
                    const isSel = activeHotspot?.id === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setSelectedHotspotId(h.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          isSel
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-950 text-slate-300 ring-1 ring-slate-800 hover:ring-cyan-500/50'
                        }`}
                      >
                        {quizLabels ? `Structure #${idx + 1}` : h.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Callout Detail Box */}
              <div className="lg:col-span-5">
                {activeHotspot ? (
                  <div className="flex h-full flex-col justify-between rounded-xl border border-cyan-500/30 bg-slate-950/90 p-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${categoryBadgeClass(activeHotspot.category)}`}
                        >
                          {activeHotspot.category}
                        </span>
                        {quizLabels && (
                          <span className="text-[11px] font-medium text-amber-300">
                            Active Recall Revealed
                          </span>
                        )}
                      </div>

                      <h4 className="text-base font-bold text-white">{activeHotspot.label}</h4>

                      {activeHotspot.borders && (
                        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Anatomical Borders / Course
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-200">
                            {activeHotspot.borders}
                          </p>
                        </div>
                      )}

                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                          Function &amp; Operative Role
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-200">
                          {activeHotspot.functionDesc}
                        </p>
                      </div>

                      <div className="rounded-lg border border-indigo-500/35 bg-indigo-950/35 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Why Attendings Pimp on This</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-indigo-100">
                          {activeHotspot.pimpReason}
                        </p>
                      </div>

                      {activeHotspot.injuryDeficit && (
                        <div className="rounded-lg border border-rose-500/35 bg-rose-950/30 p-3">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                            If Injured / Clinical Deficit
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-rose-100">
                            {activeHotspot.injuryDeficit}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-700 p-6 text-xs text-slate-400">
                    Tap any anatomical structure on the diagram to inspect it.
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. 60-Second Operative Blueprint */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <h3 className="text-base font-bold text-white sm:text-lg">
              60-Second Operative Blueprint — {activeProc.shortName}
            </h3>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  Patient Positioning
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {activeProc.blueprint.positioning}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Pre-Op Antibiotic Prophylaxis
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {activeProc.blueprint.antibiotics}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                  Incision / Port Layout
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {activeProc.blueprint.incisionOrPorts}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-12">
              {/* Key Operative Steps */}
              <div className="space-y-2.5 lg:col-span-7">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Key Operative Steps
                </h4>
                {activeProc.blueprint.keySteps.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
                  >
                    <div className="text-xs font-bold text-cyan-300">{item.step}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">{item.detail}</p>
                  </div>
                ))}
              </div>

              {/* Red-Accented Structures at Risk Box */}
              <div className="lg:col-span-5">
                <div className="h-full rounded-xl border border-rose-500/45 bg-rose-950/25 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                    <AlertOctagon className="h-4 w-4 text-rose-400" />
                    <span>Structures at Risk (Know the Deficit!)</span>
                  </div>
                  <div className="mt-3 space-y-3">
                    {activeProc.blueprint.structuresAtRisk.map((risk) => (
                      <div
                        key={risk.structure}
                        className="rounded-lg border border-rose-500/25 bg-slate-950/70 p-3"
                      >
                        <div className="text-xs font-bold text-rose-200">{risk.structure}</div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">{risk.deficit}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Rapid-Fire Pimping Deck */}
          <section className="rounded-2xl border border-indigo-500/35 bg-indigo-950/20 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                  <Stethoscope className="h-4 w-4" />
                  <span>Rapid-Fire Pimping Deck (Surgical Recall / BTK)</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Tap any card to reveal the answer, or click &ldquo;Flag for Anki&rdquo; to add it
                  to your export queue.
                </p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {activeProc.pimpingDeck.map((item, idx) => {
                const isRevealed = Boolean(revealedQuestions[item.id]);
                const isFlagged = state.flaggedPreScrubIds.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-indigo-500/30 bg-slate-950/80 p-4"
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                          Question {idx + 1} of {activeProc.pimpingDeck.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleFlagPreScrub(item.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            isFlagged
                              ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                              : 'bg-slate-900 text-slate-300 ring-1 ring-slate-700 hover:ring-indigo-400/60'
                          }`}
                        >
                          {isFlagged ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Queued for Anki</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3 w-3" />
                              <span>Flag for Anki</span>
                            </>
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setRevealedQuestions((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="w-full text-left"
                      >
                        <p className="text-sm font-semibold leading-snug text-white">
                          {item.question}
                        </p>

                        {isRevealed ? (
                          <div className="mt-3 rounded-lg border border-cyan-500/25 bg-cyan-950/20 p-3 text-xs leading-relaxed text-cyan-100">
                            <p>{item.answer}</p>
                            {item.highYieldRule && (
                              <p className="mt-2 font-semibold text-amber-300">
                                Rule: {item.highYieldRule}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200">
                            <Eye className="h-3.5 w-3.5" />
                            <span>Tap to reveal attending answer</span>
                          </div>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
