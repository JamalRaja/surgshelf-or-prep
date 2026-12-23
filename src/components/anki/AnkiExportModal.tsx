import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Info,
  RefreshCw,
  Send,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { DEFAULT_ANKI_DECK } from '../../config';
import type { PersistedState } from '../../types/clinical';
import {
  buildAnkiCsv,
  copyTextToClipboard,
  formatAnkiCardsAsPlainText,
  getAnkiDeckNames,
  getAnkiModelNames,
  pingAnkiConnect,
  pushCardsToAnkiConnect,
  triggerCsvDownload,
  type AnkiCard,
} from '../../utils/anki';
import { Dialog } from '../ui/dialog';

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
      void checkAnkiConnection();
    }
  }, [isOpen, checkAnkiConnection]);

  const handleCopyCors = async () => {
    try {
      await navigator.clipboard.writeText(corsSnippet);
      setCopiedCors(true);
      toast.success('AnkiConnect config copied');
      window.setTimeout(() => setCopiedCors(false), 1800);
    } catch {
      // Ignore safely
    }
  };

  const handlePushToAnki = async () => {
    if (cards.length === 0) return;
    setIsPushing(true);
    try {
      const result = await pushCardsToAnkiConnect(selectedDeck, selectedModel, cards);
      toast.success(`Pushed to ${selectedDeck}`, {
        description: `${result.added} added, ${result.skipped} skipped (duplicates).`,
      });
      if (state.clearQueueAfterExport) {
        onClearExportQueue();
      }
    } catch {
      toast('AnkiConnect requires Anki Desktop running locally', {
        action: {
          label: 'Copy Cloze Cards',
          onClick: () => {
            void copyTextToClipboard(formatAnkiCardsAsPlainText(cards)).then((ok) => {
              if (ok) {
                toast.success(
                  `Copied ${cards.length} cloze card${cards.length === 1 ? '' : 's'} to clipboard`
                );
              }
            });
          },
        },
      });
    } finally {
      setIsPushing(false);
    }
  };

  const handleDownloadCsv = () => {
    if (cards.length === 0) return;
    const csv = buildAnkiCsv(cards);
    triggerCsvDownload(csv, `blade-and-boards-anki-${new Date().toISOString().slice(0, 10)}.csv`);
    toast.success(`Exported ${cards.length} cloze card${cards.length === 1 ? '' : 's'} to CSV`, {
      description: 'Import in Anki with Note Type: Cloze and Allow HTML enabled.',
    });
    if (state.clearQueueAfterExport) {
      onClearExportQueue();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      ariaLabel="Export to Anki"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E4E4E7] bg-[#FFFFFF] px-5 py-4 dark:border-[#27272A] dark:bg-[#111113]">
        <div>
          <h2 className="text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Anki Export
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
            {cards.length} CLOZE CARD{cards.length === 1 ? '' : 'S'} QUEUED · blade_boards_state_v1
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Anki export modal"
          className="rounded-md p-1.5 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
        >
          <X strokeWidth={1.5} className="h-4 w-4" />
        </button>
      </div>

      <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
        {/* Inclusion Toggles */}
        <div className="space-y-2.5 p-5">
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Queue Filters
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-[#18181B] dark:text-[#F4F4F5]">
            <span>Include OR Pimping Pearls (from completed/missed shelf cases)</span>
            <input
              type="checkbox"
              checked={state.includeOrPimpingInAnki}
              onChange={(e) => onUpdateState({ includeOrPimpingInAnki: e.target.checked })}
              className="h-4 w-4 accent-[#0F766E] dark:accent-[#14B8A6]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-[#18181B] dark:text-[#F4F4F5]">
            <span>Include Flagged Pre-Scrub Questions (from OR Prep mode)</span>
            <input
              type="checkbox"
              checked={state.includeFlaggedPreScrubInAnki}
              onChange={(e) => onUpdateState({ includeFlaggedPreScrubInAnki: e.target.checked })}
              className="h-4 w-4 accent-[#0F766E] dark:accent-[#14B8A6]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-[#18181B] dark:text-[#F4F4F5]">
            <span>Clear Queue After Export</span>
            <input
              type="checkbox"
              checked={state.clearQueueAfterExport}
              onChange={(e) => onUpdateState({ clearQueueAfterExport: e.target.checked })}
              className="h-4 w-4 accent-[#0F766E] dark:accent-[#14B8A6]"
            />
          </label>
        </div>

        {/* Mode A: AnkiConnect Direct Push */}
        <section className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                AnkiConnect Direct Push
              </h3>
              {connStatus === 'connected' ? (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#059669] dark:text-[#10B981]">
                  <Wifi strokeWidth={1.5} className="h-3.5 w-3.5" />
                  CONNECTED v{ankiVersion ?? 6}
                </span>
              ) : connStatus === 'checking' ? (
                <span className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  CHECKING...
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#DC2626] dark:text-[#EF4444]">
                  <WifiOff strokeWidth={1.5} className="h-3.5 w-3.5" />
                  OFFLINE / BLOCKED
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => void checkAnkiConnection()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              <RefreshCw strokeWidth={1.5} className="h-3.5 w-3.5" />
              Retry Connection
            </button>
          </div>

          {connStatus === 'connected' ? (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Target Deck
                  </label>
                  <select
                    value={selectedDeck}
                    onChange={(e) => setSelectedDeck(e.target.value)}
                    className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs text-[#18181B] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:focus:border-[#14B8A6]"
                  >
                    {decks.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Cloze Note Type
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs text-[#18181B] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:focus:border-[#14B8A6]"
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
              >
                <Send strokeWidth={1.5} className="h-4 w-4" />
                <span>
                  {isPushing
                    ? 'Pushing to Anki...'
                    : `Push ${cards.length} Card${cards.length === 1 ? '' : 's'} to ${selectedDeck}`}
                </span>
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
              <div className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                Classmate Setup Helper (AnkiConnect v6 · 127.0.0.1:8765)
              </div>
              <p className="leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                Open Anki Desktop with add-on{' '}
                <code className="font-mono text-[#18181B] dark:text-[#F4F4F5]">2055492159</code>, go
                to{' '}
                <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  Tools → Add-ons → AnkiConnect → Config
                </span>
                , add this origin to{' '}
                <code className="font-mono text-[#0F766E] dark:text-[#14B8A6]">
                  webCorsOriginList
                </code>
                , and restart Anki:
              </p>

              <div className="relative rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-3 dark:border-[#27272A] dark:bg-[#111113]">
                <pre className="overflow-x-auto font-mono text-[11px] text-[#18181B] dark:text-[#F4F4F5]">
                  {corsSnippet}
                </pre>
                <button
                  type="button"
                  onClick={() => void handleCopyCors()}
                  className="absolute right-2 top-2 inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1 text-[11px] font-medium text-[#18181B] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
                >
                  {copiedCors ? (
                    <>
                      <Check strokeWidth={1.5} className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy strokeWidth={1.5} className="h-3.5 w-3.5" />
                      <span>Copy Config Snippet</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-start gap-2 border-l-2 border-[#0F766E] pl-2.5 text-[11px] leading-relaxed text-[#52525B] dark:border-[#14B8A6] dark:text-[#A1A1AA]">
                <Info strokeWidth={1.5} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E] dark:text-[#14B8A6]" />
                <span>
                  <b className="text-[#18181B] dark:text-[#F4F4F5]">Chrome / Edge / Brave on HTTPS:</b>{' '}
                  Click <b>Allow</b> on the <b>Local Network Access</b> prompt (or enable it under{' '}
                  <i>Site Settings → Privacy and security → Local network access</i>).
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Mode B: CSV Fallback */}
        <section className="space-y-2.5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                CSV Fallback Export
              </h3>
              <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                RFC-4180 escaped 3-column CSV (<code>Text</code>, <code>Back Extra</code>,{' '}
                <code>Tags</code>).
              </p>
            </div>
            <button
              type="button"
              disabled={cards.length === 0}
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#18181B] bg-[#18181B] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
            >
              <Download strokeWidth={1.5} className="h-4 w-4" />
              <span>Download CSV ({cards.length})</span>
            </button>
          </div>
          <p className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
            Anki: File → Import → Note Type: Cloze → Allow HTML in fields
          </p>
        </section>

        {/* Queue Preview */}
        <section className="p-5">
          <div className="mb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Queue Preview ({cards.length})
          </div>
          {cards.length > 0 ? (
            <div className="max-h-40 divide-y divide-[#E4E4E7] overflow-y-auto rounded-md border border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
              {cards.slice(0, 6).map((card) => (
                <div
                  key={card.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {card.sourceLabel}
                  </span>
                  <span className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                    {card.tags[0]}
                  </span>
                </div>
              ))}
              {cards.length > 6 && (
                <div className="px-3 py-1.5 text-center font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  + {cards.length - 6} more queued
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
              No cards queued yet. Miss a Shelf node, complete a case, or flag a Pre-Scrub question
              to populate the queue.
            </p>
          )}
        </section>
      </div>
    </Dialog>
  );
}
