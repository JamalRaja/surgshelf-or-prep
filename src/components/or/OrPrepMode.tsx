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
  Search,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { toast } from 'sonner';
import type { OrProcedure, PersistedState, SvgHotspot } from '../../types/clinical';
import { findProcedureByParam, getProcedureSlug } from '../../utils/routes';
import { cn } from '../../lib/cn';
import { Sheet } from '../ui/sheet';
import { LapCholeSvg } from './LapCholeSvg';
import { InguinalHerniaSvg } from './InguinalHerniaSvg';
import { ThyroidectomySvg } from './ThyroidectomySvg';
import { BreastSlnbSvg } from './BreastSlnbSvg';
import { CarotidEndarterectomySvg } from './CarotidEndarterectomySvg';
import { AvFistulaSvg } from './AvFistulaSvg';
import { HybridAnatomyPlate } from './HybridAnatomyPlate';

interface OrPrepModeProps {
  procedures: OrProcedure[];
  state: PersistedState;
  onToggleFlagPreScrub: (questionId: string) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.25;
const ZOOM_STEP = 0.25;

function HotspotDetailContent({
  hotspot,
  quizLabels,
}: {
  hotspot: SvgHotspot;
  quizLabels: boolean;
}) {
  return (
    <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
      <div className="pb-3.5">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
          <span>{hotspot.category}</span>
          {quizLabels && (
            <span className="text-[#0F766E] dark:text-[#14B8A6]">QUIZ REVEALED</span>
          )}
        </div>
        <h4 className="mt-1 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
          {hotspot.label}
        </h4>
      </div>

      {hotspot.borders && (
        <div className="py-3">
          <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Anatomical Borders / Course
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
            {hotspot.borders}
          </p>
        </div>
      )}

      <div className="py-3">
        <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
          Operative Function
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
          {hotspot.functionDesc}
        </p>
      </div>

      <div className="py-3">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
          Attending Pimping Focus
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
          {hotspot.pimpReason}
        </p>
      </div>

      {hotspot.injuryDeficit && (
        <div className="pt-3">
          <div className="border-l-2 border-[#DC2626] pl-2.5 dark:border-[#EF4444]">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
              Injury / Clinical Deficit
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
              {hotspot.injuryDeficit}
            </p>
          </div>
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

  if (procParam && !activeProc) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <h2 className="text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
          Procedure not found
        </h2>
        <p className="mt-1 font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
          /or/{procParam}
        </p>
        <button
          type="button"
          onClick={() => navigate('/or')}
          className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5]"
        >
          <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
          Back to Pre-Scrub OR
        </button>
      </div>
    );
  }

  // ==================== SPECIFIC PROCEDURE BRIEFING (/or/:procedureId) ====================
  if (activeProc) {
    const isLapChole = activeProc.svgType === 'lapChole';
    const isCvsActive = isLapChole && activeHotspot?.id === 'cvs-window';

    return (
      <div className="mx-auto max-w-6xl space-y-8 pb-16">
        {/* Briefing Header */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-4 dark:border-[#27272A]">
          <div>
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              {activeProc.category} · {activeProc.approach} · {activeProc.durationEstimate}
            </div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight [text-wrap:balance] text-[#18181B] dark:text-[#F4F4F5]">
              {activeProc.name}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate('/or')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
          >
            <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
            <span>All Procedures</span>
          </button>
        </header>

        {/* 1. Interactive 3-Column Anatomical Diagram + Right Inspector / Mobile Sheet */}
        <section className="space-y-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                {activeProc.svgTitle}
              </h2>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                {activeProc.svgSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Lap Chole Critical View of Safety Toggle */}
              {isLapChole && (
                <button
                  type="button"
                  onClick={() =>
                    handleSelectHotspot(isCvsActive ? 'hepatocystic-triangle' : 'cvs-window')
                  }
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150',
                    isCvsActive
                      ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  <ShieldCheck strokeWidth={1.5} className="h-4 w-4" />
                  <span>Critical View of Safety</span>
                </button>
              )}

              {/* Quiz Labels Toggle */}
              <button
                type="button"
                onClick={() => setQuizLabels((prev) => !prev)}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150',
                  quizLabels
                    ? 'border-[#D97706] bg-[#D97706]/10 text-[#D97706] dark:border-[#F59E0B] dark:text-[#F59E0B]'
                    : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                )}
              >
                {quizLabels ? (
                  <Eye strokeWidth={1.5} className="h-4 w-4" />
                ) : (
                  <EyeOff strokeWidth={1.5} className="h-4 w-4" />
                )}
                <span>{quizLabels ? 'Quiz Labels: ON' : 'Quiz Labels'}</span>
              </button>

              {/* Zoom Controls */}
              <div
                aria-label="SVG Zoom Controls"
                className="inline-flex h-8 items-center rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-0.5 dark:border-[#27272A] dark:bg-[#111113]"
              >
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={svgZoom <= MIN_ZOOM}
                  aria-label="Zoom out diagram"
                  className="rounded p-1 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] disabled:opacity-35 dark:text-[#A1A1AA] dark:hover:bg-[#18181B]"
                >
                  <ZoomOut strokeWidth={1.5} className="h-4 w-4" />
                </button>
                <span className="min-w-10 px-1 text-center font-mono text-[11px] font-medium tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                  {Math.round(svgZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={svgZoom >= MAX_ZOOM}
                  aria-label="Zoom in diagram"
                  className="rounded p-1 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] disabled:opacity-35 dark:text-[#A1A1AA] dark:hover:bg-[#18181B]"
                >
                  <ZoomIn strokeWidth={1.5} className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomReset}
                  disabled={svgZoom === 1}
                  aria-label="Reset diagram zoom"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-1 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] disabled:opacity-35 dark:text-[#A1A1AA] dark:hover:bg-[#18181B]"
                >
                  <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* Diagram + Right Inspector Grid */}
          <div className="grid gap-5 md:grid-cols-12">
            {/* SVG Plate */}
            <div className="min-w-0 md:col-span-8">
              <div className="overflow-auto rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-1.5 dark:border-[#27272A] dark:bg-[#111113]">
                <div
                  style={{ width: `${Math.round(svgZoom * 100)}%` }}
                  className="min-w-full transition-[width] duration-150 ease-out"
                >
                  {activeProc.hybridPlate ? (
                    <HybridAnatomyPlate
                      procedure={activeProc}
                      plate={activeProc.hybridPlate}
                      selectedId={activeHotspot?.id ?? null}
                      onSelect={handleSelectHotspot}
                      quizMode={quizLabels}
                      theme={state.theme}
                    />
                  ) : activeProc.svgType === 'lapChole' ? (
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

              {/* Compact Hotspot Selector Strip */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {activeProc.hotspots.map((h, idx) => {
                  const isSel = activeHotspot?.id === h.id;
                  const num = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => handleSelectHotspot(h.id)}
                      className={cn(
                        'rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors duration-150',
                        isSel
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      {quizLabels ? `[${num}]` : h.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop Right-Hand Inspector */}
            <aside className="hidden rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113] md:col-span-4 md:block">
              {activeHotspot ? (
                <HotspotDetailContent hotspot={activeHotspot} quizLabels={quizLabels} />
              ) : (
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Select a landmark on the diagram to inspect borders, function, and pimping points.
                </p>
              )}
            </aside>
          </div>
        </section>

        {/* Mobile Slide-Up Bottom Sheet (< 768px) */}
        <Sheet
          open={mobileSheetOpen && Boolean(activeHotspot)}
          onOpenChange={setMobileSheetOpen}
          side="bottom"
          ariaLabel={activeHotspot?.label ?? 'Anatomical Hotspot'}
          title={activeHotspot?.shortLabel}
          testId="mobile-hotspot-sheet"
          className="md:hidden"
        >
          {activeHotspot && (
            <HotspotDetailContent hotspot={activeHotspot} quizLabels={quizLabels} />
          )}
        </Sheet>

        {/* 2. 60-Second Operative Blueprint + Structures at Risk */}
        <section className="space-y-5 border-t border-[#E4E4E7] pt-6 dark:border-[#27272A]">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            60-Second Operative Blueprint · {activeProc.shortName}
          </div>

          {/* Setup Strip */}
          <div className="grid divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Positioning
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {activeProc.blueprint.positioning}
              </p>
            </div>
            <div className="p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Antibiotic Prophylaxis
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {activeProc.blueprint.antibiotics}
              </p>
            </div>
            <div className="p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Incision / Port Layout
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {activeProc.blueprint.incisionOrPorts}
              </p>
            </div>
          </div>

          {/* Operative Steps + Structures at Risk */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h3 className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Key Operative Steps
              </h3>
              <div className="divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
                {activeProc.blueprint.keySteps.map((item) => (
                  <div key={item.step} className="p-3.5">
                    <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {item.step}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <h3 className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
                Structures at Risk
              </h3>
              <div className="divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
                {activeProc.blueprint.structuresAtRisk.map((risk) => (
                  <div
                    key={risk.structure}
                    className="border-l-[3px] border-l-[#DC2626] p-3.5 dark:border-l-[#EF4444]"
                  >
                    <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {risk.structure}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {risk.deficit}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Rapid-Fire Pimping Deck */}
        <section className="space-y-3 border-t border-[#E4E4E7] pt-6 dark:border-[#27272A]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
              Rapid-Fire Pimping Deck · Surgical Recall &amp; BTK ({activeProc.pimpingDeck.length})
            </h3>
            <span className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Click any question to reveal; flag to queue for Anki export.
            </span>
          </div>

          <div className="divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
            {activeProc.pimpingDeck.map((item, idx) => {
              const isRevealed = Boolean(revealedQuestions[item.id]);
              const isFlagged = state.flaggedPreScrubIds.includes(item.id);
              const qNum = String(idx + 1).padStart(2, '0');

              return (
                <div key={item.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedQuestions((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="flex-1 text-left"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {qNum}
                        </span>
                        <span className="text-sm font-medium leading-snug text-[#18181B] dark:text-[#F4F4F5]">
                          {item.question}
                        </span>
                      </div>

                      {isRevealed && (
                        <div className="mt-3 ml-6 border-l-2 border-[#0F766E] pl-3 text-xs leading-relaxed text-[#18181B] dark:border-[#14B8A6] dark:text-[#F4F4F5]">
                          <p>{item.answer}</p>
                          {item.highYieldRule && (
                            <p className="mt-1.5 font-mono text-[11px] font-medium text-[#0F766E] dark:text-[#14B8A6]">
                              RULE: {item.highYieldRule}
                            </p>
                          )}
                        </div>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onToggleFlagPreScrub(item.id);
                        toast(
                          isFlagged
                            ? 'Removed from Anki queue'
                            : 'Queued pimping question for Anki'
                        );
                      }}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors duration-150',
                        isFlagged
                          ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:text-[#14B8A6]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                      )}
                    >
                      {isFlagged ? (
                        <>
                          <Check strokeWidth={1.5} className="h-3.5 w-3.5" />
                          <span>Queued</span>
                        </>
                      ) : (
                        <>
                          <Bookmark strokeWidth={1.5} className="h-3.5 w-3.5" />
                          <span>Flag</span>
                        </>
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

  // ==================== PRE-SCRUB HUB DIRECTORY (/or) ====================
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E4E7] pb-5 dark:border-[#27272A] sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            OPERATIVE BRIEFINGS · {procedures.length} PROCEDURES
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight [text-wrap:balance] text-[#18181B] dark:text-[#F4F4F5]">
            Pre-Scrub OR Prep
          </h1>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Textbook-grade interactive schematics, 60-second operative blueprints, and attending
            pimping decks.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter procedure or landmark..."
            aria-label="Search OR procedures"
            className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-8 pr-3 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
          />
        </div>
      </div>

      {filteredProcedures.length === 0 ? (
        <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] py-12 text-center dark:border-[#27272A] dark:bg-[#111113]">
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
            No procedures matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#18181B] dark:border-[#27272A] dark:text-[#F4F4F5]"
          >
            Clear Filter
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredProcedures.map((proc) => {
            const flaggedInProc = proc.pimpingDeck.filter((q) =>
              state.flaggedPreScrubIds.includes(q.id)
            ).length;

            return (
              <button
                key={proc.id}
                type="button"
                onClick={() => navigate(`/or/${getProcedureSlug(proc)}`)}
                className="flex flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 text-left transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#14B8A6]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    <span>{proc.category}</span>
                    <span>{proc.durationEstimate}</span>
                  </div>

                  <h2 className="mt-2 text-[15px] font-semibold tracking-tight [text-wrap:balance] text-[#18181B] dark:text-[#F4F4F5]">
                    {proc.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    {proc.approach}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E4E4E7] pt-3 font-mono text-[11px] tabular-nums text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
                  <span>
                    {proc.hotspots.length} landmarks · {proc.pimpingDeck.length} pimp Qs
                    {flaggedInProc > 0 ? ` · ${flaggedInProc} flagged` : ''}
                  </span>
                  <ArrowRight
                    strokeWidth={1.5}
                    className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
