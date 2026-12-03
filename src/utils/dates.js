/**
 * Scenario calendar and date/time formatting.
 * The scenario runs on the browser's current date: calendar.at(day, hour, minute) builds a
 * timestamp inside the freeze week, so the demo always looks current. Key moments of the
 * freeze (cut-in, release, the Q-07 due time) are defined here.
 */

export var calendar = (function () {
  var MS = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    fr: [
      'janv.',
      'févr.',
      'mars',
      'avr.',
      'mai',
      'juin',
      'juill.',
      'août',
      'sept.',
      'oct.',
      'nov.',
      'déc.',
    ],
  };
  var MP = [
    'Jan.',
    'Feb.',
    'March',
    'April',
    'May',
    'June',
    'July',
    'Aug.',
    'Sept.',
    'Oct.',
    'Nov.',
    'Dec.',
  ];
  var ML = {
    en: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    fr: [
      'janvier',
      'février',
      'mars',
      'avril',
      'mai',
      'juin',
      'juillet',
      'août',
      'septembre',
      'octobre',
      'novembre',
      'décembre',
    ],
  };
  var N = new Date();
  var T = new Date(N.getFullYear(), N.getMonth(), N.getDate());
  function add(d, k) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  }
  function bd(k) {
    var d = T;
    var s = k < 0 ? -1 : 1;
    var c = Math.abs(k);
    while (c > 0) {
      d = add(d, s);
      var w = d.getDay();
      if (w !== 0 && w !== 6) {
        c--;
      }
    }
    return d;
  }
  function day(x) {
    switch (x) {
      case 21:
        return T;
      case 20:
        return bd(-1);
      case 19:
        return bd(-2);
      case 18:
        return add(bd(-2), -1);
      case 16:
        return bd(-3);
      case 23:
        return bd(2);
      case 29:
        return bd(6);
      default:
        return add(T, x - 21);
    }
  }
  function dn(v, lang) {
    return lang === 'fr' && v === 1 ? '1er' : String(v);
  }
  function p2(v) {
    return (v < 10 ? '0' : '') + v;
  }
  function at(x, h, m) {
    var d = day(x);
    return Math.floor(
      new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m || 0).getTime() / 1000,
    );
  }
  function md(x, lang) {
    var d = day(x);
    return lang === 'fr'
      ? dn(d.getDate(), lang) + ' ' + MS.fr[d.getMonth()]
      : MS.en[d.getMonth()] + ' ' + d.getDate();
  }
  function monthYear(lang) {
    return ML[lang === 'fr' ? 'fr' : 'en'][T.getMonth()] + ' ' + T.getFullYear();
  }
  function tm(d, lang) {
    var h = d.getHours();
    var m = d.getMinutes();
    return lang === 'fr'
      ? h + ' h' + (m ? ' ' + p2(m) : '')
      : (h % 12 || 12) + ':' + p2(m) + ' ' + (h < 12 ? 'a.m.' : 'p.m.');
  }
  function iso(d) {
    return (
      d.getFullYear() +
      '-' +
      p2(d.getMonth() + 1) +
      '-' +
      p2(d.getDate()) +
      'T' +
      p2(d.getHours()) +
      ':' +
      p2(d.getMinutes()) +
      ':' +
      p2(d.getSeconds())
    );
  }
  function parse(v) {
    var a = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)(?::(\d+))?/.exec(v);
    return new Date(+a[1], a[2] - 1, +a[3], +a[4], +a[5], +(a[6] || 0));
  }
  function shiftMerges(list) {
    var off = Math.round((T - new Date(2026, 9, 22)) / 86400000);
    list.forEach(function (item) {
      var c = parse(item.createdAt);
      var o = parse(item.openedAt);
      c = new Date(c.getFullYear(), c.getMonth(), c.getDate() + off, c.getHours(), c.getMinutes());
      o = new Date(o.getFullYear(), o.getMonth(), o.getDate() + off, o.getHours(), o.getMinutes());
      item.createdAt = iso(c);
      item.openedAt = iso(o);
      item.createdEn = MP[c.getMonth()] + ' ' + c.getDate() + ', ' + c.getFullYear();
      item.createdFr = dn(c.getDate(), 'fr') + ' ' + MS.fr[c.getMonth()] + ' ' + c.getFullYear();
      var od = Math.round((new Date(o.getFullYear(), o.getMonth(), o.getDate()) - T) / 86400000);
      item.dateEn =
        (od === 0 ? 'Today' : od === -1 ? 'Yesterday' : MP[o.getMonth()] + ' ' + o.getDate()) +
        ', ' +
        tm(o, 'en');
      item.dateFr =
        (od === 0
          ? 'Aujourd’hui'
          : od === -1
            ? 'Hier'
            : dn(o.getDate(), 'fr') + ' ' + MS.fr[o.getMonth()]) +
        ', ' +
        tm(o, 'fr');
    });
    return list;
  }
  return {
    at,
    md,
    monthYear,
    shiftMerges,
    mon: MS,
    dn,
  };
})();
export function at(e, t, n) {
  return calendar.at(e, t, n);
}
export var FREEZE_DAY1_4PM = at(19, 16, 0);
export var CUT_IN = at(23, 17, 0);
export var RELEASE = at(29, 8, 30);
export var Q07_DUE = at(21, 14, 0);
export var FREEZE_DAY3_7AM = at(21, 7, 0);
export var WEEKDAYS = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  fr: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
};
export function pad2(e) {
  return (e < 10 ? '0' : '') + e;
}
export function dateParts(now) {
  var d = new Date(now * 1000);
  return {
    day: d.getDate(),
    h: d.getHours(),
    m: d.getMinutes(),
    mo: d.getMonth(),
    y: d.getFullYear(),
    wd: d.getDay(),
  };
}
export function fmtTime(now, lang) {
  var n = dateParts(now);
  return lang === 'fr'
    ? n.h + ' h' + (n.m ? ' ' + pad2(n.m) : '')
    : (n.h % 12 || 12) + ':' + pad2(n.m) + ' ' + (n.h < 12 ? 'a.m.' : 'p.m.');
}
export function fmtDay(now, lang) {
  var n = dateParts(now);
  var r = n.wd;
  return lang === 'fr'
    ? WEEKDAYS.fr[r] + ' ' + calendar.dn(n.day, 'fr') + ' ' + calendar.mon.fr[n.mo]
    : WEEKDAYS.en[r] + ' ' + calendar.mon.en[n.mo] + ' ' + n.day;
}
export function fmtDayTime(e, lang) {
  return fmtDay(e, lang) + ', ' + fmtTime(e, lang);
}
export function fmtWhen(e, now, lang) {
  var a = dateParts(e);
  var b = dateParts(now);
  return a.day === b.day && a.mo === b.mo && a.y === b.y ? fmtTime(e, lang) : fmtDayTime(e, lang);
}
