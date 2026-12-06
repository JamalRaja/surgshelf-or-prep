import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Info,
  RefreshCw,
  Send,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { DEFAULT_ANKI_DECK } from '../../config';
import type { PersistedState } from '../../types/clinical';
import {
  buildAnkiCsv,
  getAnkiDeckNames,
  getAnkiModelNames,
  pingAnkiConnect,
  pushCardsToAnkiConnect,
  triggerCsvDownload,
  type AnkiCard,
} from '../../utils/anki';

interface AnkiExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: AnkiCard[];
  state: PersistedState;
  onUpdateState: (patch: Partial<PersistedState>) => void;
  onClearExportQueue: () => void;
}

type ConnectionStatus = 'checking' | 'connected' | 'offline';

export function AnkiExportModal({
  isOpen,
  onClose,
  cards,
  state,
  onUpdateState,
  onClearExportQueue,
}: AnkiExportModalProps) {
  const [connStatus, setConnStatus] = useState<ConnectionStatus>('checking');
  const [ankiVersion, setAnkiVersion] = useState<number | null>(null);
  const [decks, setDecks] = useState<string[]>([DEFAULT_ANKI_DECK]);
  const [selectedDeck, setSelectedDeck] = useState<string>(DEFAULT_ANKI_DECK);
  const [models, setModels] = useState<string[]>(['Cloze']);
  const [selectedModel, setSelectedModel] = useState<string>('Cloze');
  const [isPushing, setIsPushing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedCors, setCopiedCors] = useState(false);

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';

  const corsSnippet = JSON.stringify(
    {
      webCorsOriginList: ['http://localhost', currentOrigin],
    },
    null,
    2
  );

  const checkAnkiConnection = useCallback(async () => {
    setConnStatus('checking');
    try {
      const version = await pingAnkiConnect();
      setAnkiVersion(version);
      setConnStatus('connected');

      const [deckList, modelList] = await Promise.all([
        getAnkiDeckNames(),
        getAnkiModelNames(),
      ]);

      const mergedDecks = deckList.includes(DEFAULT_ANKI_DECK)
        ? deckList
        : [DEFAULT_ANKI_DECK, ...deckList];
      setDecks(mergedDecks);
      setSelectedDeck(DEFAULT_ANKI_DECK);

      setModels(modelList.length > 0 ? modelList : ['Cloze']);
      const detectedCloze =
        modelList.find((m) => m.toLowerCase() === 'cloze') ??
        modelList.find((m) => m.toLowerCase().includes('cloze')) ??
        modelList[0] ??
        'Cloze';
      setSelectedModel(detectedCloze);
    } catch {
      setAnkiVersion(null);
      setConnStatus('offline');
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setToastMessage(null);
      void checkAnkiConnection();
    }
  }, [isOpen, checkAnkiConnection]);

  if (!isOpen) return null;

  const handleCopyCors = async () => {
    try {
      await navigator.clipboard.writeText(corsSnippet);
      setCopiedCors(true);
      window.setTimeout(() => setCopiedCors(false), 2000);
    } catch {
      // Fallback ignored safely
    }
  };

  const handlePushToAnki = async () => {
    if (cards.length === 0) return;
    setIsPushing(true);
    setToastMessage(null);
    try {
      const result = await pushCardsToAnkiConnect(selectedDeck, selectedModel, cards);
      setToastMessage({
        type: 'success',
        text: `Pushed to "${selectedDeck}": ${result.added} added, ${result.skipped} skipped (duplicates).`,
      });
      if (state.clearQueueAfterExport) {
        onClearExportQueue();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to push notes to AnkiConnect.';
      setToastMessage({ type: 'error', text: msg });
    } finally {
      setIsPushing(false);
    }
  };

  const handleDownloadCsv = () => {
    if (cards.length === 0) return;
    const csv = buildAnkiCsv(cards);
    triggerCsvDownload(csv, `surgshelf-anki-${new Date().toISOString().slice(0, 10)}.csv`);
    setToastMessage({
      type: 'success',
      text: `Downloaded ${cards.length} cloze card${cards.length === 1 ? '' : 's'} as CSV.`,
    });
    if (state.clearQueueAfterExport) {
      onClearExportQueue();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export to Anki"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm dark:bg-black/75"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Dual Anki Export Engine
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {cards.length} cloze card{cards.length === 1 ? '' : 's'} queued from{' '}
              <code className="text-cyan-700 dark:text-cyan-300">surgshelf_state_v1</code>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Anki export modal"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Toast Banner */}
          {toastMessage && (
            <div
              className={`flex items-start gap-2 rounded-xl border p-3 text-xs font-medium ${
                toastMessage.type === 'success'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              {toastMessage.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <span>{toastMessage.text}</span>
            </div>
          )}

          {/* Queue Inclusion Toggles */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/75">
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Card Generation Options
            </div>
            <div className="space-y-2.5">
              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-800 dark:text-slate-200">
                <span>Include OR Pimping Pearls (from completed/missed shelf cases)</span>
                <input
                  type="checkbox"
                  checked={state.includeOrPimpingInAnki}
                  onChange={(e) =>
                    onUpdateState({ includeOrPimpingInAnki: e.target.checked })
                  }
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-800 dark:text-slate-200">
                <span>Include Flagged Pre-Scrub Questions (from OR Prep mode)</span>
                <input
                  type="checkbox"
                  checked={state.includeFlaggedPreScrubInAnki}
                  onChange={(e) =>
                    onUpdateState({ includeFlaggedPreScrubInAnki: e.target.checked })
                  }
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-800 dark:text-slate-200">
                <span>Clear Queue After Export</span>
                <input
                  type="checkbox"
                  checked={state.clearQueueAfterExport}
                  onChange={(e) =>
                    onUpdateState({ clearQueueAfterExport: e.target.checked })
                  }
                  className="h-4 w-4 accent-cyan-600"
                />
              </label>
            </div>
          </div>

          {/* MODE A: AnkiConnect Direct Push */}
          <section className="rounded-xl border border-indigo-200 bg-slate-50 p-4 dark:border-indigo-500/35 dark:bg-slate-950/80">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Mode A — AnkiConnect Direct Push
                </h3>
                {connStatus === 'connected' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-400/60 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/40">
                    <Wifi className="h-3 w-3" />
                    Connected (v{ankiVersion ?? 6})
                  </span>
                ) : connStatus === 'checking' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Checking...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800 ring-1 ring-rose-400/60 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/40">
                    <WifiOff className="h-3 w-3" />
                    Anki Offline or Blocked
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => void checkAnkiConnection()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Connection
              </button>
            </div>

            {connStatus === 'connected' ? (
              <div className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Target Deck (auto-created if missing)
                    </label>
                    <select
                      value={selectedDeck}
                      onChange={(e) => setSelectedDeck(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {decks.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Cloze Note Type (auto-maps Extra / Back Extra)
                    </label>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {models.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cards.length === 0 || isPushing}
                  onClick={() => void handlePushToAnki()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {isPushing
                      ? 'Pushing to Anki...'
                      : `Push ${cards.length} Card${cards.length === 1 ? '' : 's'} to ${selectedDeck}`}
                  </span>
                </button>
              </div>
            ) : (
              /* Dynamic Classmate Setup Helper — auto-expanded when offline/blocked */
              <div className="mt-4 space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs dark:border-amber-500/35 dark:bg-amber-950/20">
                <div className="font-bold text-amber-900 dark:text-amber-200">
                  Classmate Setup Helper (AnkiConnect v6 on 127.0.0.1:8765)
                </div>
                <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                  Make sure Anki Desktop is open with the <b>AnkiConnect</b> add-on (code{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-cyan-800 dark:bg-slate-900 dark:text-cyan-300">
                    2055492159
                  </code>
                  ). Then open{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Anki → Tools → Add-ons → AnkiConnect → Config
                  </span>
                  , add this origin to{' '}
                  <code className="text-cyan-800 dark:text-cyan-300">webCorsOriginList</code>, and
                  restart Anki:
                </p>

                <div className="relative rounded-lg border border-slate-300 bg-slate-900 p-3 dark:border-slate-800 dark:bg-slate-950">
                  <pre className="overflow-x-auto font-mono text-[11px] text-cyan-200">
                    {corsSnippet}
                  </pre>
                  <button
                    type="button"
                    onClick={() => void handleCopyCors()}
                    className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
                  >
                    {copiedCors ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Config Snippet</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-cyan-300 bg-cyan-50 p-2.5 text-[11px] leading-relaxed text-cyan-950 dark:border-cyan-500/30 dark:bg-cyan-950/25 dark:text-cyan-100">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700 dark:text-cyan-400" />
                  <span>
                    <b>Chrome / Edge / Brave on HTTPS:</b> When prompted for{' '}
                    <b>Local Network Access</b>, click <b>Allow</b> (or enable it under{' '}
                    <i>Site Settings → Privacy and security → Local network access</i>) so the
                    browser can reach{' '}
                    <code className="text-cyan-800 dark:text-cyan-300">127.0.0.1:8765</code>.
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* MODE B: Download CSV Fallback */}
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/80">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Mode B — Download CSV Fallback
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Always-active 3-column RFC-4180 escaped CSV (<code>Text</code>,{' '}
                  <code>Back Extra</code>, <code>Tags</code>).
                </p>
              </div>
              <button
                type="button"
                disabled={cards.length === 0}
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                <Download className="h-4 w-4" />
                <span>Download CSV ({cards.length})</span>
              </button>
            </div>
            <p className="mt-2.5 rounded-lg bg-white px-3 py-2 text-[11px] text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900/90 dark:text-slate-300 dark:ring-0">
              <b>Anki Import Steps:</b> File → Import → Note Type: <b>Cloze</b> → check{' '}
              <b>Allow HTML in fields</b> → map Field 1 = Text, Field 2 = Back Extra, Field 3 =
              Tags.
            </p>
          </section>

          {/* Queued Cards Preview */}
          {cards.length > 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Queue Preview ({cards.length} total)
              </div>
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                {cards.slice(0, 6).map((card) => (
                  <div
                    key={card.id}
                    className="rounded-lg border border-slate-200 bg-white p-2.5 text-[11px] dark:border-slate-800 dark:bg-slate-900/70"
                  >
                    <div className="font-semibold text-cyan-800 dark:text-cyan-300">
                      {card.sourceLabel}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {card.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] text-indigo-700 dark:bg-slate-800 dark:text-indigo-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                {cards.length > 6 && (
                  <p className="text-center text-[11px] text-slate-500">
                    + {cards.length - 6} more queued cards
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No cards queued yet. Miss a shelf decision node, complete a case (for OR Pimping
              Pearls), or flag a Pre-Scrub OR question to populate your Anki export queue.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
