/**
 * View model for the Queue step and batch work.
 */
import { CLEAN_RECORDS, FLAGS, FLAG_BY_ID, MERGED_FLAGS } from '../../data/flags.js';
import { QUESTION } from '../../data/question.js';
import { INDUSTRIES, REASONS, REASON_INDEX } from '../../data/reference.js';
import { CUT_IN, RELEASE, fmtDayTime, fmtTime } from '../../utils/dates.js';
import { fmtFlagValue } from '../../utils/display.js';
import { fill } from '../../utils/format.js';

export const queueViewModelMethods = {
  vmQueue(state, t, lang, now, i) {
    var self = this;
    var o = state.noFlags ? [] : this.queueItems(state);
    var s = Math.min(state.qIdx, o.length - 1);
    var c = state.noFlags
      ? 0
      : FLAGS.filter(function (flag) {
          return !state.resolved[flag.id] && self.inScope(flag, state);
        }).length;
    var qf = state.queueFilter;
    var narrowed = qf.sectors.length > 0 || qf.provs.length > 0;
    // No flag at all is in the chosen industries and provinces (not just hidden by the filter).
    var areaEmpty =
      narrowed &&
      !state.noFlags &&
      !FLAGS.some(function (flag) {
        return self.inScope(flag, state);
      });
    var showAll = i(function () {
      self.setQueueFilter({
        sectors: [],
        provs: [],
      });
    });
    var l = [];
    o.forEach(function (item, index) {
      if (item.kind === 'flag') {
        var c = item.f;
        var flagStatus = self.flagStatus(c, state);
        var d = state.resolved[c.id];
        var f = state.selectedIds.indexOf(c.id) >= 0;
        var p = item.kids || [];
        var m = !!state.expanded[c.ent];
        l.push({
          cls:
            (f ? 'selected ' : '') +
            (index === s ? 'focused ' : '') +
            (flagStatus === 'done' ? ' isdone' : '') +
            (item.child ? ' child' : ''),
          go: i(function (event) {
            if (event && event.detail >= 2) {
              self.openRow(c.id);
            } else {
              self.toggleSelected(c.id);
            }
          }),
          sel: f ? 'true' : 'false',
          focused: index === s,
          pri: t['pri_' + c.pri],
          priCls: 'p' + c.pri,
          priTip: fill(t.priLinkTip, t['pri_' + c.pri]),
          priGo: i(function () {
            self.showPriorityGuide(c.pri);
          }),
          type: t['ft_' + c.type],
          id: c.id,
          name: c.name,
          ent: c.ent,
          cell: c.naics + '·' + c.prov,
          cellName: INDUSTRIES[c.naics][lang],
          v: t['vs_' + c.v],
          value: fmtFlagValue(c, d ? d.val : c.cur, lang),
          status: t['stat_' + flagStatus],
          stCls: flagStatus,
          chg: d
            ? d.via
              ? fill(t.withLead, d.via)
              : (function () {
                  var e = fmtFlagValue(c, c.cur, lang);
                  var t = fmtFlagValue(c, d.val, lang);
                  return (e + ' → ' + t).length <= 15 ? e + ' → ' + t : '→ ' + t;
                })()
            : '',
          child: !!item.child,
          sameCo: t.sameCo,
          kids: p.length,
          kidsLabel: m ? t.kidsHide : p.length === 1 ? t.kids1 : fill(t.kidsN, String(p.length)),
          kidsIds: p.join(', '),
          expanded: m,
          toggleKids: i(function () {
            self.toggleExpand(c.ent);
          }),
          hideLabel: flagStatus === 'done' ? t.hideResolved : '',
          hide:
            flagStatus === 'done'
              ? i(function () {
                  self.hideResolvedFlag(c.id);
                })
              : null,
        });
      }
    });
    var u = (state.noFlags ? CLEAN_RECORDS : FLAGS.concat(MERGED_FLAGS)).map(
      function (item, index) {
        var flagStatus = self.flagStatus(item, state);
        var c = state.resolved[item.id];
        var l = state.selectedIds.indexOf(item.id) >= 0;
        return {
          cls:
            (l ? 'selected ' : '') +
            (index === state.qIdx ? 'focused ' : '') +
            (flagStatus === 'done' ? ' isdone' : ''),
          go: i(function (event) {
            if (event && event.detail >= 2) {
              self.openRow(item.id);
            } else {
              self.toggleSelected(item.id);
            }
          }),
          sel: l ? 'true' : 'false',
          id: item.id,
          name: item.name,
          ent: item.ent,
          cell: item.naics + '·' + item.prov,
          cellName: INDUSTRIES[item.naics][lang],
          v: t['vs_' + item.v],
          value: fmtFlagValue(item, c ? c.val : item.cur, lang),
          status: t['stat_' + flagStatus],
          stCls: flagStatus,
        };
      },
    );
    var d = o[s] && o[s].kind === 'q';
    var answered = state.answered;
    var p = state.audit.filter(function (item) {
      return item.who === 'me' && (item.kind === 'RESOLVE' || item.kind === 'UPDATE');
    }).length;
    return {
      title: fill(t.flagsTitle, String(c)),
      sub: t.flagsSub,
      rows: l,
      area: {
        narrowed: narrowed,
        label: t.areaLabel,
        sectors: {
          label: t.areaSectors,
          allLabel: t.areaAllSectors,
          manyLabel: t.areaMany,
          value: qf.sectors,
          options: this.areaOptions('sectors', lang),
          onChange: function (sectors) {
            self.setQueueFilter(Object.assign({}, qf, { sectors: sectors }));
          },
        },
        provs: {
          label: t.areaProvs,
          allLabel: t.areaAllProvs,
          manyLabel: t.areaMany,
          value: qf.provs,
          options: this.areaOptions('provs', lang),
          onChange: function (provs) {
            self.setQueueFilter(Object.assign({}, qf, { provs: provs }));
          },
        },
        clear: t.areaClear,
        showAll: showAll,
      },
      mergedRows: u,
      empty: !l.length,
      emptyText: state.noFlags ? t.noFlagsEmpty : areaEmpty ? t.areaEmpty : t.noMatch,
      emptyShowAll: areaEmpty ? t.areaShowAll : '',
      more: t.more,
      view: state.queueView,
      hiddenResolvedCount: Object.keys(state.hiddenResolved).filter(function (id) {
        return state.hiddenResolved[id] && state.resolved[id];
      }).length,
      showHiddenResolved: !!state.showHiddenResolved,
      showHiddenResolvedLabel: state.showHiddenResolved
        ? t.hideHiddenResolved
        : t.showHiddenResolved,
      toggleHiddenResolved: i(function () {
        self.set(
          {
            showHiddenResolved: !self.state.showHiddenResolved,
          },
          'root',
        );
      }),
      hideComments: state.noFlags,
      priFlash: state.priFlash,
      selectedCount: state.selectedIds.length,
      selectionError: state.queueSelectionError,
      selectionRequired: t.selectionRequired,
      selectedLabel: fill(t.selectedN, String(state.selectedIds.length)),
      selNone: t.selNone,
      openLabel: t.cta_open,
      openSel: i(function () {
        if (self.state.selectedIds.length) {
          self.openSelected();
        } else {
          self.setState({
            queueSelectionError: true,
          });
        }
      }),
      clearSelected: i(function () {
        self.set(
          {
            selectedIds: [],
          },
          'root',
        );
      }),
      showFlags: i(function () {
        self.set(
          {
            queueView: 'flags',
          },
          'root',
        );
      }),
      showMerged: i(function () {
        self.set(
          {
            queueView: 'merged',
          },
          'root',
        );
      }),
      qCount: answered ? t.qNone : fill(t.qOpenN, '1'),
      qq: {
        cls: (d ? 'sel' : '') + (answered ? ' answered' : ''),
        go: i(function () {
          self.openItem(
            {
              kind: 'q',
            },
            o.length - 1,
          );
        }),
        from: fill(t.fromWho, 'Diane Tremblay'),
        time: fmtTime(QUESTION.t, lang),
        due: fill(t.dueAt, fmtTime(QUESTION.due, lang)),
        text: QUESTION.text[lang],
        status: answered ? fill(t.q_answered, fmtTime(answered.t, lang), answered.flag) : t.q_open,
        stCls: answered ? 'done' : 'open',
        answered: !!answered,
        answer: answered ? this.answerText(state, lang) : '',
        hint: d && !answered,
      },
      cyc: [
        {
          k: t.refMonth,
          v: t.refMonthV,
        },
        {
          k: t.cutin,
          v: fmtDayTime(CUT_IN, lang),
        },
        {
          k: t.release,
          v: fill(t.releaseV, fmtDayTime(RELEASE, lang)),
        },
        {
          k: t.yourEdits,
          v: String(p),
        },
      ],
    };
  },
  vmBatch(state, t, n, r) {
    var self = this;
    var a = state.batchIds.length
      ? state.batchIds
      : state.act && state.act.kind === 'flag'
        ? [state.act.id]
        : [];
    var o = state.step === 'resolve' && !state.done;
    var s = a
      .map(function (item, index) {
        var flag = FLAG_BY_ID[item];
        if (!flag) {
          return null;
        }
        var draft = self.draft(flag, state);
        var val = self.optVal(flag, draft);
        var reason = self.reasonOf(flag, draft);
        return {
          id: item,
          cls: state.act && state.act.id === item ? 'on' : '',
          current: state.act && state.act.id === item ? 'true' : 'false',
          pri: t['pri_' + flag.pri],
          priCls: 'p' + flag.pri,
          name: flag.name,
          ent: flag.ent,
          cell: flag.naics + '·' + flag.prov,
          v: t['vs_' + flag.v],
          go: r(function () {
            self.set(
              {
                act: {
                  kind: 'flag',
                  id: item,
                  via: null,
                },
                batchIdx: index,
                done: null,
              },
              'root',
            );
          }),
          change: o
            ? self.optK(flag, draft) === ''
              ? t.noFixYet
              : fmtFlagValue(flag, draft.prev ? draft.prev.res.val : flag.cur, n) +
                ' → ' +
                fmtFlagValue(flag, val, n)
            : null,
          reason: o ? (reason ? reason + ' · ' + REASONS[REASON_INDEX[reason]][n] : '') : null,
          edit:
            state.step === 'impact' || o
              ? r(function () {
                  self.set(
                    {
                      act: {
                        kind: 'flag',
                        id: item,
                        via: null,
                      },
                      batchIdx: index,
                      done: null,
                      step: 'edit',
                    },
                    self.optK(flag, draft) === 'manual' ? 'manual' : 'root',
                  );
                })
              : null,
        };
      })
      .filter(Boolean);
    var c =
      state.step === 'impact'
        ? t.impactSelectedLogsSub
        : o
          ? t.resolveSelectedLogsSub
          : t.selectedLogsSub;
    return {
      title: t.selectedLogs,
      sub: c,
      count: fill(t.selectedN, String(s.length)),
      actionLabel: state.step === 'impact' ? t.undoEdit : t.editChange,
      items: s,
    };
  },
};
