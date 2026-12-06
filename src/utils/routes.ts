import type { OrProcedure, ShelfCase } from '../types/clinical';

/**
 * Generates clean, human-friendly URL slugs (e.g. `gi-ascending-cholangitis` -> `ascending-cholangitis`,
 * `or-lap-chole` -> `lap-chole`) while keeping underlying JSON IDs stable for persisted state.
 */
export function getCaseSlug(c: ShelfCase): string {
  return c.id.replace(/^(gi|trauma|endo)-/, '');
}

export function getProcedureSlug(p: OrProcedure): string {
  return p.id.replace(/^or-/, '');
}

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function findCaseByParam(cases: ShelfCase[], param: string | undefined): ShelfCase | null {
  if (!param) return null;
  const target = normalizeSlug(param);
  return (
    cases.find((c) => normalizeSlug(c.id) === target) ??
    cases.find((c) => normalizeSlug(getCaseSlug(c)) === target) ??
    cases.find((c) => normalizeSlug(c.title) === target) ??
    null
  );
}

export function findProcedureByParam(
  procedures: OrProcedure[],
  param: string | undefined
): OrProcedure | null {
  if (!param) return null;
  const target = normalizeSlug(param);
  return (
    procedures.find((p) => normalizeSlug(p.id) === target) ??
    procedures.find((p) => normalizeSlug(getProcedureSlug(p)) === target) ??
    procedures.find((p) => normalizeSlug(p.shortName) === target) ??
    procedures.find((p) => normalizeSlug(p.name) === target) ??
    null
  );
}

export function buildAbsoluteUrl(path: string): string {
  if (typeof window === 'undefined') return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${window.location.origin}${normalized}`;
}
