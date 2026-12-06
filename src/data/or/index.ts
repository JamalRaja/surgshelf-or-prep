import type { OrProcedure } from '../../types/clinical';
import lapChole from './lapChole.json';
import inguinalHernia from './inguinalHernia.json';
import thyroidectomy from './thyroidectomy.json';
import breastSlnb from './breastSlnb.json';
import carotidEndarterectomy from './carotidEndarterectomy.json';
import avFistula from './avFistula.json';

export const ALL_PROCEDURES: OrProcedure[] = [
  lapChole as OrProcedure,
  inguinalHernia as OrProcedure,
  thyroidectomy as OrProcedure,
  breastSlnb as OrProcedure,
  carotidEndarterectomy as OrProcedure,
  avFistula as OrProcedure,
];
