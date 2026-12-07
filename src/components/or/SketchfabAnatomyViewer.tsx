import { useEffect, useRef, useState } from 'react';
import { Camera, Eye, EyeOff, GitBranch, RotateCcw, WifiOff } from 'lucide-react';
import type { SketchfabConfig, SurgicalViewportMode } from '../../types/or';
import { cn } from '../../lib/cn';

const SKETCHFAB_API_URL =
  'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';

interface SketchfabApi {
  start: () => void;
  addEventListener: (event: string, cb: (...args: unknown[]) => void) => void;
  gotoAnnotation: (index: number, options?: Record<string, unknown>, cb?: () => void) => void;
  recenterCamera: (cb?: () => void) => void;
  showAnnotationTooltips: (cb?: () => void) => void;
  hideAnnotationTooltips: (cb?: () => void) => void;
  getAnnotationList?: (cb: (err: unknown, annotations: unknown[]) => void) => void;
}

interface SketchfabClient {
  init: (
    uid: string,
    options: Record<string, unknown> & {
      success: (api: SketchfabApi) => void;
      error: () => void;
    }
  ) => void;
}

type SketchfabConstructor = new (
  version: string,
  iframe: HTMLIFrameElement
) => SketchfabClient;

declare global {
  interface Window {
    Sketchfab?: SketchfabConstructor;
  }
}

let sketchfabLoaderPromise: Promise<SketchfabConstructor> | null = null;

