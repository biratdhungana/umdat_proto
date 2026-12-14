/**
 * Display helpers: formatting flag and record values by variable (employment, earnings,
 * hours), change descriptions and inline bar styles.
 */
import { FREQUENCIES } from '../data/reference.js';
import { STRINGS } from '../i18n/strings.js';
import { NBSP, fixedAbs, fmtDec, fmtInt, fmtMoney, fmtPct, fmtSigned, isNum } from './format.js';

export function fmtByVariable(e, t, n) {
  return e === 'EMP' ? fmtInt(t, n) : e === 'AWE' ? fmtMoney(t, n) : fmtDec(t, 1, n);
}
export function fmtFlagValue(flag, value, lang) {
  return isNum(value)
    ? flag.v === 'AWE'
      ? lang === 'fr'
        ? fmtDec(value, 2, lang) + NBSP + 'k$'
        : '$' + fmtDec(value, 2, lang) + 'K'
      : flag.v === 'HRS'
        ? fmtInt(value, lang) + NBSP + 'h'
        : fmtInt(value, lang)
    : '—';
}
export function fmtTyped(item, t) {
  var n = item[0];
  var r = item[1];
  return r === 'int'
    ? fmtInt(n, t)
    : r === 'sint'
      ? fmtSigned(n, t)
      : r === 'd1'
        ? fmtDec(n, 1, t)
        : r === 'd2'
          ? fmtDec(n, 2, t)
          : r === 'd3'
            ? fmtDec(n, 3, t)
            : r === 'money'
              ? fmtMoney(n, t)
              : r === 'pf'
                ? FREQUENCIES[n][t]
                : String(n);
}
export function fmtRecordField(e, value, lang) {
  return isNum(value)
    ? e === 'pay' || e === 'ppay'
      ? fmtDec(value, 2, lang)
      : e === 'awe' || e === 'pawe'
        ? fmtMoney(value, lang)
        : e === 'hpe'
          ? fmtDec(value, 1, lang)
          : e === 'ratio'
            ? fmtDec(value, 3, lang)
            : fmtInt(value, lang)
    : '—';
}
export function fmtRatioChange(value, value2, lang) {
  if (!isNum(value) || !isNum(value2) || value === 0) {
    return '–';
  }
  var r = value2 / value;
  return r >= 10 ? '×' + fmtInt(r, lang) : fmtPct(r - 1, 1, lang);
}
export function describeRecordChanges(e, lang) {
  return e
    .map(function (item) {
      return (
        STRINGS[lang]['rsh_' + item.k] +
        ' ' +
        fmtRecordField(item.k, item.from, lang) +
        ' → ' +
        fmtRecordField(item.k, item.to, lang)
      );
    })
    .join(' · ');
}
export function barStyle(value, t, n) {
  if (!isNum(value) || !t) {
    return 'display: none';
  }
  if (n) {
    return 'left: 0%; width: ' + Math.min(100, (Math.abs(value) / t) * 100).toFixed(2) + '%';
  }
  var r = Math.min(50, (Math.abs(value) / t) * 50);
  return 'left: ' + (value >= 0 ? 50 : 50 - r).toFixed(2) + '%; width: ' + r.toFixed(2) + '%';
}
export function withPeriod(e) {
  return /\.$/.test(e) ? e : e + '.';
}
export function fmtPctAbs(e, lang) {
  return fixedAbs(Math.abs(e) * 100, 1, lang) + (lang === 'fr' ? NBSP + '%' : '%');
}
export function styleFromCss(e) {
  let t = {};
  if (e) {
    e.split(';').forEach((item) => {
      let n = item.indexOf(':');
      if (n < 0) {
        return;
      }
      let r = item
        .slice(0, n)
        .trim()
        .replace(/-([a-z])/g, (e, t) => t.toUpperCase());
      t[r] = item.slice(n + 1).trim();
    });
  }
  return t;
}
