/**
 * AppController methods: complete-record editing (fixing every component behind a total,
 * prorating, rule checks, forcing and reverting).
 */
import { STRINGS } from '../../i18n/strings.js';
import { NBSP, fill, fmtDec, fmtInt, fmtMoney, isNum, parseNumber } from '../../utils/format.js';
import {
  EMPLOYEE_GROUPS,
  RECORD_FIELDS,
  allocate,
  derivedValues,
  prorateRecord,
  recordFieldOf,
  sameNumber,
} from '../../utils/recordMath.js';

export const recordMethods = {
  recProp(flag, t) {
    if (t == null) {
      return Object.assign({}, flag.rec);
    }
    var opt = flag.opts[t];
    var r = recordFieldOf(flag);
    if (opt.k === 'manual' || Math.abs(opt.val - flag.cur) < 1e-9) {
      return Object.assign({}, flag.rec);
    }
    if (opt.fixRec) {
      return Object.assign({}, opt.fixRec);
    }
    if (r === 'emp') {
      return prorateRecord(flag.rec, opt.val);
    }
    var i = Object.assign({}, flag.rec);
    i[r] = opt.val;
    return i;
  },
  recOf(flag, draft) {
    draft ||= this.draft(flag);
    var n = Object.assign({}, draft.rec || this.recProp(flag, draft.opt));
    if (draft.rec || this.optK(flag, draft) === 'manual') {
      n[recordFieldOf(flag)] = this.optVal(flag, draft);
    }
    return n;
  },
  recNow(flag, state) {
    var n = state.resolved[flag.id];
    return (n && n.rec) || flag.rec;
  },
  recBal(flag, draft) {
    draft ||= this.draft(flag);
    var rec = this.recOf(flag, draft);
    var prop = this.recProp(flag, draft.opt);
    var i = draft.good || prop;
    var a = rec.h + rec.s + rec.o;
    var o = isNum(a) && isNum(rec.emp) && Math.abs(a - rec.emp) < 0.5;
    var s = [rec.h, rec.s, rec.o, rec.emp].join('|');
    return {
      r: rec,
      base: prop,
      ref: i,
      sum: a,
      ok: o,
      forced: !o && draft.force === s,
      sig: s,
      totalEd: !sameNumber(rec.emp, i.emp),
      partsEd: EMPLOYEE_GROUPS.some(function (employeeGroup) {
        return !sameNumber(rec[employeeGroup], i[employeeGroup]);
      }),
    };
  },
  recSnap(flag, draft) {
    var rec = this.recOf(flag, draft);
    var r = rec.h + rec.s + rec.o;
    return isNum(r) && isNum(rec.emp) && Math.abs(r - rec.emp) < 0.5
      ? {
          h: rec.h,
          s: rec.s,
          o: rec.o,
          emp: rec.emp,
        }
      : draft.good || null;
  },
  recRules(flag, t, n, lang) {
    var t2 = STRINGS[lang];
    var a = derivedValues(t, flag.pd7 && flag.pd7.aug);
    var o = t.h + t.s + t.o;
    var s = isNum(o) && isNum(t.emp) && Math.abs(o - t.emp) >= 0.5;
    return [
      {
        id: 'bal',
        keys: ['h', 's', 'o', 'emp'],
        st: !isNum(o) || !isNum(t.emp) ? 'na' : s ? (n && n.forced ? 'forced' : 'fail') : 'pass',
        label: t2.rule_bal,
        val: fill(
          s ? t2.rule_balNo : t2.rule_balV,
          fmtInt(t.h, lang),
          fmtInt(t.s, lang),
          fmtInt(t.o, lang),
          fmtInt(o, lang),
          fmtInt(t.emp, lang),
        ),
      },
      {
        id: 'ratio',
        keys: ['ratio'],
        st: isNum(a.ratio) ? (a.ratio >= 0.18 && a.ratio <= 0.28 ? 'pass' : 'fail') : 'na',
        label: t2.rule_ratio,
        val: isNum(a.ratio) ? fmtDec(a.ratio, 3, lang) : flag.pd7 ? '—' : t2.pd7None,
      },
      {
        id: 'awe',
        keys: ['awe'],
        st: isNum(a.awe) ? (a.awe <= 3 * flag.recMed ? 'pass' : 'fail') : 'na',
        label: fill(t2.rule_awe, fmtMoney(3 * flag.recMed, lang)),
        val: fmtMoney(a.awe, lang),
      },
      {
        id: 'hrs',
        keys: ['hpe'],
        st: isNum(a.hpe) ? (a.hpe <= 80 ? 'pass' : 'fail') : 'na',
        label: t2.rule_hrs,
        val: fmtDec(a.hpe, 1, lang),
      },
    ];
  },
  recRulesTxt(flag, t, n, lang) {
    var t2 = STRINGS[lang];
    var rules = this.recRules(flag, t, n, lang);
    var o = rules.filter(function (item) {
      return item.st === 'pass';
    }).length;
    var s = rules.filter(function (item) {
      return item.st !== 'na';
    }).length;
    var c = rules
      .filter(function (item) {
        return item.st === 'fail' || item.st === 'forced';
      })
      .map(function (item) {
        return (
          t2['rn_' + item.id] +
          (lang === 'fr' ? NBSP + ': ' : ': ') +
          t2['rst_' + item.st].toLowerCase() +
          (item.st === 'fail' && item.id !== 'bal' ? ' (' + item.val + ')' : '')
        );
      });
    return c.length
      ? [fill(t2.rulesOf, String(o), String(s))].concat(c).join(' · ')
      : fill(t2.rulesAll, String(s));
  },
  recChanges(flag, t) {
    var n = recordFieldOf(flag);
    return RECORD_FIELDS.filter(function (recordField) {
      return recordField !== n && !sameNumber(t[recordField], flag.rec[recordField]);
    }).map(function (recordField) {
      return {
        k: recordField,
        from: flag.rec[recordField],
        to: t[recordField],
      };
    });
  },
  manIdx(flag) {
    for (var t = 0; t < flag.opts.length; t++) {
      if (flag.opts[t].k === 'manual') {
        return t;
      }
    }
    return flag.opts.length - 1;
  },
  keepIdx(flag) {
    for (var t = 0; t < flag.opts.length; t++) {
      if (flag.opts[t].k === 'keep') {
        return t;
      }
    }
    return 0;
  },
  recInput(flag, t, n) {
    var draft = this.draft(flag);
    if (n && !/^[\d\s.,]*$/.test(n)) {
      this.setDraft(flag, {
        recErr: t,
      });
    } else {
      var rec = this.recOf(flag, draft);
      var a = parseNumber(n);
      a = isNum(a) ? (t === 'pay' ? Math.round(a * 100) / 100 : Math.round(a)) : NaN;
      rec[t] = a;
      var o = Object.assign({}, draft.recTxt);
      o[t] = n;
      var s = {
        rec,
        recTxt: o,
        recErr: null,
        err: null,
        good: this.recSnap(flag, draft),
      };
      if (t === recordFieldOf(flag)) {
        var c = this.manIdx(flag);
        if (draft.opt !== c) {
          s.opt = c;
          s.reason = null;
        }
        s.manual = n;
      } else {
        if (draft.opt === null || draft.opt === undefined) {
          s.opt = this.keepIdx(flag);
          s.reason = null;
        }
      }
      this.setDraft(flag, s);
    }
  },
  recBlur(flag, t) {
    var draft = this.draft(flag);
    if (draft.recTxt && draft.recTxt[t] !== undefined && isNum(this.recOf(flag, draft)[t])) {
      var r = Object.assign({}, draft.recTxt);
      delete r[t];
      this.setDraft(flag, {
        recTxt: r,
      });
    }
  },
  recProrate(flag) {
    var draft = this.draft(flag);
    var rec = this.recOf(flag, draft);
    if (
      isNum(rec.emp) &&
      EMPLOYEE_GROUPS.every(function (employeeGroup) {
        return isNum(rec[employeeGroup]);
      })
    ) {
      var r = allocate([rec.h, rec.s, rec.o], rec.emp);
      rec.h = r[0];
      rec.s = r[1];
      rec.o = r[2];
      this.setDraft(flag, {
        rec,
        recTxt: null,
        force: null,
        err: null,
      });
    }
  },
  recTotal(flag) {
    var draft = this.draft(flag);
    var rec = this.recOf(flag, draft);
    var r = rec.h + rec.s + rec.o;
    if (isNum(r)) {
      rec.emp = r;
      var i = {
        rec,
        recTxt: null,
        force: null,
        err: null,
      };
      if (recordFieldOf(flag) === 'emp') {
        var a = -1;
        if (
          (flag.opts.forEach(function (opt, index) {
            if (a < 0 && opt.k !== 'manual' && Math.abs(opt.val - r) < 0.5) {
              a = index;
            }
          }),
          a >= 0)
        ) {
          if (a !== draft.opt) {
            i.opt = a;
            i.reason = null;
          }
        } else {
          var o = this.manIdx(flag);
          if (draft.opt !== o) {
            i.opt = o;
            i.reason = null;
          }
          i.manual = String(r);
        }
      }
      this.setDraft(flag, i);
    }
  },
  recForce(flag) {
    var bal = this.recBal(flag);
    if (!bal.ok) {
      this.setDraft(flag, {
        force: bal.sig,
        err: null,
      });
    }
  },
  recRevert(flag) {
    var draft = this.draft(flag);
    var rec = this.recOf(flag, draft);
    var r = recordFieldOf(flag);
    var i = this.optK(flag, draft) === 'manual';
    var a = {
      recTxt: null,
      force: null,
      err: null,
      good: null,
    };
    var o = draft.good || (r === 'emp' && i ? flag.rec : this.recProp(flag, draft.opt));
    EMPLOYEE_GROUPS.concat(['emp']).forEach(function (employeeGroup) {
      rec[employeeGroup] = o[employeeGroup];
    });
    if (r === 'emp' && i) {
      if (Math.abs(o.emp - flag.cur) < 1e-9) {
        a.opt = this.keepIdx(flag);
        a.reason = null;
      } else {
        a.manual = String(o.emp);
      }
    }
    a.rec = rec;
    this.setDraft(flag, a);
  },
};
