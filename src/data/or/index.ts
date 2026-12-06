import type { OrProcedure } from '../../types/clinical';
import lapChole from './lapChole.json';
import inguinalHernia from './inguinalHernia.json';

export const ALL_PROCEDURES: OrProcedure[] = [
  lapChole as OrProcedure,
  inguinalHernia as OrProcedure,
];
