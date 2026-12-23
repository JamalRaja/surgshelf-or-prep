import { LEGACY_STORAGE_KEY, STORAGE_KEY } from '../config';
import {
  ERROR_TAGS,
  type AnsweredNodeRecord,
  type ErrorTag,
  type MissedNodeRecord,
  type PersistedState,
} from '../types/clinical';

export function getDefaultState(): PersistedState {
  return {
    version: 1,
    missedNodes: {},
    answeredNodes: {},
    completedCaseIds: [],
    flaggedCaseIds: [],
    flaggedPreScrubIds: [],
    timerEnabled: false,
    includeOrPimpingInAnki: true,
    includeFlaggedPreScrubInAnki: true,
    clearQueueAfterExport: false,
    theme: 'light',
    sidebarCollapsed: false,
  };
}

function isValidErrorTag(value: unknown): value is ErrorTag {
  return typeof value === 'string' && (ERROR_TAGS as readonly string[]).includes(value);
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string')));
}

function sanitizeMissedNodes(value: unknown): Record<string, MissedNodeRecord> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result: Record<string, MissedNodeRecord> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;
    if (
      typeof rec.caseId === 'string' &&
      typeof rec.nodeId === 'string' &&
      typeof rec.selectedOptionId === 'string'
    ) {
      result[key] = {
        caseId: rec.caseId,
        nodeId: rec.nodeId,
        selectedOptionId: rec.selectedOptionId,
        errorTag: isValidErrorTag(rec.errorTag) ? rec.errorTag : undefined,
        timestamp: typeof rec.timestamp === 'number' ? rec.timestamp : Date.now(),
      };
    }
  }
  return result;
}

function sanitizeAnsweredNodes(value: unknown): Record<string, AnsweredNodeRecord> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result: Record<string, AnsweredNodeRecord> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;
    if (
      typeof rec.caseId === 'string' &&
      typeof rec.nodeId === 'string' &&
      typeof rec.isCorrect === 'boolean'
    ) {
      result[key] = {
        caseId: rec.caseId,
        nodeId: rec.nodeId,
        isCorrect: rec.isCorrect,
        timestamp: typeof rec.timestamp === 'number' ? rec.timestamp : Date.now(),
      };
    }
  }
  return result;
}

export function loadPersistedState(): PersistedState {
  const defaults = getDefaultState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return defaults;
    }
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return defaults;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return defaults;
    }

    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) {
      return defaults;
    }

    const missedNodes = sanitizeMissedNodes(obj.missedNodes);
    const answeredNodes = sanitizeAnsweredNodes(obj.answeredNodes);

    // Backfill answeredNodes from any existing missedNodes if migrating
    for (const [k, m] of Object.entries(missedNodes)) {
      if (!answeredNodes[k]) {
        answeredNodes[k] = {
          caseId: m.caseId,
          nodeId: m.nodeId,
          isCorrect: false,
          timestamp: m.timestamp,
        };
      }
    }

    return {
      version: 1,
      missedNodes,
      answeredNodes,
      completedCaseIds: sanitizeStringArray(obj.completedCaseIds),
      flaggedCaseIds: sanitizeStringArray(obj.flaggedCaseIds),
      flaggedPreScrubIds: sanitizeStringArray(obj.flaggedPreScrubIds),
      timerEnabled: typeof obj.timerEnabled === 'boolean' ? obj.timerEnabled : defaults.timerEnabled,
      includeOrPimpingInAnki:
        typeof obj.includeOrPimpingInAnki === 'boolean'
          ? obj.includeOrPimpingInAnki
          : defaults.includeOrPimpingInAnki,
      includeFlaggedPreScrubInAnki:
        typeof obj.includeFlaggedPreScrubInAnki === 'boolean'
          ? obj.includeFlaggedPreScrubInAnki
          : defaults.includeFlaggedPreScrubInAnki,
      clearQueueAfterExport:
        typeof obj.clearQueueAfterExport === 'boolean'
          ? obj.clearQueueAfterExport
          : defaults.clearQueueAfterExport,
      theme: obj.theme === 'light' || obj.theme === 'dark' ? obj.theme : defaults.theme,
      sidebarCollapsed:
        typeof obj.sidebarCollapsed === 'boolean'
          ? obj.sidebarCollapsed
          : defaults.sidebarCollapsed,
    };
  } catch {
    return defaults;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota exceeded or private browsing storage errors safely
  }
}

export function makeMissedNodeKey(caseId: string, nodeId: string): string {
  return `${caseId}::${nodeId}`;
}
