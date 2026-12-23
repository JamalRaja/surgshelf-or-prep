import { ANKICONNECT_URL } from '../config';
import type { OrProcedure, PersistedState, ShelfCase } from '../types/clinical';

export interface AnkiCard {
  id: string;
  text: string;
  extra: string;
  tags: string[];
  category: 'missed-node' | 'or-pimping' | 'pre-scrub';
  sourceLabel: string;
}

function sanitizeTagSegment(raw: string): string {
  return raw
    .trim()
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function generateAnkiCards(
  state: PersistedState,
  cases: ShelfCase[],
  procedures: OrProcedure[]
): AnkiCard[] {
  const cards: AnkiCard[] = [];
  const caseById = new Map(cases.map((c) => [c.id, c]));
  const casesWithMissedOrCompleted = new Set<string>();

  // 1. Missed Shelf Nodes (clinical trigger + next step + Typical vs Atypical trap)
  for (const record of Object.values(state.missedNodes)) {
    const shelfCase = caseById.get(record.caseId);
    if (!shelfCase) continue;
    const node = shelfCase.nodes.find((n) => n.id === record.nodeId);
    if (!node) continue;

    casesWithMissedOrCompleted.add(shelfCase.id);

    const selectedOpt = node.options.find((o) => o.id === record.selectedOptionId);
    const yieldSegment = sanitizeTagSegment(shelfCase.yieldTier);
    const systemSegment = sanitizeTagSegment(shelfCase.organSystem);
    const topicSegment = sanitizeTagSegment(shelfCase.ankiTopicTag);
    const baseTag = `BladeAndBoards::${yieldSegment}::${systemSegment}::${topicSegment}`;

    const trapLine = node.ankiTrapNote
      ? `<br><b>NBME Trap:</b> {{c2::${escapeHtml(node.ankiTrapNote)}}}`
      : shelfCase.presentationComparison.atypicalTraps[0]
        ? `<br><b>Atypical Trap:</b> {{c2::${escapeHtml(shelfCase.presentationComparison.atypicalTraps[0])}}}`
        : '';

    const text = `<b>[${escapeHtml(shelfCase.title)} — ${escapeHtml(node.physicianTask)}]</b><br>${escapeHtml(node.ankiTrigger)} → {{c1::${escapeHtml(node.ankiAnswer)}}}${trapLine}`;

    const distractorLines = node.options
      .filter((o) => !o.isCorrect)
      .map(
        (o) =>
          `• <b>${escapeHtml(o.label)}:</b> ${escapeHtml(o.whyDistractor)} <i>(Correct when: ${escapeHtml(o.whenCorrect)})</i>`
      )
      .join('<br>');

    const extraParts: string[] = [];
    if (record.errorTag) {
      extraParts.push(`<b>Error Tag:</b> ${escapeHtml(record.errorTag)}`);
    }
    if (selectedOpt && !selectedOpt.isCorrect) {
      extraParts.push(`<b>You Selected:</b> ${escapeHtml(selectedOpt.label)}`);
    }
    extraParts.push(`<b>Bottom-Line Shelf Pearl:</b> ${escapeHtml(shelfCase.bottomLinePearl)}`);
    extraParts.push(`<b>Gold Standard:</b> ${escapeHtml(shelfCase.goldStandardTest)}`);
    extraParts.push(`<b>Key Distractor Breakdown:</b><br>${distractorLines}`);

    const tags = [baseTag];
    if (record.errorTag) {
      tags.push(`BladeAndBoards::Error::${sanitizeTagSegment(record.errorTag)}`);
    }

    cards.push({
      id: `missed-${record.caseId}-${record.nodeId}`,
      text,
      extra: extraParts.join('<br><br>'),
      tags,
      category: 'missed-node',
      sourceLabel: `${shelfCase.title} (${node.stageTitle})`,
    });
  }

  // 2. OR Pimping Pearls from missed or completed Shelf Cases (if enabled)
  if (state.includeOrPimpingInAnki) {
    for (const id of state.completedCaseIds) {
      casesWithMissedOrCompleted.add(id);
    }

    for (const caseId of casesWithMissedOrCompleted) {
      const shelfCase = caseById.get(caseId);
      if (!shelfCase) continue;
      const yieldSegment = sanitizeTagSegment(shelfCase.yieldTier);
      const systemSegment = sanitizeTagSegment(shelfCase.organSystem);
      const topicSegment = sanitizeTagSegment(shelfCase.ankiTopicTag);

      for (const pearl of shelfCase.orPimpingPearls) {
        const text = `<b>[OR Pimping — ${escapeHtml(shelfCase.title)}]</b><br>${escapeHtml(pearl.question)}<br><br>{{c1::${escapeHtml(pearl.answer)}}}`;
        const extraParts = [
          `<b>Case Pearl:</b> ${escapeHtml(shelfCase.bottomLinePearl)}`,
        ];
        if (pearl.highYieldRule) {
          extraParts.unshift(`<b>High-Yield Rule:</b> ${escapeHtml(pearl.highYieldRule)}`);
        }

        cards.push({
          id: `case-pimp-${pearl.id}`,
          text,
          extra: extraParts.join('<br><br>'),
          tags: [
            `BladeAndBoards::${yieldSegment}::${systemSegment}::${topicSegment}`,
            `SurgOR::Pimping::${sanitizeTagSegment(pearl.topicTag)}`,
          ],
          category: 'or-pimping',
          sourceLabel: `OR Pimping: ${shelfCase.title}`,
        });
      }
    }
  }

  // 3. Flagged Pre-Scrub OR Questions (if enabled)
  if (state.includeFlaggedPreScrubInAnki && state.flaggedPreScrubIds.length > 0) {
    const flaggedSet = new Set(state.flaggedPreScrubIds);
    for (const proc of procedures) {
      for (const q of proc.pimpingDeck) {
        if (!flaggedSet.has(q.id)) continue;
        const text = `<b>[Pre-Scrub OR — ${escapeHtml(proc.shortName)}]</b><br>${escapeHtml(q.question)}<br><br>{{c1::${escapeHtml(q.answer)}}}`;
        const extraParts = [
          `<b>Procedure:</b> ${escapeHtml(proc.name)} (${escapeHtml(proc.approach)})`,
        ];
        if (q.highYieldRule) {
          extraParts.unshift(`<b>High-Yield Rule:</b> ${escapeHtml(q.highYieldRule)}`);
        }
        cards.push({
          id: `prescrub-${q.id}`,
          text,
          extra: extraParts.join('<br><br>'),
          tags: [
            `SurgOR::${sanitizeTagSegment(proc.ankiProcedureTag)}`,
            `SurgOR::Topic::${sanitizeTagSegment(q.topicTag)}`,
          ],
          category: 'pre-scrub',
          sourceLabel: `Pre-Scrub: ${proc.shortName}`,
        });
      }
    }
  }

  return cards;
}

/**
 * RFC-4180 compliant CSV field escaping.
 */
function escapeCsvField(field: string): string {
  const normalized = field.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (/[",\n]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function buildAnkiCsv(cards: AnkiCard[]): string {
  const header = ['Text', 'Back Extra', 'Tags'].map(escapeCsvField).join(',');
  const rows = cards.map((card) =>
    [card.text, card.extra, card.tags.join(' ')].map(escapeCsvField).join(',')
  );
  return [header, ...rows].join('\r\n');
}

export function triggerCsvDownload(csvContent: string, filename = 'blade-and-boards-anki-export.csv'): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function stripAnkiHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

export function formatAnkiCardsAsPlainText(cards: AnkiCard[]): string {
  return cards
    .map(
      (card, idx) =>
        `--- Card ${idx + 1} (${card.sourceLabel}) ---\n${stripAnkiHtml(card.text)}\n\nExtra:\n${stripAnkiHtml(card.extra)}\n\nTags: ${card.tags.join(' ')}`
    )
    .join('\n\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

// ============================================================================
// AnkiConnect v6 Client (http://127.0.0.1:8765)
// ============================================================================

interface AnkiConnectResponse<T> {
  result: T;
  error: string | null;
}

async function invokeAnkiConnect<T>(
  action: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(ANKICONNECT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, version: 6, params }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`AnkiConnect HTTP ${response.status}`);
    }

    const data = (await response.json()) as AnkiConnectResponse<T>;
    if (data.error) {
      throw new Error(data.error);
    }
    return data.result;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function pingAnkiConnect(): Promise<number> {
  return invokeAnkiConnect<number>('version');
}

export async function getAnkiDeckNames(): Promise<string[]> {
  return invokeAnkiConnect<string[]>('deckNames');
}

export async function getAnkiModelNames(): Promise<string[]> {
  return invokeAnkiConnect<string[]>('modelNames');
}

export async function getAnkiModelFieldNames(modelName: string): Promise<string[]> {
  return invokeAnkiConnect<string[]>('modelFieldNames', { modelName });
}

export async function createAnkiDeck(deck: string): Promise<number> {
  return invokeAnkiConnect<number>('createDeck', { deck });
}

export interface AnkiPushResult {
  added: number;
  skipped: number;
  total: number;
}

export async function pushCardsToAnkiConnect(
  deckName: string,
  modelName: string,
  cards: AnkiCard[]
): Promise<AnkiPushResult> {
  await createAnkiDeck(deckName);
  const fieldNames = await getAnkiModelFieldNames(modelName);

  // Dynamically map Text and Extra / Back Extra fields
  const textField =
    fieldNames.find((f) => f.toLowerCase() === 'text') ?? fieldNames[0] ?? 'Text';
  const extraField =
    fieldNames.find((f) => f.toLowerCase() === 'back extra') ??
    fieldNames.find((f) => f.toLowerCase() === 'extra') ??
    fieldNames[1];

  const notes = cards.map((card) => {
    const fields: Record<string, string> = {
      [textField]: card.text,
    };
    if (extraField) {
      fields[extraField] = card.extra;
    }
    return {
      deckName,
      modelName,
      fields,
      options: {
        allowDuplicate: false,
        duplicateScope: 'deck',
      },
      tags: card.tags,
    };
  });

  const results = await invokeAnkiConnect<Array<number | null>>('addNotes', { notes });
  const added = results.filter((id) => id !== null).length;
  const skipped = results.length - added;

  return {
    added,
    skipped,
    total: results.length,
  };
}
