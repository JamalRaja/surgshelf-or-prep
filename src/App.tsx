import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { DEFAULT_ANKI_DECK } from './config';
import { ALL_CASES, ORGAN_SYSTEMS } from './data/cases';
import { ALL_PROCEDURES } from './data/or';
import type { ErrorTag, PersistedState } from './types/clinical';
import {
  loadPersistedState,
  makeMissedNodeKey,
  savePersistedState,
} from './utils/storage';
import {
  copyTextToClipboard,
  formatAnkiCardsAsPlainText,
  generateAnkiCards,
  getAnkiModelNames,
  pingAnkiConnect,
  pushCardsToAnkiConnect,
} from './utils/anki';
import { findCaseByParam, findProcedureByParam } from './utils/routes';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { PwaUpdateNotifier } from './components/layout/PwaUpdateNotifier';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader, type BreadcrumbCrumb } from './components/layout/TopHeader';
import { MobileBottomDock } from './components/layout/MobileBottomDock';
import { AnkiExportModal } from './components/anki/AnkiExportModal';
import { QuickSearchModal } from './components/search/QuickSearchModal';
import { PageTransition } from './components/motion/MotionPrimitives';
import {
  inferRotationFromPath,
  loadActiveRotation,
  saveActiveRotation,
  saveLastVisitedRoute,
  type RotationId,
} from './utils/rotationState';
import LaunchPage from './pages/LaunchPage';

