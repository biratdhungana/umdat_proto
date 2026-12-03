/**
 * Helpers for Industry × Geography cell keys ("EMP|2361|ON"): parsing, labels, and how much a
 * unit-level change moves a cell.
 */
import { CELLS } from '../data/cells.js';
import { INDUSTRIES, PROVINCES } from '../data/reference.js';
import { STRINGS } from '../i18n/strings.js';
import { isNum } from './format.js';

export function parseCell(cell) {
  var t = cell.split('|');
  return {
    v: t[0],
    naics: t[1],
    prov: t[2],
  };
}
export function cellCode(cell, lang) {
  var n = parseCell(cell);
  return (n.naics === 'ALL' ? STRINGS[lang].all : n.naics) + '·' + n.prov;
}
export function cellName(cell, lang) {
  var n = parseCell(cell);
  return INDUSTRIES[n.naics][lang] + ', ' + PROVINCES[n.prov][lang];
}
export function valueDelta(flag, value) {
  if (!isNum(value)) {
    return 0;
  }
  if (flag.v === 'EMP') {
    return (value - flag.cur) / flag.sf;
  }
  var val = flag.opts[flag.recIdx].val;
  return (flag.cellDelta * (flag.cur - value)) / (flag.cur - val);
}
export function cellWeight(flag, cell) {
  return flag.v === 'EMP' ? 1 : CELLS[flag.cells[0]].emp / CELLS[cell].emp;
}
