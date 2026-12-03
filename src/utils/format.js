/**
 * Number, money, percent and text helpers for English and French.
 * French uses a narrow no-break space for thousands, a comma for decimals and "12,5 %".
 * fill('Hello %1', name) replaces %1, %2... placeholders in translated strings.
 */

export function foldText(e) {
  return String(e)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}
export function fill(e) {
  var t = arguments;
  return String(e).replace(/%(\d)/g, function (e, n) {
    var r = t[+n];
    return r === undefined ? '' : r;
  });
}
export var MINUS = '−';
export var NNBSP = '\u202F';
export var NBSP = '\xA0';
export function isNum(value) {
  return value != null && typeof value == 'number' && isFinite(value);
}
export function groupDigits(e, lang) {
  for (var n = String(Math.round(Math.abs(e))), r = ''; n.length > 3;) {
    r = (lang === 'fr' ? NNBSP : ',') + n.slice(-3) + r;
    n = n.slice(0, -3);
  }
  return n + r;
}
export function fmtInt(value, lang) {
  if (!isNum(value)) {
    return '–';
  }
  var n = Math.round(value);
  return (n < 0 ? MINUS : '') + groupDigits(n, lang);
}
export function fmtSigned(value, lang) {
  if (!isNum(value)) {
    return '–';
  }
  var n = Math.round(value);
  return n === 0 ? '0' : (n > 0 ? '+' : MINUS) + groupDigits(n, lang);
}
export function fixedAbs(e, t, lang) {
  var r = Math.abs(e).toFixed(t);
  return lang === 'fr' ? r.replace('.', ',') : r;
}
export function fmtDec(value, t, lang) {
  if (!isNum(value)) {
    return '–';
  }
  var r = Math.abs(value).toFixed(t).split('.');
  var i = groupDigits(+r[0], lang) + (t > 0 ? (lang === 'fr' ? ',' : '.') + r[1] : '');
  return (value < 0 && +Math.abs(value).toFixed(t) != 0 ? MINUS : '') + i;
}
export function fmtPct(value, t, lang) {
  if (!isNum(value)) {
    return '–';
  }
  var r = +(value * 100).toFixed(t);
  var i = (r > 0 ? '+' : r < 0 ? MINUS : '') + fixedAbs(r, t, lang);
  return lang === 'fr' ? i + NBSP + '%' : i + '%';
}
export function fmtPp(value, lang) {
  if (!isNum(value)) {
    return '–';
  }
  var n = +(value * 100).toFixed(2);
  return (
    (n > 0 ? '+' : n < 0 ? MINUS : '') +
    fixedAbs(n, 2, lang) +
    (lang === 'fr' ? NBSP + 'p.p.' : ' pp')
  );
}
export function fmtMoney(value, lang) {
  if (!isNum(value)) {
    return '–';
  }
  var n = Math.abs(value).toFixed(2).split('.');
  var r = groupDigits(+n[0], lang);
  var i = lang === 'fr' ? r + ',' + n[1] + NBSP + '$' : '$' + r + '.' + n[1];
  return (value < 0 ? MINUS : '') + i;
}
export function parseNumber(e) {
  if (e == null) {
    return NaN;
  }
  var t = String(e)
    .trim()
    .replace(/\u2212/g, '-')
    .replace(/[\s\u202f\u00a0$]/g, '');
  if (!t) {
    return NaN;
  }
  var n = 1;
  if (
    (/k$/i.test(t) && ((n = 1000), (t = t.slice(0, -1))),
    t.indexOf(',') >= 0 && t.indexOf('.') >= 0)
  ) {
    t = t.replace(/,/g, '');
  } else if (t.indexOf(',') >= 0) {
    var r = t.split(',');
    t = r.length === 2 && r[1].length !== 3 ? r[0] + '.' + r[1] : t.replace(/,/g, '');
  }
  return /^[+-]?\d*\.?\d+$/.test(t) ? parseFloat(t) * n : NaN;
}