const ShelfMode = lazy(() => import('./components/shelf/ShelfMode'));
const OrPrepMode = lazy(() => import('./components/or/OrPrepMode'));
const OrSurvivalMode = lazy(() => import('./components/orSurvival/OrSurvivalMode'));
const PeriopMedsPage = lazy(() => import('./pages/PeriopMedsPage'));
const AnesthesiaPage = lazy(() => import('./pages/AnesthesiaPage'));
const SicuMode = lazy(() => import('./components/sicu/SicuMode'));
const VascularMode = lazy(() => import('./components/vascular/VascularMode'));
const AntibioticsPage = lazy(() => import('./pages/AntibioticsPage'));
const TelemetryPage = lazy(() => import('./pages/TelemetryPage'));
const ImArrhythmiasPage = lazy(() => import('./pages/ImArrhythmiasPage'));
const ImTemplatesPage = lazy(() => import('./pages/ImTemplatesPage'));
const ImFluidsLytesPage = lazy(() => import('./pages/ImFluidsLytesPage'));
const ImAntibioticsPage = lazy(() => import('./pages/ImAntibioticsPage'));
const ImMedsPage = lazy(() => import('./pages/ImMedsPage'));
const ImCalculatorsPage = lazy(() => import('./pages/ImCalculatorsPage'));
const DrainsGuidePage = lazy(() => import('./pages/DrainsGuidePage'));
const SurgeryTemplatesPage = lazy(() => import('./pages/SurgeryTemplatesPage'));
const PocketCardsPage = lazy(() => import('./pages/PocketCardsPage'));
const AnalyticsMode = lazy(() => import('./components/analytics/AnalyticsMode'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ModeLoadingFallback() {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-3xl items-center justify-center">
      <div className="flex items-center gap-2.5 font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#0F766E] border-t-transparent dark:border-[#14B8A6]" />
        <span>LOADING MODULE...</span>
      </div>
    </div>
  );
}

function TelemetryRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/im/telemetry', search, hash }} replace />;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [activeRotation, setActiveRotation] = useState<RotationId>(() => loadActiveRotation());
  const [isAnkiModalOpen, setIsAnkiModalOpen] = useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(90);

  const handleSelectRotation = useCallback((rot: RotationId) => {
    setActiveRotation(rot);
    saveActiveRotation(rot);
  }, []);

  // Auto-sync active rotation + persist last visited clinical route
  useEffect(() => {
    const inferred = inferRotationFromPath(location.pathname);
    if (inferred && inferred !== activeRotation) {
      setActiveRotation(inferred);
      saveActiveRotation(inferred);
    }
    saveLastVisitedRoute(location.pathname, location.search, inferred ?? activeRotation);
  }, [location.pathname, location.search, activeRotation]);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isOfflineReady, setIsOfflineReady] = useState<boolean>(false);

  // Persist every state update to blade_boards_state_v1
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Sync Clinical Paper (light) / Neutral Zinc (dark) theme to <html> and mobile status bar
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
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#09090B' : '#FAFAFA');
    }
  }, [state.theme]);

  // Global Cmd+K / Ctrl+K shortcut and `[` Zen-mode sidebar toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickSearchOpen((prev) => !prev);
        return;
      }

      if (e.key === '[' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (isQuickSearchOpen || isAnkiModalOpen) return;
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
        e.preventDefault();
        setState((prev) => ({
          ...prev,
          sidebarCollapsed: !prev.sidebarCollapsed,
        }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isQuickSearchOpen, isAnkiModalOpen]);

  // Online/offline detection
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

  const dueCount = Object.keys(state.missedNodes).length;

  // Compute clean TopHeader breadcrumbs from current route
  const breadcrumbs = useMemo<BreadcrumbCrumb[]>(() => {
    const path = location.pathname;
    if (path.startsWith('/or-survival')) {
      return [{ label: 'Surgery', to: '/shelf' }, { label: 'OR Survival' }];
    }
    if (path.startsWith('/periop-meds')) {
      return [{ label: 'Tools', to: '/tools/pocket-cards' }, { label: 'Perioperative Meds' }];
    }
    if (path.startsWith('/tools/pocket-cards')) {
      return [{ label: 'Tools' }, { label: 'Pocket Cards' }];
    }
    if (path.startsWith('/tools/drains')) {
      return [{ label: 'Tools', to: '/tools/pocket-cards' }, { label: 'Lines, Tubes & Drains' }];
    }
    if (path.startsWith('/surgery/templates')) {
      return [{ label: 'Surgery', to: '/shelf' }, { label: 'Floor Templates' }];
    }
    if (path.startsWith('/anesthesia')) {
      return [{ label: 'Tools', to: '/tools/pocket-cards' }, { label: 'Anesthesia' }];
    }
    if (path.startsWith('/sicu')) {
      return [{ label: 'Surgery', to: '/shelf' }, { label: 'SICU Cheatsheet' }];
    }
    if (path.startsWith('/vascular')) {
      return [{ label: 'Surgery', to: '/shelf' }, { label: 'Vascular' }];
    }
    if (path.startsWith('/antibiotics')) {
      return [{ label: 'Surgery', to: '/shelf' }, { label: 'Surgical Antibiotics' }];
    }
    if (path.startsWith('/im/telemetry') || path.startsWith('/telemetry')) {
      return [{ label: 'Internal Medicine', to: '/im/telemetry' }, { label: 'ECG & Telemetry' }];
    }
    if (path.startsWith('/im/arrhythmias')) {
      return [{ label: 'Internal Medicine', to: '/im/telemetry' }, { label: 'Arrhythmia Flowcharts' }];
    }
    if (path.startsWith('/im/templates')) {
      return [{ label: 'Internal Medicine', to: '/im/telemetry' }, { label: 'A&P Templates' }];
    }
    if (path.startsWith('/im/fluids-lytes')) {
      return [{ label: 'Internal Medicine', to: '/im/telemetry' }, { label: 'Fluids & Lytes' }];
    }
    if (path.startsWith('/im/antibiotics')) {
      return [{ label: 'Internal Medicine', to: '/im/telemetry' }, { label: 'Empiric Antibiotics' }];
    }
    if (path.startsWith('/im/meds')) {
      return [{ label: 'Internal Medicine', to: '/im/telemetry' }, { label: 'IM Meds & Holds' }];
    }
    if (path.startsWith('/im/calculators')) {
      return [{ label: 'Internal Medicine', to: '/im/telemetry' }, { label: 'IM Calculators' }];
    }
    if (path.startsWith('/analytics')) {
      return [{ label: 'Surgery', to: '/shelf' }, { label: 'NBME Analytics' }];
    }
    if (path.startsWith('/about')) {
      return [{ label: 'About & Clinical Spec' }];
    }
    if (path.startsWith('/or/')) {
      const slug = path.slice(4);
      const proc = findProcedureByParam(ALL_PROCEDURES, slug);
      return [
        { label: 'Pre-Scrub OR', to: '/or' },
        { label: proc ? proc.shortName : slug },
      ];
    }
    if (path === '/or') {
      return [{ label: 'Surgery', to: '/shelf' }, { label: 'Pre-Scrub OR' }];
    }
    if (path.startsWith('/case/')) {
      const slug = path.slice(6);
      const shelfCase = findCaseByParam(ALL_CASES, slug);
      if (shelfCase) {
        return [
          { label: 'Surgery', to: '/shelf' },
          {
            label: shelfCase.organSystem,
            to: `/shelf?system=${encodeURIComponent(shelfCase.organSystem)}`,
          },
          { label: shelfCase.title },
        ];
      }
      return [{ label: 'Surgery', to: '/shelf' }, { label: slug }];
    }
    if (path === '/shelf') {
      return [{ label: 'Surgery' }, { label: 'Shelf Algorithms' }];
    }
    if (path === '/') {
      return [{ label: 'Blade & Boards' }];
    }
    return [{ label: 'Not Found' }];
  }, [location.pathname]);

  const isLaunchRoute = location.pathname === '/' && !location.search;
  const isShelfRoute =
    location.pathname === '/shelf' || location.pathname.startsWith('/case/');

  const directPath = `${location.pathname}${location.search}`;

  const handleRecordNodeAnswer = useCallback(
    (caseId: string, nodeId: string, selectedOptionId: string, isCorrect: boolean) => {
      const key = makeMissedNodeKey(caseId, nodeId);
      const now = Date.now();
      setState((prev) => ({
        ...prev,
        answeredNodes: {
          ...prev.answeredNodes,
          [key]: {
            caseId,
            nodeId,
            isCorrect,
            timestamp: now,
          },
        },
        missedNodes: isCorrect
          ? prev.missedNodes
          : {
              ...prev.missedNodes,
              [key]: {
                caseId,
                nodeId,
                selectedOptionId,
                errorTag: prev.missedNodes[key]?.errorTag,
                timestamp: now,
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
    setState((prev) => {
      const next = !prev.timerEnabled;
      toast(next ? '90-second Shelf pace timer enabled' : '90-second pace timer paused');
      return { ...prev, timerEnabled: next };
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handleToggleSidebarCollapse = useCallback(() => {
    setState((prev) => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed,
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

  const handleQuickPushAnki = useCallback(async () => {
    if (ankiCards.length === 0) {
      toast('No cards queued yet', {
        description: 'Miss a node, complete a case, or flag a Pre-Scrub question first.',
      });
      return;
    }
    try {
      await pingAnkiConnect();
      const models = await getAnkiModelNames();
      const clozeModel =
        models.find((m) => m.toLowerCase() === 'cloze') ??
        models.find((m) => m.toLowerCase().includes('cloze')) ??
        models[0] ??
        'Cloze';
      const result = await pushCardsToAnkiConnect(DEFAULT_ANKI_DECK, clozeModel, ankiCards);
      toast.success(`Pushed to ${DEFAULT_ANKI_DECK}`, {
        description: `${result.added} added, ${result.skipped} skipped (duplicates).`,
      });
      if (state.clearQueueAfterExport) {
        handleClearExportQueue();
      }
    } catch {
      toast('AnkiConnect requires Anki Desktop running locally', {
        action: {
          label: 'Copy Cloze Cards',
          onClick: () => {
            void copyTextToClipboard(formatAnkiCardsAsPlainText(ankiCards)).then((ok) => {
              if (ok) {
                toast.success(
                  `Copied ${ankiCards.length} cloze card${ankiCards.length === 1 ? '' : 's'} to clipboard`
                );
              }
            });
          },
        },
      });
    }
  }, [ankiCards, state.clearQueueAfterExport, handleClearExportQueue]);

  const shelfElement = (
    <ShelfMode
      cases={ALL_CASES}
      organSystems={ORGAN_SYSTEMS}
      state={state}
      onRecordNodeAnswer={handleRecordNodeAnswer}
      onSetNodeErrorTag={handleSetNodeErrorTag}
      onMarkCaseCompleted={handleMarkCaseCompleted}
      onToggleFlagCase={handleToggleFlagCase}
      onQuickPushAnki={handleQuickPushAnki}
      onTimerSecondsChange={setTimerSeconds}
    />
  );

  const orElement = (
    <OrPrepMode
      procedures={ALL_PROCEDURES}
      state={state}
      onToggleFlagPreScrub={handleToggleFlagPreScrub}
    />
  );

  const analyticsElement = <AnalyticsMode cases={ALL_CASES} state={state} />;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] transition-colors duration-150 dark:bg-[#09090B] dark:text-[#F4F4F5]">
      {!isLaunchRoute && (
        <Sidebar
          activeRotation={activeRotation}
          onSelectRotation={handleSelectRotation}
          dueCount={dueCount}
          ankiQueueCount={ankiCards.length}
          theme={state.theme}
          onToggleTheme={handleToggleTheme}
          onOpenAnkiModal={() => setIsAnkiModalOpen(true)}
          isOffline={isOffline}
          isOfflineReady={isOfflineReady}
          collapsed={state.sidebarCollapsed}
          onToggleCollapse={handleToggleSidebarCollapse}
        />
      )}

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-150 print:pl-0 ${
          isLaunchRoute || state.sidebarCollapsed ? 'lg:pl-0' : 'lg:pl-[240px]'
        }`}
      >
        {!isLaunchRoute && (
          <TopHeader
            breadcrumbs={breadcrumbs}
            directPath={directPath}
            showTimerToggle={isShelfRoute}
            timerEnabled={state.timerEnabled}
            timerSeconds={timerSeconds}
            onToggleTimer={handleToggleTimer}
            onOpenQuickSearch={() => setIsQuickSearchOpen(true)}
            onOpenAnkiModal={() => setIsAnkiModalOpen(true)}
            ankiQueueCount={ankiCards.length}
            sidebarCollapsed={state.sidebarCollapsed}
            onToggleSidebarCollapse={handleToggleSidebarCollapse}
          />
        )}

        <main
          className={
            isLaunchRoute
              ? 'flex-1'
              : 'flex-1 px-4 pt-6 pb-[calc(5.25rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:pb-8'
          }
        >
          <ErrorBoundary>
            <Suspense fallback={<ModeLoadingFallback />}>
              <AnimatePresence mode="wait">
                <PageTransition key={location.pathname}>
                  <Routes location={location}>
                    <Route
                      path="/"
                      element={
                        location.search ? (
                          <Navigate to={{ pathname: '/shelf', search: location.search }} replace />
                        ) : (
                          <LaunchPage
                            activeRotation={activeRotation}
                            onSelectRotation={handleSelectRotation}
                            caseCount={ALL_CASES.length}
                            procedureCount={ALL_PROCEDURES.length}
                            ankiQueueCount={ankiCards.length}
                            theme={state.theme}
                            onToggleTheme={handleToggleTheme}
                            onOpenQuickSearch={() => setIsQuickSearchOpen(true)}
                            onOpenAnkiModal={() => setIsAnkiModalOpen(true)}
                            isOffline={isOffline}
                            isOfflineReady={isOfflineReady}
                          />
                        )
                      }
                    />
                    <Route path="/shelf" element={shelfElement} />
                    <Route path="/case/:caseId" element={shelfElement} />
                    <Route path="/or" element={orElement} />
                    <Route path="/or/:procedureId" element={orElement} />
                    <Route path="/or-survival" element={<OrSurvivalMode />} />
                    <Route path="/periop-meds" element={<PeriopMedsPage />} />
                    <Route path="/anesthesia" element={<AnesthesiaPage />} />
                    <Route path="/sicu" element={<SicuMode />} />
                    <Route path="/vascular" element={<VascularMode />} />
                    <Route path="/antibiotics" element={<AntibioticsPage />} />
                    <Route path="/im" element={<Navigate to="/im/telemetry" replace />} />
                    <Route path="/im/telemetry" element={<TelemetryPage />} />
                    <Route path="/im/arrhythmias" element={<ImArrhythmiasPage />} />
                    <Route path="/im/templates" element={<ImTemplatesPage />} />
                    <Route path="/im/fluids-lytes" element={<ImFluidsLytesPage />} />
                    <Route path="/im/antibiotics" element={<ImAntibioticsPage />} />
                    <Route path="/im/meds" element={<ImMedsPage />} />
                    <Route path="/im/calculators" element={<ImCalculatorsPage />} />
                    <Route path="/telemetry" element={<TelemetryRedirect />} />
                    <Route path="/surgery" element={<Navigate to="/shelf" replace />} />
                    <Route path="/surgery/templates" element={<SurgeryTemplatesPage />} />
                    <Route path="/tools/drains" element={<DrainsGuidePage />} />
                    <Route path="/tools/pocket-cards" element={<PocketCardsPage />} />
                    <Route path="/analytics" element={analyticsElement} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </PageTransition>
              </AnimatePresence>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <MobileBottomDock
        activeRotation={activeRotation}
        onOpenQuickSearch={() => setIsQuickSearchOpen(true)}
      />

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

      <PwaUpdateNotifier onOfflineReadyChange={setIsOfflineReady} />

      <Toaster
        theme={state.theme}
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast:
              'rounded-md border border-[#E4E4E7] bg-[#FFFFFF] text-[#18181B] shadow-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5]',
            description: 'text-[#52525B] dark:text-[#A1A1AA]',
          },
        }}
      />
      </div>
    </MotionConfig>
  );
}
