import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Camera,
  Eye,
  EyeOff,
  GitBranch,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { OrProcedure, SurgicalViewportMode, ThemeMode } from '../../types/clinical';
import { cn } from '../../lib/cn';
import { IntraopPhotoViewer } from './IntraopPhotoViewer';
import { HybridAnatomyPlate } from './HybridAnatomyPlate';
import { LapCholeSvg } from './LapCholeSvg';
import { InguinalHerniaSvg } from './InguinalHerniaSvg';
import { ThyroidectomySvg } from './ThyroidectomySvg';
import { BreastSlnbSvg } from './BreastSlnbSvg';
import { CarotidEndarterectomySvg } from './CarotidEndarterectomySvg';
import { AvFistulaSvg } from './AvFistulaSvg';

const SketchfabAnatomyViewer = lazy(() =>
  import('./SketchfabAnatomyViewer').then((m) => ({ default: m.SketchfabAnatomyViewer }))
);
const OpVideoPlayer = lazy(() =>
  import('./OpVideoPlayer').then((m) => ({ default: m.OpVideoPlayer }))
);

interface SurgicalViewportProps {
  procedure: OrProcedure;
  selectedHotspotId: string | null;
  onSelectHotspot: (hotspotId: string) => void;
  quizLabels: boolean;
  onToggleQuizLabels: () => void;
  theme: ThemeMode;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.25;
const ZOOM_STEP = 0.25;

export function SurgicalViewport({
  procedure,
  selectedHotspotId,
  onSelectHotspot,
  quizLabels,
  onToggleQuizLabels,
  theme,
}: SurgicalViewportProps) {
  const [photoErrored, setPhotoErrored] = useState(false);
  const [svgZoom, setSvgZoom] = useState<number>(1);

  const hasPhoto = Boolean(procedure.media?.intraopPhoto && !photoErrored);
  const hasModel3d = Boolean(procedure.media?.sketchfab?.modelUid);
  const hasVideo = Boolean(procedure.media?.opVideo?.youtubeId);

  const availableModes = useMemo<
    Array<{ id: SurgicalViewportMode; label: string; icon: typeof Camera }>
  >(() => {
    const modes: Array<{ id: SurgicalViewportMode; label: string; icon: typeof Camera }> = [];
    if (hasPhoto) {
      modes.push({ id: 'photo', label: 'OR Photo', icon: Camera });
    }
    if (hasModel3d) {
      modes.push({ id: 'model3d', label: '3D Model', icon: Box });
    }
    if (hasVideo) {
      modes.push({ id: 'video', label: 'Op Video', icon: PlayCircle });
    }
    modes.push({ id: 'schematic', label: 'Schematic', icon: GitBranch });
    return modes;
  }, [hasPhoto, hasModel3d, hasVideo]);

  const defaultMode: SurgicalViewportMode = hasPhoto
    ? 'photo'
    : hasModel3d
      ? 'model3d'
      : hasVideo
        ? 'video'
        : 'schematic';

  const [mode, setMode] = useState<SurgicalViewportMode>(defaultMode);

  // Reset mode & error state whenever active procedure changes
  useEffect(() => {
    setPhotoErrored(false);
    setSvgZoom(1);
    const nextDefault: SurgicalViewportMode = procedure.media?.intraopPhoto
      ? 'photo'
      : procedure.media?.sketchfab?.modelUid
        ? 'model3d'
        : procedure.media?.opVideo?.youtubeId
          ? 'video'
          : 'schematic';
    setMode(nextDefault);
  }, [procedure.id, procedure.media]);

  // Graceful fallback if the active mode's asset errors out (e.g., missing OR photo)
  useEffect(() => {
    if (!availableModes.some((m) => m.id === mode)) {
      setMode(availableModes[0]?.id ?? 'schematic');
    }
  }, [availableModes, mode]);

  const isLapChole = procedure.svgType === 'lapChole';
  const isCvsActive = isLapChole && selectedHotspotId === 'cvs-window';

  const handleZoomIn = () =>
    setSvgZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  const handleZoomOut = () =>
    setSvgZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  const handleZoomReset = () => setSvgZoom(1);

  return (
    <div className="space-y-3">
      {/* Unified Linear-Style Surgical Viewport Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Top-Left Segmented Mode Switcher */}
        <div
          role="tablist"
          aria-label="Surgical Viewport Mode"
          data-testid="viewport-mode-switcher"
          className="inline-flex max-w-full items-center overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 dark:border-[#27272A] dark:bg-[#09090B]"
        >
          {availableModes.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`viewport-tab-${m.id}`}
                onClick={() => setMode(m.id)}
                className={cn(
                  'inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[5px] px-2.5 text-xs font-medium transition-colors duration-150',
                  active
                    ? 'bg-[#FFFFFF] text-[#18181B] shadow-[0_0_0_1px_#E4E4E7] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:shadow-[0_0_0_1px_#27272A]'
                    : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                )}
              >
                <Icon
                  strokeWidth={1.5}
                  className={cn(
                    'h-3.5 w-3.5',
                    active
                      ? 'text-[#0F766E] dark:text-[#14B8A6]'
                      : 'text-[#52525B] dark:text-[#A1A1AA]'
                  )}
                />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Contextual Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isLapChole && (
            <button
              type="button"
              onClick={() =>
                onSelectHotspot(isCvsActive ? 'hepatocystic-triangle' : 'cvs-window')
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

          {(mode === 'photo' || mode === 'model3d' || mode === 'schematic') && (
            <button
              type="button"
              onClick={onToggleQuizLabels}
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
          )}

          {mode === 'schematic' && (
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
          )}
        </div>
      </div>

      {/* Viewport Surface */}
      <div className="overflow-auto rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-2 dark:border-[#27272A] dark:bg-[#111113]">
        {mode === 'photo' && procedure.media?.intraopPhoto && !photoErrored ? (
          <IntraopPhotoViewer
            photo={procedure.media.intraopPhoto}
            selectedId={selectedHotspotId}
            onSelectPin={onSelectHotspot}
            quizMode={quizLabels}
            onImageError={() => setPhotoErrored(true)}
          />
        ) : mode === 'model3d' && procedure.media?.sketchfab?.modelUid ? (
          <Suspense
            fallback={
              <div className="flex aspect-[16/10] items-center justify-center rounded-lg border border-[#27272A] bg-[#09090B]">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14B8A6] border-t-transparent" />
              </div>
            }
          >
            <SketchfabAnatomyViewer
              config={procedure.media.sketchfab}
              selectedHotspotId={selectedHotspotId}
              quizMode={quizLabels}
              hasOfflinePhoto={hasPhoto}
              onSwitchMode={setMode}
            />
          </Suspense>
        ) : mode === 'video' && procedure.media?.opVideo?.youtubeId ? (
          <Suspense
            fallback={
              <div className="flex aspect-video items-center justify-center rounded-lg border border-[#27272A] bg-[#09090B]">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14B8A6] border-t-transparent" />
              </div>
            }
          >
            <OpVideoPlayer
              config={procedure.media.opVideo}
              hasOfflinePhoto={hasPhoto}
              onSwitchMode={setMode}
            />
          </Suspense>
        ) : (
          <div
            style={{ width: `${Math.round(svgZoom * 100)}%` }}
            className="min-w-full transition-[width] duration-150 ease-out"
          >
            {procedure.hybridPlate ? (
              <HybridAnatomyPlate
                procedure={procedure}
                plate={procedure.hybridPlate}
                selectedId={selectedHotspotId}
                onSelect={onSelectHotspot}
                quizMode={quizLabels}
                theme={theme}
              />
            ) : procedure.svgType === 'lapChole' ? (
              <LapCholeSvg
                hotspots={procedure.hotspots}
                selectedId={selectedHotspotId}
                onSelect={onSelectHotspot}
                quizMode={quizLabels}
              />
            ) : procedure.svgType === 'inguinalHernia' ? (
              <InguinalHerniaSvg
                hotspots={procedure.hotspots}
                selectedId={selectedHotspotId}
                onSelect={onSelectHotspot}
                quizMode={quizLabels}
              />
            ) : procedure.svgType === 'thyroidectomy' ? (
              <ThyroidectomySvg
                hotspots={procedure.hotspots}
                selectedId={selectedHotspotId}
                onSelect={onSelectHotspot}
                quizMode={quizLabels}
              />
            ) : procedure.svgType === 'breastSlnb' ? (
              <BreastSlnbSvg
                hotspots={procedure.hotspots}
                selectedId={selectedHotspotId}
                onSelect={onSelectHotspot}
                quizMode={quizLabels}
              />
            ) : procedure.svgType === 'carotidEndarterectomy' ? (
              <CarotidEndarterectomySvg
                hotspots={procedure.hotspots}
                selectedId={selectedHotspotId}
                onSelect={onSelectHotspot}
                quizMode={quizLabels}
              />
            ) : (
              <AvFistulaSvg
                hotspots={procedure.hotspots}
                selectedId={selectedHotspotId}
                onSelect={onSelectHotspot}
                quizMode={quizLabels}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
