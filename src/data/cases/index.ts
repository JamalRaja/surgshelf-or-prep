import type { ShelfCase } from '../../types/clinical';
import traumaCases from './trauma.json';
import giCases from './gi.json';
import endocrineCases from './endocrine.json';

export const ALL_CASES: ShelfCase[] = [
  ...(traumaCases as ShelfCase[]),
  ...(giCases as ShelfCase[]),
  ...(endocrineCases as ShelfCase[]),
];

export const ORGAN_SYSTEMS: string[] = Array.from(
  new Set(ALL_CASES.map((c) => c.organSystem))
);
