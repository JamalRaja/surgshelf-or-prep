import { useEffect, useRef, useState } from 'react';
import { Camera, GitBranch, Play, WifiOff } from 'lucide-react';
import type { OpVideoConfig, SurgicalViewportMode } from '../../types/or';
import { cn } from '../../lib/cn';

const YT_IFRAME_API_URL = 'https://www.youtube.com/iframe_api';

interface YTPlayer {
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      host?: string;
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayer;
  PlayerState?: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error('YouTube IFrame API unavailable'));
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${YT_IFRAME_API_URL}"]`
    );
    if (existing) {
      existing.addEventListener('error', () => {
        ytApiPromise = null;
        reject(new Error('Failed to load YouTube IFrame API'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = YT_IFRAME_API_URL;
    script.async = true;
    script.onerror = () => {
      script.remove();
      ytApiPromise = null;
      reject(new Error('Network error loading YouTube IFrame API'));
    };
    document.head.appendChild(script);
  });

  return ytApiPromise;
}

function formatTimestamp(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

interface OpVideoPlayerProps {
  config: OpVideoConfig;
  hasOfflinePhoto: boolean;
  onSwitchMode: (mode: SurgicalViewportMode) => void;
}

export function OpVideoPlayer({
  config,
  hasOfflinePhoto,
  onSwitchMode,
}: OpVideoPlayerProps) {
  const hostContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  // Track online/offline transitions live
  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      setLoadFailed(false);
    };
    const goOffline = () => {
      setIsOnline(false);
      setIsPlaying(false);
    };
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Lazy-load YouTube IFrame API and initialize privacy-enhanced player
  useEffect(() => {
    const mountEl = hostContainerRef.current;
    if (!isOnline || loadFailed) {
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore teardown errors
      }
      playerRef.current = null;
      if (mountEl) mountEl.innerHTML = '';
      setIsReady(false);
      setIsPlaying(false);
      return;
    }
    if (!mountEl) return;

    let cancelled = false;
    setIsReady(false);
    setIsPlaying(false);
    setActiveChapterIdx(0);

    // Create a fresh child div for YT.Player so React retains control of mountEl
    mountEl.innerHTML = '';
    const playerTarget = document.createElement('div');
    playerTarget.className = 'h-full w-full';
    mountEl.appendChild(playerTarget);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !playerTarget.isConnected) return;
        const player = new YT.Player(playerTarget, {
          host: 'https://www.youtube-nocookie.com',
          videoId: config.youtubeId,
          width: '100%',
          height: '100%',
          playerVars: {
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (!cancelled) setIsReady(true);
            },
            onStateChange: (e) => {
              if (cancelled) return;
              const playingState = YT.PlayerState?.PLAYING ?? 1;
              setIsPlaying(e.data === playingState);
            },
            onError: () => {
              if (!cancelled && !navigator.onLine) {
                setLoadFailed(true);
              }
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
      setIsPlaying(false);
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore teardown errors
      }
      playerRef.current = null;
      if (mountEl) mountEl.innerHTML = '';
    };
  }, [config.youtubeId, isOnline, loadFailed]);

  // Lightly poll getCurrentTime() every 500ms while playing to track active chapter
  useEffect(() => {
    if (!isPlaying || !isReady || config.chapters.length === 0) return;

    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const now = player.getCurrentTime();
        if (!Number.isFinite(now)) return;
        let matched = 0;
        for (let i = 0; i < config.chapters.length; i++) {
          if (now >= config.chapters[i].startSec) {
            matched = i;
          }
        }
        setActiveChapterIdx(matched);
      } catch {
        // ignore transient iframe query errors
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, [isPlaying, isReady, config.chapters]);

  const handleSelectChapter = (idx: number) => {
    const chapter = config.chapters[idx];
    if (!chapter) return;
    setActiveChapterIdx(idx);
    const player = playerRef.current;
    if (player && isReady) {
      try {
        player.seekTo(chapter.startSec, true);
        player.playVideo();
      } catch {
        // ignore if player isn't ready
      }
    }
  };

  const showOfflineNotice = !isOnline || loadFailed;
  const activeChapter = config.chapters[activeChapterIdx] ?? config.chapters[0];

  return (
    <div className="space-y-3">
      {/* Responsive 16:9 Dark Clinical Video Frame */}
      <div
        data-testid="op-video-frame"
        className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#27272A] bg-[#09090B]"
      >
        <div
          ref={hostContainerRef}
          className={cn('h-full w-full', showOfflineNotice && 'hidden')}
        />

        {showOfflineNotice ? (
          <div
            data-testid="op-video-offline-notice"
            className="absolute inset-0 flex h-full w-full flex-col items-center justify-center bg-[#09090B] px-6 text-center"
          >
            <WifiOff strokeWidth={1.5} className="h-6 w-6 text-[#A1A1AA]" />
            <p className="mt-3 text-sm font-medium text-[#F4F4F5]">
              Operative video requires Wi-Fi/cellular
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#A1A1AA]">
              Switch back to an offline view for instant zero-connectivity OR reference.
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
          !isReady && (
            <div
              data-testid="op-video-loading"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#09090B]/95"
            >
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14B8A6] border-t-transparent" />
              <div className="mt-3 font-mono text-[11px] font-medium uppercase tracking-wider text-[#F4F4F5]">
                Loading Operative Video...
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#A1A1AA]">
                youtube-nocookie.com · {config.source}
              </div>
            </div>
          )
        )}
      </div>

      {/* Interactive Surgical Step Rail */}
      {config.chapters.length > 0 && (
        <div className="space-y-2">
          <div
            data-testid="op-video-chapters"
            className="flex flex-wrap gap-1.5"
          >
            {config.chapters.map((ch, idx) => {
              const isActive = idx === activeChapterIdx;
              const num = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={`${ch.startSec}-${ch.label}`}
                  type="button"
                  data-testid={`op-video-chapter-${idx}`}
                  aria-pressed={isActive}
                  onClick={() => handleSelectChapter(idx)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-150',
                    isActive
                      ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                  )}
                >
                  <Play strokeWidth={1.5} className="h-3 w-3 shrink-0" />
                  <span>
                    {num} · {ch.label} [{formatTimestamp(ch.startSec)}]
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Chapter Attending Pearl */}
          {activeChapter && (
            <div
              data-testid="op-video-active-pearl"
              className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 dark:border-[#27272A] dark:bg-[#09090B]"
            >
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Attending Pearl · Step {String(activeChapterIdx + 1).padStart(2, '0')} [
                {formatTimestamp(activeChapter.startSec)}]
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {activeChapter.pearl}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Quiet Attribution Line */}
      <div
        data-testid="op-video-attribution"
        className="px-1 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]"
      >
        Operative Video: {config.title} · {config.source}
      </div>
    </div>
  );
}
