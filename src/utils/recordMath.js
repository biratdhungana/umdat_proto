/**
 * Math for complete-record editing: splitting a total across employee groups, derived values
 * (average weekly earnings, hours per employee, PD7 average monthly earnings, payroll ratio) and
 * number comparison.
 */
import { isNum } from './format.js';

export var RECORD_FIELDS = ['h', 's', 'o', 'emp', 'pay', 'hrs'];
export var EMPLOYEE_GROUPS = ['h', 's', 'o'];
export function recordFieldOf(flag) {
  return flag.v === 'AWE' ? 'pay' : flag.v === 'HRS' ? 'hrs' : 'emp';
}
export function allocate(e, t) {
  var n = e.reduce(function (acc, item) {
    return acc + item;
  }, 0);
  var r = e.length;
  var i = e.map(function (item) {
    return n > 0 ? (item * t) / n : t / r;
  });
  var a = i.map(Math.floor);
  var o =
    Math.round(t) -
    a.reduce(function (acc, item) {
      return acc + item;
    }, 0);
  i.map(function (item, index) {
    return {
      i: index,
      r: item - Math.floor(item),
    };
  })
    .sort(function (a2, b) {
      return b.r - a2.r || a2.i - b.i;
    })
    .forEach(function (item) {
      if (o > 0) {
        a[item.i]++;
        o--;
      }
    });
  return a;
}
export function prorateRecord(e, t) {
  var n = e.emp > 0 ? t / e.emp : 0;
  var r = allocate([e.h, e.s, e.o], t);
  return {
    h: r[0],
    s: r[1],
    o: r[2],
    emp: t,
    pay: Math.round(e.pay * n * 100) / 100,
    hrs: Math.round(e.hrs * n),
  };
}
// e is the BPS record, t the PD7 record for the same month. Payroll is in thousands of dollars,
// so × 1,000 gives dollars. The payroll ratio compares earnings per employee: BPS average
// weekly earnings ÷ PD7 average monthly earnings.
export function derivedValues(e, t) {
  var n = isNum(e.emp) && e.emp > 0;
  var awe = n && isNum(e.pay) ? (e.pay * 1000) / e.emp : NaN;
  var pawe = t && isNum(t.emp) && t.emp > 0 && isNum(t.pay) ? (t.pay * 1000) / t.emp : NaN;
  return {
    awe: awe,
    hpe: n && isNum(e.hrs) ? e.hrs / e.emp : NaN,
    pawe: pawe,
    ratio: isNum(awe) && isNum(pawe) && pawe > 0 ? awe / pawe : NaN,
  };
}
export function sameNumber(value, value2) {
  return isNum(value) && isNum(value2)
    ? Math.abs(value - value2) < 1e-6
    : !isNum(value) && !isNum(value2);
}
