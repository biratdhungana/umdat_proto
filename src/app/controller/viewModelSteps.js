/**
 * View model for the Edit, Impact and Resolve steps (and 'reviewed, no change').
 */
import { CELLS } from '../../data/cells.js';
import { CLEAN_RECORDS, FLAGS, FLAG_BY_ID, MERGED_FLAGS } from '../../data/flags.js';
import { QUESTION } from '../../data/question.js';
import { REASONS, REASON_INDEX } from '../../data/reference.js';
import { cellCode, cellName } from '../../utils/cells.js';
import { CUT_IN, fmtDayTime, fmtTime } from '../../utils/dates.js';
import {
  barStyle,
  describeRecordChanges,
  fmtByVariable,
  fmtFlagValue,
} from '../../utils/display.js';
import { NBSP, fill, fmtDec, fmtPct, isNum } from '../../utils/format.js';

export const stepViewModelMethods = {
  vmEdit(state, t, lang, flag, i) {
    var self = this;
    var draft = this.draft(flag);
    var val = this.optVal(flag, draft);
    var c = flag.opts.map(function (opt, index) {
      var l = draft.opt === index;
      var u = opt.k === 'manual';
      return {
        cls: l ? 'on' : '',
        go: i(function () {
          self.pickOpt(index);
        }),
        checked: l ? 'true' : 'false',
        label: opt.label[lang],
        desc: opt.desc[lang],
        val: u
          ? l && isNum(val)
            ? fmtFlagValue(flag, val, lang)
            : '—'
          : fmtFlagValue(flag, opt.val, lang),
        same: !u && Math.abs(opt.val - flag.cur) < 1e-9,
        sameTxt: t.noChangeVal,
        rec: !!opt.rec,
        showInput: l && u,
      };
    });
    var reason = this.reasonOf(flag, draft);
    var u = draft.opt === null || draft.opt === undefined;
    return {
      tgt: flag.target[lang],
      tgtNow: fmtFlagValue(flag, flag.cur, lang),
      tgtRef: flag.ref ? flag.ref[lang] : '',
      sub: fill(t.editSub, flag.id + ' · ' + flag.name, fmtFlagValue(flag, flag.cur, lang)),
      opts: c,
      manual: draft.manual,
      manPh: t.manPh,
      onManual: function (event) {
        var n = event.target.value;
        if (n && !/^\d+(?:[.,]\d*)?$/.test(n)) {
          self.setDraft(flag, {
            manualError: t.errNumbersOnly,
            err: null,
          });
        } else {
          self.setDraft(flag, {
            manual: n,
            manualError: null,
            err: null,
            good: self.recSnap(flag, self.draft(flag)),
          });
        }
      },
      onNote: function (event) {
        self.setDraft(flag, {
          note: event.target.value,
          err: null,
        });
      },
      none: u,
      pickHint: t.pickHint,
      upd: draft.prev
        ? fill(
            t.updatingNote,
            draft.prev.res.aud,
            fmtFlagValue(flag, flag.cur, lang),
            fmtFlagValue(flag, draft.prev.res.val, lang),
          )
        : '',
      manualError: draft.manualError || '',
      note: this.noteOf(flag, draft, lang),
      rc: reason || '—',
      rn: reason ? REASONS[REASON_INDEX[reason]][lang] : t.reasonNone,
      cycleReason: i(function () {
        self.cycleReason(1);
      }),
      reasons: REASONS.map(function (reason) {
        return {
          c: reason.c,
          n: reason[lang],
        };
      }),
      setReason: function (e) {
        self.setDraft(flag, {
          reason: e,
          err: null,
        });
      },
      freeze: fill(t.freezeNote, fmtDayTime(CUT_IN, lang)),
      hasErr: !!draft.err,
      err: draft.err || '',
      record: this.vmRecord(state, t, lang, flag, 'edit', i),
    };
  },
  vmImpact(state, t, n, flag) {
    var self = this;
    var draft = this.draft(flag);
    var val = this.optVal(flag, draft);
    var s = {
      f: flag,
      val,
    };
    var c = flag.cells.map(function (cell, index) {
      var cell2 = CELLS[cell];
      var aug = self.cellAug(cell, state);
      var aug2 = self.cellAug(cell, state, s);
      var u = aug / cell2.jul - 1;
      var d = aug2 / cell2.jul - 1;
      return {
        cls: index === 0 ? 'leaf' : '',
        code: cellCode(cell, n),
        name: cellName(cell, n),
        jul: fmtByVariable(flag.v, cell2.jul, n),
        now: fmtByVariable(flag.v, aug, n),
        after: fmtByVariable(flag.v, aug2, n),
        mmNow: fmtPct(u, 1, n),
        mmAfter: fmtPct(d, 1, n),
        m0: u,
        m1: d,
        mmCls: Math.abs(d - u) >= 5e-4 ? 'chg' : '',
      };
    });
    var l = 0;
    var u = 0;
    c.forEach(function (item) {
      l = Math.max(l, Math.abs(item.m0), Math.abs(item.m1));
      u = Math.min(u, item.m0, item.m1);
    });
    var d = u >= 0;
    c.forEach(function (item) {
      item.stNow = barStyle(item.m0, l, d);
      item.stAft = barStyle(item.m1, l, d);
      item.axisSt = d ? 'left: 0%' : 'left: 50%';
    });
    var cell = flag.cells[0];
    var cell2 = CELLS[cell];
    var aug = this.cellAug(cell, state);
    var aug2 = this.cellAug(cell, state, s);
    var g = t['v_' + flag.v] + (flag.v === 'EMP' ? ' (' + t.sa + ')' : '');
    var _ = cell === QUESTION.cell && !state.answered;
    return {
      sub: fill(
        flag.v === 'EMP' ? t.impSub : t.impSubRaw,
        flag.id + ' · ' + fmtFlagValue(flag, flag.cur, n) + ' → ' + fmtFlagValue(flag, val, n),
      ),
      julH: t.julH,
      nowH: t.nowH,
      afterH: t.afterH,
      rows: c,
      lag: flag.v === 'EMP' ? fill(t.lagEMP, fmtDec(flag.sf, 3, n)) : t.lagW,
      leafCode: cellCode(cell, n),
      leafName: cellName(cell, n),
      leafVar: g,
      mm0: fmtPct(aug / cell2.jul - 1, 1, n),
      mm1: fmtPct(aug2 / cell2.jul - 1, 1, n),
      lv0: fmtByVariable(flag.v, aug, n),
      lv1: fmtByVariable(flag.v, aug2, n),
      hasQ: _,
      qSub: fill(
        t.qTouchesSub,
        fmtPct(aug / cell2.jul - 1, 1, n),
        fmtPct(aug2 / cell2.jul - 1, 1, n),
      ),
    };
  },
  vmResolve(state, t, lang, flag, now, a) {
    var o = state.resolved[flag.id];
    if (o && state.done === flag.id) {
      var s = state.answered && state.answered.flag === flag.id;
      var c =
        state.committedBatch && state.committedBatch.length ? state.committedBatch : [flag.id];
      s = state.answered && c.indexOf(state.answered.flag) >= 0;
      var l = (state.linkedDone || []).map(function (item) {
        var r = state.resolved[item];
        return {
          id: item,
          status: r ? fill(t.resVia, r.via, r.aud) : t.stat_done,
        };
      });
      return {
        done: true,
        notDone: false,
        doneTitle:
          c.length > 1
            ? fill(t.batchDoneTitle, String(c.length))
            : fill(o.prevAud ? t.doneUpd : t.doneTitle, flag.id),
        doneSub:
          c.length > 1
            ? t.batchDoneSub
            : fill(t.doneSub, o.aud, fmtTime(o.t, lang), fmtDayTime(CUT_IN, lang)),
        doneItems:
          c.length > 1 || l.length
            ? c
                .map(function (item) {
                  return {
                    id: item,
                    status: t.stat_done,
                  };
                })
                .concat(l)
            : null,
        doneAns: s,
        answer: s ? this.answerText(state, lang) : '',
        toQueue: a(this.toQueue),
      };
    }
    var draft = this.draft(flag);
    var val = this.optVal(flag, draft);
    var cell = flag.cells[0];
    var cell2 = CELLS[cell];
    var aug = this.cellAug(cell, state);
    var aug2 = this.cellAug(cell, state, {
      f: flag,
      val,
    });
    var reason = this.reasonOf(flag, draft);
    var _ = String(this.noteOf(flag, draft, lang)).trim();
    var canLink = this.canLink(flag, state);
    var linked = this.linkOn(flag, draft, state);
    var x = 'AUD-' + (1000 + state.nAud);
    var C = draft.prev ? draft.prev.res : null;
    var w = draft.opt === null || draft.opt === undefined;
    var T = [
      {
        k: t.k_flag,
        v: flag.id + ' · ' + t['ft_' + flag.type],
      },
      {
        k: t.k_unit,
        v: flag.name + ' · ' + flag.ent + ' · ' + flag.naics + '·' + flag.prov,
      },
      {
        k: t.k_change,
        v: w
          ? t.noFixYet
          : fmtFlagValue(flag, C ? C.val : flag.cur, lang) +
            ' → ' +
            fmtFlagValue(flag, val, lang) +
            '  (' +
            flag.opts[draft.opt].label[lang] +
            ')',
        cls: 'em',
      },
      {
        k: t.k_reason,
        v: reason ? reason + ' · ' + REASONS[REASON_INDEX[reason]][lang] : t.noFixYet,
      },
      {
        k: t.k_note,
        v: _ || t.noNote,
        cls: _ ? '' : 'mute',
      },
      {
        k: t.k_effect,
        v:
          cellCode(cell, lang) +
          ' · ' +
          t['vs_' + flag.v] +
          (lang === 'fr' ? NBSP + ': ' : ': ') +
          fmtPct(aug / cell2.jul - 1, 1, lang) +
          ' → ' +
          fmtPct(aug2 / cell2.jul - 1, 1, lang),
      },
      {
        k: t.k_applied,
        v: fill(t.appliedV, fmtDayTime(CUT_IN, lang)),
      },
      {
        k: t.k_audit,
        v: fill(t.auditV, x, t.who_me),
      },
    ];
    var rec = this.recOf(flag, draft);
    var changes = this.recChanges(flag, rec);
    T.splice(
      3,
      0,
      {
        k: t.k_other,
        v: changes.length ? describeRecordChanges(changes, lang) : t.noNote,
        cls: changes.length ? '' : 'mute',
      },
      {
        k: t.k_rules,
        v: this.recRulesTxt(flag, rec, this.recBal(flag, draft), lang),
      },
    );
    if (C) {
      T.splice(3, 0, {
        k: t.k_updates,
        v: fill(
          t.updatesV,
          C.aud,
          fmtFlagValue(flag, flag.cur, lang),
          fmtFlagValue(flag, C.val, lang),
          fmtTime(C.t, lang),
        ),
      });
    }
    if (flag.linked && !state.resolved[flag.linked] && !w && Math.abs(val - flag.cur) >= 1e-9) {
      T.splice(3, 0, {
        k: t.alsoFlagged,
        v: fill(t.chgVia, flag.linked),
      });
    }
    var D = (state.batchIds.length ? state.batchIds : [flag.id]).filter(function (item) {
      return FLAG_BY_ID[item] && !state.resolved[item];
    }).length;
    return {
      done: false,
      notDone: true,
      sub: t.reviewSub,
      rows: T,
      commit: a(this.commit),
      commitLabel: t.cta_commit,
      commitTitle: t.commitTitle,
      commitBody: D > 1 ? fill(t.commitBodyN, String(D)) : t.commitBody1,
      canLink,
      linkOn: linked ? 'true' : 'false',
      linkCls: (canLink ? '' : 'na') + (linked ? ' on' : ''),
      linkDis: canLink ? undefined : 'true',
      toggleLink: a(this.toggleLink),
      linkHelp: canLink
        ? linked
          ? t.linkHelpOk
          : t.linkHelpOff
        : state.answered
          ? t.linkHelpDone
          : t.linkHelpNo,
      showAnswer: canLink && linked,
      answer:
        canLink && linked
          ? this.answerText(state, lang, {
              val,
              aud: x,
            })
          : '',
    };
  },
  vmNoChange(state, t, n, now) {
    var noChangeCommitted = state.noChangeCommitted;
    var a = (state.noFlags ? CLEAN_RECORDS : FLAGS.concat(MERGED_FLAGS)).length;
    var o = noChangeCommitted ? noChangeCommitted.aud : 'AUD-' + (1000 + state.nAud);
    return {
      done: !!noChangeCommitted,
      title: t.noChangeTitle,
      sub: t.noChangeSub,
      doneTitle: t.noChangeDone,
      doneSub: t.noChangeDoneSub,
      commit: this.click(this.commitNoChange),
      commitLabel: t.cta_commit,
      rows: [
        {
          k: t.noChangeDataset,
          v: state.activeMerge || 'UMDAT',
        },
        {
          k: t.noChangeRecords,
          v: String(a),
        },
        {
          k: t.noChangeOutcome,
          v: t.noChangeOutcomeV,
        },
        {
          k: t.k_audit,
          v: fill(t.auditV, o, t.who_me),
        },
      ],
    };
  },
};
