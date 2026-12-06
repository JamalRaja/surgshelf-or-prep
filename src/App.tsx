import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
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

const ShelfMode = lazy(() => import('./components/shelf/ShelfMode'));
const OrPrepMode = lazy(() => import('./components/or/OrPrepMode'));

function ModeLoadingFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
        <span>Loading surgical module...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeMode, setActiveMode] = useState<AppMode>('shelf');
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [isAnkiModalOpen, setIsAnkiModalOpen] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  // Persist every state update to surgshelf_state_v1
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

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

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Header
        activeMode={activeMode}
        onSelectMode={setActiveMode}
        ankiQueueCount={ankiCards.length}
        onOpenAnkiModal={() => setIsAnkiModalOpen(true)}
        isOffline={isOffline}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Suspense fallback={<ModeLoadingFallback />}>
          {activeMode === 'shelf' ? (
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
          ) : (
            <OrPrepMode
              procedures={ALL_PROCEDURES}
              state={state}
              onToggleFlagPreScrub={handleToggleFlagPreScrub}
            />
          )}
        </Suspense>
      </main>

      <Footer />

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