function loadSketchfabApi(): Promise<SketchfabConstructor> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.Sketchfab) {
    return Promise.resolve(window.Sketchfab);
  }
  if (sketchfabLoaderPromise) {
    return sketchfabLoaderPromise;
  }

  sketchfabLoaderPromise = new Promise<SketchfabConstructor>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SKETCHFAB_API_URL}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.Sketchfab) resolve(window.Sketchfab);
        else {
          sketchfabLoaderPromise = null;
          reject(new Error('Sketchfab global missing'));
        }
      });
      existing.addEventListener('error', () => {
        sketchfabLoaderPromise = null;
        reject(new Error('Failed to load Sketchfab API'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = SKETCHFAB_API_URL;
    script.async = true;
    script.onload = () => {
      if (window.Sketchfab) {
        resolve(window.Sketchfab);
      } else {
        sketchfabLoaderPromise = null;
        reject(new Error('Sketchfab constructor unavailable after script load'));
      }
    };
    script.onerror = () => {
      script.remove();
      sketchfabLoaderPromise = null;
      reject(new Error('Network error loading Sketchfab Viewer API'));
    };
    document.head.appendChild(script);
  });

  return sketchfabLoaderPromise;
}

interface SketchfabAnatomyViewerProps {
  config: SketchfabConfig;
  selectedHotspotId: string | null;
  quizMode: boolean;
  hasOfflinePhoto: boolean;
  onSwitchMode: (mode: SurgicalViewportMode) => void;
}

export function SketchfabAnatomyViewer({
  config,
  selectedHotspotId,
  quizMode,
  hasOfflinePhoto,
  onSwitchMode,
}: SketchfabAnatomyViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const apiRef = useRef<SketchfabApi | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isReady, setIsReady] = useState(false);
  const [loadErrorReason, setLoadErrorReason] = useState<'offline' | 'webgl' | null>(null);
  const [pinsVisible, setPinsVisible] = useState<boolean>(
    !(quizMode || config.initialAnnotationsHidden)
  );

  // Track browser online/offline transitions live
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setLoadErrorReason(null);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Lazy-load Sketchfab API and initialize viewer when mounted & online
  useEffect(() => {
    if (!isOnline || loadErrorReason) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    setIsReady(false);
    apiRef.current = null;

    loadSketchfabApi()
      .then((Sketchfab) => {
        if (cancelled || !iframeRef.current) return;
        const client = new Sketchfab('1.12.1', iframeRef.current);
        client.init(config.modelUid, {
          ui_theme: 'dark',
          ui_infos: 0,
          ui_watermark: 0,
          ui_stop: 0,
          ui_help: 0,
          ui_settings: 0,
          ui_vr: 0,
          ui_ar: 0,
          ui_fullscreen: 1,
          ui_annotations: 1,
          transparent: 1,
          preload: 1,
          autostart: 1,
          success: (api) => {
            if (cancelled) return;
            apiRef.current = api;
            api.start();
            api.addEventListener('viewerready', () => {
              if (cancelled) return;
              setIsReady(true);
              if (quizMode || config.initialAnnotationsHidden) {
                api.hideAnnotationTooltips();
                setPinsVisible(false);
              } else {
                api.showAnnotationTooltips();
                setPinsVisible(true);
              }
            });
          },
          error: () => {
            if (!cancelled) {
              setLoadErrorReason(navigator.onLine ? 'webgl' : 'offline');
            }
          },
        });
      })
      .catch(() => {
        if (!cancelled) setLoadErrorReason('offline');
      });

    return () => {
      cancelled = true;
      apiRef.current = null;
    };
  }, [config.modelUid, config.initialAnnotationsHidden, isOnline, loadErrorReason]);

  // Sync Quiz Labels mode -> Sketchfab 3D annotation tooltips
  useEffect(() => {
    const api = apiRef.current;
    if (!isReady || !api) return;
    if (quizMode) {
      api.hideAnnotationTooltips();
      setPinsVisible(false);
    } else {
      api.showAnnotationTooltips();
      setPinsVisible(true);
    }
  }, [quizMode, isReady]);

  // Inspector-to-3D camera sync via optional structureMap
  useEffect(() => {
    const api = apiRef.current;
    if (!isReady || !api || !selectedHotspotId || !config.structureMap) return;
    const idx = config.structureMap[selectedHotspotId];
    if (typeof idx === 'number' && Number.isFinite(idx)) {
      api.gotoAnnotation(idx);
    }
  }, [selectedHotspotId, isReady, config.structureMap]);

  const handleResetCamera = () => {
    apiRef.current?.recenterCamera();
  };

  const handleTogglePins = () => {
    const api = apiRef.current;
    if (!api) return;
    setPinsVisible((prev) => {
      const next = !prev;
      if (next) api.showAnnotationTooltips();
      else api.hideAnnotationTooltips();
      return next;
    });
  };

  const showFallbackNotice = !isOnline || loadErrorReason !== null;
  const isOfflineState = !isOnline || loadErrorReason === 'offline';

  return (
    <div className="space-y-2.5">
      {/* Compact 3D Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
          Drag to orbit · Scroll / pinch to zoom · Right-drag to pan
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="sketchfab-toggle-pins"
            disabled={!isReady || showFallbackNotice}
            onClick={handleTogglePins}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors duration-150 disabled:opacity-40',
              pinsVisible
                ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
            )}
          >
            {pinsVisible ? (
              <Eye strokeWidth={1.5} className="h-3.5 w-3.5" />
            ) : (
              <EyeOff strokeWidth={1.5} className="h-3.5 w-3.5" />
            )}
            <span>Toggle 3D Pins</span>
          </button>

          <button
            type="button"
            data-testid="sketchfab-reset-camera"
            disabled={!isReady || showFallbackNotice}
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] disabled:opacity-40 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
          >
            <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span>Reset Camera</span>
          </button>
        </div>
      </div>

      {/* 16:10 Dark Clinical Frame (#09090B, 1px #27272A border) */}
      <div
        data-testid="sketchfab-viewer-frame"
        className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#27272A] bg-[#09090B]"
      >
        {showFallbackNotice ? (
          <div
            data-testid="sketchfab-offline-notice"
            className="flex h-full w-full flex-col items-center justify-center px-6 text-center"
          >
            <WifiOff strokeWidth={1.5} className="h-6 w-6 text-[#A1A1AA]" />
            <p className="mt-3 text-sm font-medium text-[#F4F4F5]">
              {isOfflineState
                ? '3D viewer requires an internet connection'
                : '3D WebGL viewer unavailable in this browser'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#A1A1AA]">
              {isOfflineState
                ? 'Interactive 3D models stream on demand. Switch to an offline reference view while in the OR.'
                : 'Hardware WebGL is required for interactive 3D anatomy. Switch to an offline view instead.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {hasOfflinePhoto && (
                <button
                  type="button"
                  onClick={() => onSwitchMode('photo')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#14B8A6] bg-[#14B8A6] px-3 py-1.5 text-xs font-medium text-[#09090B] transition-colors duration-150 hover:bg-[#2DD4BF]"
                >
                  <Camera strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>Switch to OR Photo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSwitchMode('schematic')}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#111113] px-3 py-1.5 text-xs font-medium text-[#F4F4F5] transition-colors duration-150 hover:border-[#14B8A6]"
              >
                <GitBranch strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Switch to Schematic</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <iframe
              ref={iframeRef}
              title={`3D Anatomy Model: ${config.title}`}
              allow="autoplay; fullscreen; xr-spatial-tracking"
              allowFullScreen
              onError={() => setLoadErrorReason('offline')}
              className="h-full w-full border-0 bg-[#09090B]"
            />

            {/* Crisp Monochrome Loading Skeleton while Sketchfab initializes */}
            {!isReady && (
              <div
                data-testid="sketchfab-loading-skeleton"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#09090B]/95"
              >
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14B8A6] border-t-transparent" />
                <div className="mt-3 font-mono text-[11px] font-medium uppercase tracking-wider text-[#F4F4F5]">
                  Loading 3D Anatomy Model...
                </div>
                <div className="mt-1 font-mono text-[10px] text-[#A1A1AA]">
                  {config.title}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Quiet Attribution Footer */}
      <div
        data-testid="sketchfab-attribution"
        className="px-1 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]"
      >
        3D Model:{' '}
        <a
          href={`https://sketchfab.com/3d-models/${config.modelUid}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#E4E4E7] underline-offset-2 transition-colors duration-150 hover:text-[#0F766E] dark:decoration-[#27272A] dark:hover:text-[#14B8A6]"
        >
          {config.title}
        </a>{' '}
        by {config.author} (Sketchfab)
      </div>
    </div>
  );
}
