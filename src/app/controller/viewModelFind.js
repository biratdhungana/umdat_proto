/**
 * View model for the Find step (record view and cell view) and the audit trail.
 */
import { CELL_UNITS } from '../../data/cellUnits.js';
import { CELLS } from '../../data/cells.js';
import { FLAGS, FLAG_BY_ENT, FLAG_BY_ID } from '../../data/flags.js';
import { QUESTION } from '../../data/question.js';
import { PERIOD_LABELS, REASONS, REASON_INDEX } from '../../data/reference.js';
import { cellCode, cellName, cellWeight, valueDelta } from '../../utils/cells.js';
import { fmtTime, fmtWhen } from '../../utils/dates.js';
import {
  describeRecordChanges,
  fmtFlagValue,
  fmtRatioChange,
  fmtRecordField,
  fmtTyped,
} from '../../utils/display.js';
import { MINUS, NBSP, fill, fmtInt, fmtPct, fmtPp, fmtSigned, isNum } from '../../utils/format.js';
import { RECORD_FIELDS, allocate, derivedValues, recordFieldOf } from '../../utils/recordMath.js';

export const findViewModelMethods = {
  vmFindRec(state, t, n, flag) {
    var i = state.resolved[flag.id];
    var cell = flag.cells[0];
    var cell2 = CELLS[cell];
    var s = false;
    var c = flag.hist.map(function (item, index) {
      return {
        m: PERIOD_LABELS[item[0]][n],
        cls: index === flag.hist.length - 1 ? 'm0' : '',
        cells: item[1].map(function (item) {
          if (item[1] === 'code') {
            s = true;
          }
          return {
            t: fmtTyped(item, n),
            cls: (item[2] ? 'out' : '') + (item[1] === 'code' || item[1] === 'pf' ? ' txt' : ''),
          };
        }),
      };
    });
    var l;
    var u;
    if (i) {
      l = this.cellAug(cell, state);
      u = l - cellWeight(flag, cell) * valueDelta(flag, i.val);
    } else {
      u = this.cellAug(cell, state);
      l = this.cellAug(cell, state, {
        f: flag,
        val: flag.opts[flag.recIdx].val,
      });
    }
    var d = t['v_' + flag.v] + (flag.v === 'EMP' ? ' (' + t.sa + ')' : '');
    var draft = state.drafts[flag.id];
    return {
      pri: t['pri_' + flag.pri],
      priCls: 'p' + flag.pri,
      type: t['ft_' + flag.type],
      id: flag.id,
      via: !!state.act.via,
      viaTxt: t.viaQ,
      isRes: !!i,
      resTxt: i
        ? i.via
          ? fill(t.resVia, i.via, i.aud)
          : fill(t.resolvedAt, fmtTime(i.t, n), i.aud)
        : '',
      upd: draft && draft.prev ? fill(t.updating, draft.prev.res.aud) : '',
      name: flag.name,
      ent: flag.ent,
      cellTxt: flag.naics + '·' + flag.prov + ' · ' + cellName(cell, n),
      varTxt: t['v_' + flag.v],
      raised: fill(t.raisedBy, t['chk_' + flag.check]),
      cols: flag.cols.map(function (col) {
        return col[n];
      }),
      rows: c,
      legend: t.legendOut + (s ? ' · ' + t.legendSrc : ''),
      rule: flag.rule[n],
      found: flag.found[n],
      effLabel: i ? t.k_effect : t.ifFixed,
      effect: fill(
        t.effectTxt,
        cellCode(cell, n),
        d,
        fmtPct(u / cell2.jul - 1, 1, n),
        fmtPct(l / cell2.jul - 1, 1, n),
      ),
      record: this.vmRecord(state, t, n, flag, 'find', null),
      chg: this.vmChanges(state, t, n, flag),
      also: this.vmAlso(state, t, n, flag),
    };
  },
  audRow(draft, t, lang, now) {
    var i = draft.flag
      ? FLAG_BY_ID[draft.flag]
      : draft.ent && FLAG_BY_ENT[draft.ent]
        ? FLAG_BY_ID[FLAG_BY_ENT[draft.ent]]
        : null;
    var a = draft.field ? t['fld_' + draft.field] : '';
    function o(e) {
      return i ? fmtFlagValue(i, e, lang) : fmtInt(e, lang);
    }
    var s = '—';
    var c = draft.why ? draft.why[lang] : '';
    var l = draft.note ? (typeof draft.note == 'string' ? draft.note : draft.note[lang]) : '';
    var lgDataset = t.lgDataset;
    if (
      (draft.ent &&
        (lgDataset =
          draft.ent +
          (draft.flag || FLAG_BY_ENT[draft.ent]
            ? ' · ' + (draft.flag || FLAG_BY_ENT[draft.ent])
            : '')),
      draft.q && (lgDataset = 'Q-07 · 2361·ON'),
      draft.kind === 'RESOLVE' || draft.kind === 'UPDATE' || draft.kind === 'CLEAR')
    ) {
      s = a + ' ' + o(draft.from) + ' → ' + o(draft.to);
      c = draft.reason + ' · ' + REASONS[REASON_INDEX[draft.reason]][lang];
      var d = [];
      if (draft.changes && draft.changes.length) {
        d.push(fill(t.aud_also, describeRecordChanges(draft.changes, lang)));
      }
      if (draft.forced) {
        d.push(t.aud_forced);
      }
      if (draft.kind === 'UPDATE' && draft.prevAud) {
        d.push(fill(t.lgUpdates, draft.prevAud));
      }
      if (draft.kind === 'CLEAR') {
        d.push(fill(t.lgCleared, draft.via, draft.viaAud));
      }
      l = [draft.kind === 'CLEAR' ? '' : draft.note || ''].concat(d).filter(Boolean).join(' ');
    } else {
      if (draft.kind === 'ANSWER') {
        lgDataset = 'Q-07 · 2361·ON';
        s = fill(t.lgAnswer, draft.flag);
        c = t.lgAnswerWhy;
      } else {
        if (draft.kind === 'REVIEW') {
          s = t.reviewedNoChange;
          c = t.lgReviewWhy;
        } else {
          if (isNum(draft.confirm)) {
            s = fill(t.chgConf, a, o(draft.confirm));
          } else {
            if (isNum(draft.from) && isNum(draft.to)) {
              s = a + ' ' + o(draft.from) + ' → ' + o(draft.to);
            } else {
              if (isNum(draft.to)) {
                s = fill(t.chgSet, a, o(draft.to));
              }
            }
          }
        }
      }
    }
    var profile = this.state.profiles.find((item) => item.id === (draft.actorId || 'analyst-01'));
    var mine = draft.who === 'me' && (!draft.actorId || draft.actorId === this.state.profileId);
    return {
      id: draft.id,
      when: fmtWhen(draft.t, now, lang),
      who: draft.who === 'me' && profile
        ? profile.name[lang] + (mine ? t.profileYou : '') : t['who_' + draft.who],
      rec: lgDataset,
      chg: s,
      why: c,
      note: l,
      mine,
      cls: mine ? 'mine' : '',
    };
  },
  vmChanges(state, t, n, flag) {
    var self = this;
    var a = state.resolved[flag.id];
    var now = this.now();
    var draft = this.draft(flag, state);
    var picked = draft.opt !== null && draft.opt !== undefined;
    // "After" is empty until a fix is picked (or committed), so it never repeats "Before".
    var s = a ? a.val : picked ? this.optVal(flag, draft) : NaN;
    var rep = flag.rep;
    var l = state.audit
      .filter(function (item) {
        return item.ent === flag.ent;
      })
      .sort(function (a2, b) {
        return a2.t - b.t || (a2.id < b.id ? -1 : 1);
      })
      .map(function (item) {
        return self.audRow(item, t, n, now);
      });
    var u = isNum(s) ? s - flag.cur : NaN;
    var d = '';
    if (isNum(u) && Math.abs(u) >= 0.005) {
      d =
        flag.v === 'AWE'
          ? (u < 0 ? MINUS : '+') + fmtFlagValue(flag, Math.abs(u), n)
          : fmtSigned(u, n);
    }
    return {
      title: t.chgTitle,
      sub: t.chgSub,
      repL: t.chgBefore,
      rep: fmtFlagValue(flag, flag.cur, n),
      // Keep what the respondent reported when it is not the value in the estimate.
      repSub: !isNum(rep)
        ? t.chgNoRep
        : Math.abs(rep - flag.cur) >= 0.005
          ? fill(t.chgRepV, fmtFlagValue(flag, rep, n))
          : '',
      estL: t.chgAfter,
      est: isNum(s) ? fmtFlagValue(flag, s, n) : '',
      estNone: !isNum(s),
      estHint: t.chgPick,
      diffL: t.chgDiff,
      diff: d ? fill(t.chgDiffV, d) : '',
      field: t['fld_' + recordFieldOf(flag)],
      rows: l,
      none: !l.length,
      noneTxt: t.chgNone,
    };
  },
  vmAlso(state, t, n, flag2) {
    var self = this;
    var a = FLAGS.filter(function (flag) {
      return flag.ent === flag2.ent && flag.id !== flag2.id;
    });
    return a.length
      ? {
          title: t.alsoFlagged,
          same: flag2.linked ? t.alsoSame : '',
          items: a.map(function (item) {
            var flagStatus = self.flagStatus(item, state);
            return {
              id: item.id,
              type: t['ft_' + item.type],
              status: t['stat_' + flagStatus],
              stCls: flagStatus,
              label: fill(t.alsoOpen, item.id),
              go: self.click(function () {
                self.openItem({
                  kind: 'flag',
                  id: item.id,
                });
              }),
            };
          }),
        }
      : null;
  },
  vmRecord(state, t, lang, flag, i, a) {
    var self = this;
    var s = recordFieldOf(flag);
    var c = i === 'edit';
    var l = c ? this.draft(flag) : null;
    var u = state.resolved[flag.id];
    var recLy = flag.recLy;
    var recJul = flag.recJul;
    var p = c ? flag.rec : this.recNow(flag, state);
    var m = c ? this.recOf(flag, l) : null;
    var pd7 = flag.pd7;
    var g = derivedValues(recLy, pd7 && pd7.ly);
    var _ = derivedValues(recJul, pd7 && pd7.jul);
    var v = derivedValues(p, pd7 && pd7.aug);
    var b = c ? derivedValues(m, pd7 && pd7.aug) : null;
    var x = c ? this.recBal(flag, l) : null;
    var rules = this.recRules(flag, c ? m : p, x, lang);
    var ee = {};
    rules.forEach(function (item) {
      if (item.st === 'fail' || item.st === 'forced') {
        item.keys.forEach(function (key) {
          ee[key] = item.st;
        });
      }
    });
    var E = {};
    if (c) {
      this.recRules(flag, p, null, lang).forEach(function (item) {
        if (item.st === 'fail') {
          item.keys.forEach(function (key) {
            E[key] = 1;
          });
        }
      });
    }
    function D(e, t, n, r) {
      return r === 'awe' || r === 'hpe' || r === 'ratio' || r === 'pawe'
        ? t[r]
        : r === 'pemp'
          ? n
            ? n.emp
            : NaN
          : r === 'ppay'
            ? n
              ? n.pay
              : NaN
            : e[r];
    }
    function O(e, i) {
      var a = D(recLy, g, pd7 && pd7.ly, e);
      var u = D(recJul, _, pd7 && pd7.jul, e);
      var y = D(p, v, pd7 && pd7.aug, e);
      var x = {
        k: e,
        label: t['rv_' + e],
        sub: t['rvf_' + e] || '',
        tag: e === s ? t.recFlagged : '',
        cls: i + (e === s ? ' flagged' : ''),
        cells: [
          {
            t: fmtRecordField(e, a, lang),
            cls: 'mute',
          },
          {
            t: fmtRecordField(e, u, lang),
            cls: 'mute',
          },
        ],
        input: null,
      };
      if (!c) {
        x.cells.push(
          {
            t: fmtRecordField(e, y, lang),
            cls: ee[e] ? 'out' : '',
          },
          {
            t: fmtRatioChange(u, y, lang),
            cls: 'mute',
          },
          {
            t: fmtRatioChange(a, y, lang),
            cls: 'mute',
          },
        );
        return x;
      }
      var S = D(m, b, pd7 && pd7.aug, e);
      var w = fmtRecordField(e, y, lang);
      var T = fmtRecordField(e, S, lang);
      x.cells.push({
        t: w,
        cls: E[e] ? 'out' : '',
      });
      var O =
        (ee[e] === 'fail' ? 'out' : ee[e] === 'forced' ? 'frc' : '') + (T === w ? '' : ' chg');
      if (i === 'in') {
        x.input = {
          id: 'umdat-rec-' + e,
          cls: O,
          value: l.recTxt && l.recTxt[e] !== undefined ? l.recTxt[e] : isNum(S) ? T : '',
          first: e === 'h',
          aria: t['rv_' + e] + ' · ' + t.afterH,
          err: l.recErr === e,
          onChange: function (event) {
            self.recInput(flag, e, event.target.value);
          },
          onBlur: function () {
            self.recBlur(flag, e);
          },
        };
      } else {
        x.cells.push({
          t: T,
          cls: O,
        });
      }
      return x;
    }
    var te = [
      {
        id: 'in',
        label: t.recIn,
        rows: RECORD_FIELDS.map(function (recordField) {
          return O(recordField, 'in');
        }),
      },
      {
        id: 'calc',
        label: t.recCalc,
        rows: ['awe', 'hpe', 'ratio'].map(function (item) {
          return O(item, 'calc');
        }),
      },
      {
        id: 'ref',
        label: t.recRef + (pd7 ? '' : ' · ' + t.pd7None),
        rows: ['pemp', 'ppay', 'pawe'].map(function (item) {
          return O(item, 'ref');
        }),
      },
    ];
    var k = null;
    if (c && !x.ok && isNum(x.sum) && isNum(x.r.emp)) {
      var ne = x.r;
      var A = [];
      if (x.totalEd) {
        var re = allocate([ne.h, ne.s, ne.o], ne.emp);
        A.push({
          id: 'prorate',
          label: t.fx_prorate,
          desc: fill(
            t.fx_prorateD,
            fmtInt(ne.emp, lang),
            fmtInt(re[0], lang),
            fmtInt(re[1], lang),
            fmtInt(re[2], lang),
          ),
          rec: !x.partsEd,
          go: a(function () {
            self.recProrate(flag);
          }),
        });
      }
      if (x.partsEd) {
        A.push({
          id: 'total',
          label: t.fx_total,
          desc: fill(t.fx_totalD, fmtInt(x.sum, lang)),
          rec: !x.totalEd,
          go: a(function () {
            self.recTotal(flag);
          }),
        });
      }
      if (!x.forced) {
        A.push({
          id: 'force',
          label: x.totalEd ? t.fx_force : t.fx_forceP,
          desc: x.totalEd ? fill(t.fx_forceD, fmtInt(ne.emp, lang)) : t.fx_forcePD,
          go: a(function () {
            self.recForce(flag);
          }),
        });
      }
      var ie = l.good || (s === 'emp' && this.optK(flag, l) === 'manual' ? flag.rec : x.base);
      A.push({
        id: 'revert',
        label: t.fx_revert,
        desc: fill(
          t.fx_revertD,
          fmtInt(ie.emp, lang),
          fmtInt(ie.h, lang),
          fmtInt(ie.s, lang),
          fmtInt(ie.o, lang),
        ),
        go: a(function () {
          self.recRevert(flag);
        }),
      });
      A.push({
        id: 'fix',
        label: t.fx_fix,
        desc: t.fx_fixD,
        go: a(function () {
          self.set({}, 'rec0');
        }),
      });
      k = {
        forced: x.forced,
        title: x.forced ? t.fx_forcedT : t.fx_title,
        acts: A,
        body: x.forced
          ? fill(t.fx_forcedB, fmtInt(x.sum, lang), fmtInt(ne.emp, lang))
          : fill(
              t.fx_body,
              fmtInt(ne.h, lang),
              fmtInt(ne.s, lang),
              fmtInt(ne.o, lang),
              fmtInt(x.sum, lang),
              fmtInt(ne.emp, lang),
            ),
      };
    }
    var ae = '';
    if (c) {
      var oe = l.opt === null || l.opt === undefined ? null : flag.opts[l.opt];
      if (oe && oe.fixNote) {
        ae = oe.fixNote[lang];
      } else {
        if (oe && s === 'emp' && oe.k !== 'manual' && Math.abs(oe.val - flag.cur) >= 1e-9) {
          ae = t.recNoteScale;
        }
      }
    }
    var se = rules.filter(function (item) {
      return item.st === 'pass';
    }).length;
    var ce = rules.filter(function (item) {
      return item.st !== 'na';
    }).length;
    return {
      mode: i,
      title: t.recTitle,
      sub: u && !c ? fill(t.recSubRes, u.aud) : fill(t.recSub, t['recSrc_' + flag.recSrc]),
      hint: c ? t.recHint : '',
      h0: t.recVar,
      cols: c ? [t.lyH, t.julH, t.nowH, t.afterH] : [t.lyH, t.julH2, t.augH2, t.mmH, t.yyH],
      sections: te,
      note: ae,
      fail: k,
      recErr:
        c && l.recErr
          ? t['rv_' + l.recErr] + (lang === 'fr' ? NBSP + ': ' : ': ') + t.errNumbersOnly
          : '',
      rulesTitle: t.rulesTitle,
      rulesSum: se === ce ? fill(t.rulesAll, String(ce)) : fill(t.rulesOf, String(se), String(ce)),
      rules: rules.map(function (item) {
        return {
          id: item.id,
          label: item.label,
          val: item.val,
          st: item.st,
          stTxt: t['rst_' + item.st],
        };
      }),
    };
  },
  vmFindCell(state, t, lang, r) {
    var self = this;
    var cell = QUESTION.cell;
    var cell2 = CELLS[cell];
    var aug = this.cellAug(cell, state);
    var c = aug - cell2.jul;
    var flag = FLAG_BY_ID['FL-01'];
    var u = state.resolved['FL-01'];
    var d = ((u ? u.val : flag.cur) - flag.jul) / flag.sf;
    var f = CELL_UNITS.map(function (cellUnit) {
      return cellUnit.flag ? d : cellUnit.d;
    });
    var p = Math.max.apply(null, f.map(Math.abs)) || 1;
    var m = CELL_UNITS.map(function (cellUnit, index) {
      var c = f[index];
      var l = cellUnit.flag ? FLAG_BY_ID[cellUnit.flag] : null;
      var u = '';
      var d = '';
      if (l) {
        u = l.id + ' · ' + (state.resolved[l.id] ? t.stat_done : t['pri_' + l.pri]);
        d = state.resolved[l.id] ? 'done' : 'p' + l.pri;
      } else {
        if (cellUnit.related) {
          u = t.relatedUnit;
          d = 'rel';
        }
      }
      return {
        cls: (index === state.cIdx ? 'sel' : '') + (cellUnit.ent ? '' : ' others'),
        go: r(function () {
          self.openContrib(index);
        }),
        name: cellUnit.ent ? cellUnit.name : fill(t.otherUnits, fmtInt(cellUnit.others, lang)),
        ent: cellUnit.ent || '',
        d: fmtSigned(c, lang),
        pp: fmtPp(c / cell2.jul, lang),
        barSt: 'width: ' + Math.max(1, (Math.abs(c) / p) * 100).toFixed(1) + '%',
        flag: u,
        flCls: d,
        hasFlag: !!u,
      };
    });
    return {
      title: cellCode(cell, lang) + ' · ' + cellName(cell, lang),
      sub: t.v_EMP + ' · ' + t.sa + ' · ' + t.cellFromQ,
      jul: fmtInt(cell2.jul, lang),
      aug: fmtInt(aug, lang),
      ch: fmtPct(c / cell2.jul, 1, lang),
      chAbs: fmtSigned(c, lang),
      chCls: Math.abs(c / cell2.jul) >= 0.02 ? 'warn' : 'calm',
      changed: !!u,
      orig: fill(
        t.qTouchesSub,
        fmtPct(cell2.aug / cell2.jul - 1, 1, lang),
        fmtPct(c / cell2.jul, 1, lang),
      ),
      rows: m,
      note: t.cellNote,
      q: {
        from: fill(t.fromWho, 'Diane Tremblay'),
        time: fmtTime(QUESTION.t, lang),
        due: fill(t.dueAt, fmtTime(QUESTION.due, lang)),
        text: QUESTION.text[lang],
      },
    };
  },
  vmAudit(state, t, n, now) {
    var self = this;
    var flag = this.actFlag(state);
    var o = flag ? state.audScope || 'rec' : 'all';
    var s = state.audit.slice().sort(function (a2, b) {
      return b.t - a2.t || (a2.id < b.id ? 1 : -1);
    });
    var c = (
      o === 'rec'
        ? s.filter(function (item) {
            return item.ent === flag.ent || (item.kind === 'ANSWER' && item.flag === flag.id);
          })
        : s
    ).map(function (item) {
      return self.audRow(item, t, n, now);
    });
    return {
      sub: fill(t.auditSub, String(c.length)),
      rows: c,
      empty: !c.length,
      emptyTxt: t.lgEmpty,
      hasScope: !!flag,
      scope: o,
      allL: t.lgAll,
      recL: flag ? fill(t.lgThis, flag.id) : '',
      toAll: function () {
        self.set({
          audScope: 'all',
        });
      },
      toRec: function () {
        self.set({
          audScope: 'rec',
        });
      },
      h: {
        when: t.lgWhen,
        who: t.lgWho,
        rec: t.lgRec,
        chg: t.lgChg,
        why: t.lgWhy,
      },
    };
  },
};
