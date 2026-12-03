/**
 * The unit head's question Q-07 (why NAICS 2361 · ON employment jumped in August).
 */
import { Q07_DUE, at } from '../utils/dates.js';

export var QUESTION = {
  id: 'Q-07',
  from: 'Diane Tremblay',
  cell: 'EMP|2361|ON',
  naics: '2361',
  prov: 'ON',
  t: at(21, 9, 20),
  due: Q07_DUE,
  text: {
    en: 'Why did residential building construction (NAICS 2361) employment in Ontario jump 3.1% in August? Is it real before we publish?',
    fr: 'Pourquoi l’emploi en construction résidentielle (SCIAN 2361) en Ontario a‑t‑il bondi de 3,1 % en août? Est-ce réel, avant qu’on publie?',
  },
};
