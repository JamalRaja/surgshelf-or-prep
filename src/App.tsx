import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ALL_CASES, ORGAN_SYSTEMS } from './data/cases';
import { ALL_PROCEDURES } from './data/or';
import type { ErrorTag, PersistedState } from './types/clinical';
import {
  loadPersistedState,
  makeMissedNodeKey,
  savePersistedState,
} from './utils/storage';
import { generateAnkiCards } from './utils/anki';
import { Header, type AppMode } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { AnkiExportModal } from './components/anki/AnkiExportModal';
import { QuickSearchModal } from './components/search/QuickSearchModal';

const ShelfMode = lazy(() => import('./components/shelf/ShelfMode'));
const OrPrepMode = lazy(() => import('./components/or/OrPrepMode'));

function ModeLoadingFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-600 border-t-transparent dark:border-cyan-400" />
        <span>Loading surgical module...</span>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [isAnkiModalOpen, setIsAnkiModalOpen] = useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const activeMode: AppMode = location.pathname.startsWith('/or') ? 'or' : 'shelf';

  // Persist every state update to surgshelf_state_v1
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Sync light/dark theme class to <html> and mobile status-bar theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#0f172a' : '#ffffff');
    }
  }, [state.theme]);

  // Global Cmd+K / Ctrl+K shortcut for Quick-Search Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Listen for browser online/offline transitions
  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  const ankiCards = useMemo(
    () => generateAnkiCards(state, ALL_CASES, ALL_PROCEDURES),
    [state]
  );

  const handleRecordMissedNode = useCallback(
    (caseId: string, nodeId: string, selectedOptionId: string) => {
      const key = makeMissedNodeKey(caseId, nodeId);
      setState((prev) => ({
        ...prev,
        missedNodes: {
          ...prev.missedNodes,
          [key]: {
            caseId,
            nodeId,
            selectedOptionId,
            errorTag: prev.missedNodes[key]?.errorTag,
            timestamp: Date.now(),
          },
        },
      }));
    },
    []
  );

  const handleSetNodeErrorTag = useCallback(
    (caseId: string, nodeId: string, tag: ErrorTag) => {
      const key = makeMissedNodeKey(caseId, nodeId);
      setState((prev) => {
        const existing = prev.missedNodes[key];
        if (!existing) return prev;
        return {
          ...prev,
          missedNodes: {
            ...prev.missedNodes,
            [key]: {
              ...existing,
              errorTag: existing.errorTag === tag ? undefined : tag,
            },
          },
        };
      });
    },
    []
  );

  const handleMarkCaseCompleted = useCallback((caseId: string) => {
    setState((prev) => {
      if (prev.completedCaseIds.includes(caseId)) return prev;
      return {
        ...prev,
        completedCaseIds: [...prev.completedCaseIds, caseId],
      };
    });
  }, []);

  const handleToggleFlagCase = useCallback((caseId: string) => {
    setState((prev) => {
      const exists = prev.flaggedCaseIds.includes(caseId);
      return {
        ...prev,
        flaggedCaseIds: exists
          ? prev.flaggedCaseIds.filter((id) => id !== caseId)
          : [...prev.flaggedCaseIds, caseId],
      };
    });
  }, []);

  const handleToggleFlagPreScrub = useCallback((questionId: string) => {
    setState((prev) => {
      const exists = prev.flaggedPreScrubIds.includes(questionId);
      return {
        ...prev,
        flaggedPreScrubIds: exists
          ? prev.flaggedPreScrubIds.filter((id) => id !== questionId)
          : [...prev.flaggedPreScrubIds, questionId],
      };
    });
  }, []);

  const handleToggleTimer = useCallback(() => {
    setState((prev) => ({ ...prev, timerEnabled: !prev.timerEnabled }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handleUpdateState = useCallback((patch: Partial<PersistedState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleClearExportQueue = useCallback(() => {
    setState((prev) => ({
      ...prev,
      missedNodes: {},
      flaggedPreScrubIds: [],
    }));
  }, []);

  const shelfElement = (
    <ShelfMode
      cases={ALL_CASES}
      organSystems={ORGAN_SYSTEMS}
      state={state}
      onRecordMissedNode={handleRecordMissedNode}
      onSetNodeErrorTag={handleSetNodeErrorTag}
      onMarkCaseCompleted={handleMarkCaseCompleted}
      onToggleFlagCase={handleToggleFlagCase}
      onToggleTimer={handleToggleTimer}
    />
  );

  const orElement = (
    <OrPrepMode
      procedures={ALL_PROCEDURES}
      state={state}
      onToggleFlagPreScrub={handleToggleFlagPreScrub}
    />
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeMode={activeMode}
        ankiQueueCount={ankiCards.length}
        onOpenAnkiModal={() => setIsAnkiModalOpen(true)}
        onOpenQuickSearch={() => setIsQuickSearchOpen(true)}
        theme={state.theme}
        onToggleTheme={handleToggleTheme}
        isOffline={isOffline}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-4 sm:py-6">
        <Suspense fallback={<ModeLoadingFallback />}>
          <Routes>
            <Route path="/" element={shelfElement} />
            <Route path="/case/:caseId" element={shelfElement} />
            <Route path="/or" element={orElement} />
            <Route path="/or/:procedureId" element={orElement} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />

      <QuickSearchModal
        isOpen={isQuickSearchOpen}
        onClose={() => setIsQuickSearchOpen(false)}
        cases={ALL_CASES}
        procedures={ALL_PROCEDURES}
        onNavigate={(to) => navigate(to)}
      />

      <AnkiExportModal
        isOpen={isAnkiModalOpen}
        onClose={() => setIsAnkiModalOpen(false)}
        cards={ankiCards}
        state={state}
        onUpdateState={handleUpdateState}
        onClearExportQueue={handleClearExportQueue}
      />
    </div>
  );
}
