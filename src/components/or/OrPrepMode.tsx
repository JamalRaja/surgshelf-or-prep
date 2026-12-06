import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Eye,
  EyeOff,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { OrProcedure, PersistedState, SvgHotspot } from '../../types/clinical';
import { findProcedureByParam, getProcedureSlug } from '../../utils/routes';
import { CopyLinkButton } from '../common/CopyLinkButton';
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

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.25;
const ZOOM_STEP = 0.25;

function categoryBadgeClass(cat: SvgHotspot['category']): string {
  switch (cat) {
    case 'vessel':
      return 'bg-rose-100 text-rose-800 ring-1 ring-rose-400/60 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/40';
    case 'nerve':
      return 'bg-amber-100 text-amber-900 ring-1 ring-amber-400/60 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/40';
    case 'duct':
      return 'bg-lime-100 text-lime-900 ring-1 ring-lime-500/50 dark:bg-lime-500/15 dark:text-lime-300 dark:ring-lime-500/40';
    case 'triangle':
      return 'bg-indigo-100 text-indigo-800 ring-1 ring-indigo-400/60 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/40';
    case 'landmark':
      return 'bg-cyan-100 text-cyan-900 ring-1 ring-cyan-500/50 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/40';
  }
}

function HotspotDetailContent({
  hotspot,
  quizLabels,
}: {
  hotspot: SvgHotspot;
  quizLabels: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${categoryBadgeClass(hotspot.category)}`}
        >
          {hotspot.category}
        </span>
        {quizLabels && (
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            Active Recall Revealed
          </span>
        )}
      </div>

      <h4 className="text-base font-bold text-slate-900 dark:text-white">{hotspot.label}</h4>

      {hotspot.borders && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Anatomical Borders / Course
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
            {hotspot.borders}
          </p>
        </div>
      )}

      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
          Function &amp; Operative Role
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
          {hotspot.functionDesc}
        </p>
      </div>

      <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-500/35 dark:bg-indigo-950/35">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Why Attendings Pimp on This</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-indigo-950 dark:text-indigo-100">
          {hotspot.pimpReason}
        </p>
      </div>

      {hotspot.injuryDeficit && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 dark:border-rose-500/35 dark:bg-rose-950/30">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
            If Injured / Clinical Deficit
          </div>
          <p className="mt-1 text-xs leading-relaxed text-rose-950 dark:text-rose-100">
            {hotspot.injuryDeficit}
          </p>
        </div>
      )}
    </div>
  );
}

export default function OrPrepMode({
  procedures,
  state,
  onToggleFlagPreScrub,
}: OrPrepModeProps) {
  const { procedureId: procParam } = useParams<{ procedureId?: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [quizLabels, setQuizLabels] = useState(false);
  const [svgZoom, setSvgZoom] = useState<number>(1);
  const [revealedQuestions, setRevealedQuestions] = useState<Record<string, boolean>>({});

  const activeProc = useMemo(
    () => findProcedureByParam(procedures, procParam),
    [procedures, procParam]
  );

  const hotspotQueryParam = searchParams.get('hotspot');

  // Sync hotspot selection whenever procedure or `?hotspot=` query param changes
  useEffect(() => {
    if (!activeProc) {
      setSelectedHotspotId(null);
      setMobileSheetOpen(false);
      return;
    }

    setQuizLabels(false);
    setSvgZoom(1);

    if (hotspotQueryParam) {
      const matched = activeProc.hotspots.find((h) => h.id === hotspotQueryParam);
      if (matched) {
        setSelectedHotspotId(matched.id);
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
          setMobileSheetOpen(true);
        }
        return;
      }
    }

    setSelectedHotspotId(activeProc.hotspots[0]?.id ?? null);
    setMobileSheetOpen(false);
  }, [activeProc, hotspotQueryParam]);

  // Close mobile bottom sheet on Escape
  useEffect(() => {
    if (!mobileSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileSheetOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSheetOpen]);

  const filteredProcedures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return procedures;
    return procedures.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.approach.toLowerCase().includes(q) ||
        p.hotspots.some(
          (h) =>
            h.label.toLowerCase().includes(q) || h.shortLabel.toLowerCase().includes(q)
        )
    );
  }, [procedures, searchQuery]);

  const activeHotspot = useMemo(() => {
    if (!activeProc) return null;
    return (
      activeProc.hotspots.find((h) => h.id === selectedHotspotId) ??
      activeProc.hotspots[0] ??
      null
    );
  }, [activeProc, selectedHotspotId]);

  const handleSelectHotspot = useCallback(
    (hotspotId: string) => {
      setSelectedHotspotId(hotspotId);
      const next = new URLSearchParams(searchParams);
      next.set('hotspot', hotspotId);
      setSearchParams(next, { replace: true });
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setMobileSheetOpen(true);
      }
    },
    [searchParams, setSearchParams]
  );

  const handleZoomIn = () =>
    setSvgZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  const handleZoomOut = () =>
    setSvgZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  const handleZoomReset = () => setSvgZoom(1);

  // Unknown deep-link procedure fallback
  if (procParam && !activeProc) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Procedure Not Found</h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          No Pre-Scrub OR procedure matched <code>/or/{procParam}</code>.
        </p>
        <button
          type="button"
          onClick={() => navigate('/or')}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All OR Procedures
        </button>
      </div>
    );
  }

  // ==================== SPECIFIC PROCEDURE BRIEFING (/or/:procedureId) ====================
  if (activeProc) {
    const procSlug = getProcedureSlug(activeProc);
    const directPath = activeHotspot
      ? `/or/${procSlug}?hotspot=${encodeURIComponent(activeHotspot.id)}`
      : `/or/${procSlug}`;

    return (
      <div className="space-y-6">
        {/* Briefing Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/or')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Procedures
            </button>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {activeProc.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-indigo-700 dark:text-indigo-300">
                  {activeProc.approach}
                </span>{' '}
                · {activeProc.category} · {activeProc.durationEstimate}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton path={directPath} />
          </div>
        </div>

        {/* 1. Interactive Offline SVG Schematic + Zoom Controls + Hotspot Callout */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                <Layers className="h-4 w-4" />
                <span>Interactive Offline Anatomy Schematic</span>
              </div>
              <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {activeProc.svgTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeProc.svgSubtitle}
              </p>
            </div>

            {/* Right Controls: Zoom + Quiz Labels */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Compact SVG Zoom Controls */}
              <div
                aria-label="SVG Zoom Controls"
                className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-950"
              >
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={svgZoom <= MIN_ZOOM}
                  aria-label="Zoom out diagram"
                  title="Zoom out"
                  className="rounded-lg p-1.5 text-slate-700 transition hover:bg-slate-200 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-11 px-1 text-center font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  {Math.round(svgZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={svgZoom >= MAX_ZOOM}
                  aria-label="Zoom in diagram"
                  title="Zoom in"
                  className="rounded-lg p-1.5 text-slate-700 transition hover:bg-slate-200 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomReset}
                  disabled={svgZoom === 1}
                  aria-label="Reset diagram zoom"
                  title="Reset zoom"
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setQuizLabels((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ring-1 ${
                  quizLabels
                    ? 'bg-amber-100 text-amber-900 ring-amber-500/60 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/50'
                    : 'bg-slate-50 text-slate-700 ring-slate-300 hover:text-cyan-800 dark:bg-slate-950 dark:text-slate-200 dark:ring-slate-700 dark:hover:text-cyan-200'
                }`}
              >
                {quizLabels ? (
                  <>
                    <Eye className="h-4 w-4" />
                    <span>Quiz Labels: ON</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4" />
                    <span>Quiz Labels</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-12">
            {/* SVG Canvas with Scrollable Pan/Zoom Container */}
            <div className="min-w-0 md:col-span-8">
              <div className="overflow-auto rounded-xl border border-slate-300 bg-[#FAF9F6] p-1.5 dark:border-slate-800 dark:bg-[#0B111E] sm:p-2">
                <div
                  style={{ width: `${Math.round(svgZoom * 100)}%` }}
                  className="min-w-full transition-[width] duration-150 ease-out"
                >
                  {activeProc.svgType === 'lapChole' ? (
                    <LapCholeSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={handleSelectHotspot}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'inguinalHernia' ? (
                    <InguinalHerniaSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={handleSelectHotspot}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'thyroidectomy' ? (
                    <ThyroidectomySvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={handleSelectHotspot}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'breastSlnb' ? (
                    <BreastSlnbSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={handleSelectHotspot}
                      quizMode={quizLabels}
                    />
                  ) : activeProc.svgType === 'carotidEndarterectomy' ? (
                    <CarotidEndarterectomySvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={handleSelectHotspot}
                      quizMode={quizLabels}
                    />
                  ) : (
                    <AvFistulaSvg
                      hotspots={activeProc.hotspots}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={handleSelectHotspot}
                      quizMode={quizLabels}
                    />
                  )}
                </div>
              </div>

              {/* Mobile helper prompt */}
              <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 md:hidden">
                Tap any landmark on the schematic or chip below to open its callout sheet.
              </p>

              {/* Quick Hotspot Selector Chips */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeProc.hotspots.map((h, idx) => {
                  const isSel = activeHotspot?.id === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => handleSelectHotspot(h.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        isSel
                          ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                          : 'bg-slate-100 text-slate-700 ring-1 ring-slate-300 hover:ring-cyan-500 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-800 dark:hover:ring-cyan-500/50'
                      }`}
                    >
                      {quizLabels ? `Structure #${idx + 1}` : h.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop Side Callout Panel (hidden on mobile <768px where bottom sheet is used) */}
            <div className="hidden md:col-span-4 md:block">
              {activeHotspot ? (
                <div className="flex h-full flex-col justify-between rounded-xl border border-cyan-300 bg-white p-4 dark:border-cyan-500/30 dark:bg-slate-950/90">
                  <HotspotDetailContent hotspot={activeHotspot} quizLabels={quizLabels} />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-300 p-6 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  Tap any anatomical structure on the diagram to inspect it.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Mobile Slide-Up Bottom Sheet Callout (<768px only) */}
        {mobileSheetOpen && activeHotspot && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeHotspot.label}
            data-testid="mobile-hotspot-sheet"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileSheetOpen(false);
            }}
            className="fixed inset-0 z-40 flex items-end bg-slate-950/60 backdrop-blur-[2px] md:hidden"
          >
            <div className="animate-slide-up-sheet max-h-[78vh] w-full overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white p-5 pb-7 shadow-2xl dark:border-slate-700 dark:bg-slate-950">
              {/* Grabber + Dismiss row */}
              <div className="mb-3 flex items-center justify-between">
                <div className="mx-auto h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Close hotspot details"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <HotspotDetailContent hotspot={activeHotspot} quizLabels={quizLabels} />
            </div>
          </div>
        )}

        {/* 2. 60-Second Operative Blueprint */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
          <h3 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            60-Second Operative Blueprint — {activeProc.shortName}
          </h3>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/75">
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                Patient Positioning
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {activeProc.blueprint.positioning}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/75">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Pre-Op Antibiotic Prophylaxis
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {activeProc.blueprint.antibiotics}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/75">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                Incision / Port Layout
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {activeProc.blueprint.incisionOrPorts}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            {/* Key Operative Steps */}
            <div className="space-y-2.5 lg:col-span-7">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Key Operative Steps
              </h4>
              {activeProc.blueprint.keySteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/70"
                >
                  <div className="text-xs font-bold text-cyan-800 dark:text-cyan-300">
                    {item.step}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Red-Accented Structures at Risk Box */}
            <div className="lg:col-span-5">
              <div className="h-full rounded-xl border border-rose-300 bg-rose-50/80 p-4 dark:border-rose-500/45 dark:bg-rose-950/25">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                  <AlertOctagon className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span>Structures at Risk (Know the Deficit!)</span>
                </div>
                <div className="mt-3 space-y-3">
                  {activeProc.blueprint.structuresAtRisk.map((risk) => (
                    <div
                      key={risk.structure}
                      className="rounded-lg border border-rose-200 bg-white p-3 dark:border-rose-500/25 dark:bg-slate-950/70"
                    >
                      <div className="text-xs font-bold text-rose-900 dark:text-rose-200">
                        {risk.structure}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {risk.deficit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Rapid-Fire Pimping Deck */}
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-500/35 dark:bg-indigo-950/20">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                <Stethoscope className="h-4 w-4" />
                <span>Rapid-Fire Pimping Deck (Surgical Recall / BTK)</span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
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
                  className="flex flex-col justify-between rounded-xl border border-indigo-200 bg-white p-4 dark:border-indigo-500/30 dark:bg-slate-950/80"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                        Question {idx + 1} of {activeProc.pimpingDeck.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleFlagPreScrub(item.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          isFlagged
                            ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-400/60 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/50'
                            : 'bg-slate-100 text-slate-700 ring-1 ring-slate-300 hover:ring-indigo-500 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:ring-indigo-400/60'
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
                      <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                        {item.question}
                      </p>

                      {isRevealed ? (
                        <div className="mt-3 rounded-lg border border-cyan-200 bg-cyan-50 p-3 text-xs leading-relaxed text-slate-800 dark:border-cyan-500/25 dark:bg-cyan-950/20 dark:text-cyan-100">
                          <p>{item.answer}</p>
                          {item.highYieldRule && (
                            <p className="mt-2 font-semibold text-amber-800 dark:text-amber-300">
                              Rule: {item.highYieldRule}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200">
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
    );
  }

  // ==================== PRE-SCRUB HUB GRID (/or) ====================
  return (
    <div className="space-y-6">
      {/* Hub Header + Search */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-indigo-50 p-5 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/35 dark:shadow-none">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              What Surgery Are You Scrubbing Into?
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              60-second operative blueprints, interactive offline SVG anatomy, and rapid-fire
              Surgical Recall / BTK pimping decks.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search procedure or landmark (e.g. Calot, Hernia, CEA)..."
              aria-label="Search OR procedures"
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400"
            />
          </div>
        </div>
      </div>

      {/* Procedure Grid Cards */}
      {filteredProcedures.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No procedures matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 rounded-lg bg-slate-200 px-3.5 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-indigo-300"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProcedures.map((proc) => {
            const flaggedInProc = proc.pimpingDeck.filter((q) =>
              state.flaggedPreScrubIds.includes(q.id)
            ).length;

            return (
              <div
                key={proc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-500 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none dark:hover:border-indigo-400/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300">
                      {proc.category}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <Clock className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
                      {proc.durationEstimate}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {proc.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-cyan-700 dark:text-cyan-400">
                    {proc.approach}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {proc.svgTitle} · {proc.hotspots.length} interactive SVG hotspots ·{' '}
                    {proc.pimpingDeck.length} pimping questions
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-3.5 dark:border-slate-800">
                  {flaggedInProc > 0 && (
                    <p className="mb-2 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      {flaggedInProc} pimping question{flaggedInProc === 1 ? '' : 's'} queued for
                      Anki
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate(`/or/${getProcedureSlug(proc)}`)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-500"
                  >
                    <span>Open Pre-Scrub Briefing</span>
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
