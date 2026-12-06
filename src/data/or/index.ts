import type { OrProcedure } from '../../types/clinical';
import lapChole from './lapChole.json';
import inguinalHernia from './inguinalHernia.json';
import thyroidectomy from './thyroidectomy.json';
import breastSlnb from './breastSlnb.json';

export const ALL_PROCEDURES: OrProcedure[] = [
  lapChole as OrProcedure,
  inguinalHernia as OrProcedure,
  thyroidectomy as OrProcedure,
  breastSlnb as OrProcedure,
];
