/**
 * AppController methods that build the view model. renderVals() collects everything the
 * interface needs for the current state; App.jsx only reads from it.
 */
import { FILTERS, JUMP_KEY_LABEL, STEPS } from '../constants.js';
import { FLAGS } from '../../data/flags.js';
import { QUESTION } from '../../data/question.js';
import { STRINGS } from '../../i18n/strings.js';
import { cellCode } from '../../utils/cells.js';
import { fmtDay, fmtTime } from '../../utils/dates.js';
import { fmtFlagValue } from '../../utils/display.js';
import { fill } from '../../utils/format.js';

export const viewModelMethods = {
  renderVals() {
    var state = this.state;
    var lang = state.lang;
    var t = STRINGS[lang];
    var self = this;
    var i = function (e) {
      return self.click(e);
    };
    var now = this.now();
    this._onKey ||= this.onKey.bind(this);
    var flag = this.actFlag(state);
    var s = !!(state.act && state.act.kind === 'q');
    var c = {
      rootRef: this.rootRef,
      onKey: this._onKey,
      t,
      refs: {
        manual: this.R.manual,
        note: this.R.note,
        jump: this.R.jump,
        rec0: this.R.rec0,
      },
      cmdk: JUMP_KEY_LABEL,
    };
    c.ui = {
      cls: (state.dark ? 'dark ' : 'light ') + 'L-' + lang,
    };
    c.hd = {
      clock: fmtDay(now, lang) + ' · ' + fmtTime(now, lang),
      enCls: lang === 'en' ? 'on' : '',
      frCls: lang === 'fr' ? 'on' : '',
      enP: lang === 'en' ? 'true' : 'false',
      frP: lang === 'fr' ? 'true' : 'false',
      en: i(function () {
        self.setLang('en');
      }),
      fr: i(function () {
        self.setLang('fr');
      }),
      liCls: state.dark ? '' : 'on',
      dkCls: state.dark ? 'on' : '',
      liP: state.dark ? 'false' : 'true',
      dkP: state.dark ? 'true' : 'false',
      li: i(function () {
        self.setDark(false);
      }),
      dk: i(function () {
        self.setDark(true);
      }),
    };
    var l = STEPS.indexOf(state.step);
    if (
      ((c.steps = STEPS.map(function (step, index) {
        var ok = self.stepOK(step, state);
        var s = index === l;
        var c =
          index < l &&
          (state.noChangeReview ||
            (index === 0 && state.datasetReady) ||
            (index > 0 && !!state.act));
        return {
          id: step,
          cls: (s ? 'on' : c ? 'done' : '') + (ok ? '' : ' dis'),
          go: i(function () {
            self.goStep(step);
          }),
          cur: s ? 'step' : undefined,
          dis: ok ? undefined : 'true',
          n: String(index + 1),
          label: t['st_' + step],
          arrow: index < 5,
        };
      })),
      (c.nav = {
        ctx: this.ctxLine(state, t, lang, flag, s),
      }),
      (c.is = {
        select: state.step === 'select',
        queue: state.step === 'queue',
        findRec: state.step === 'find' && !!flag,
        findCell: state.step === 'find' && s,
        edit: state.step === 'edit' && !!flag,
        impact: state.step === 'impact' && !!flag,
        resolve: state.step === 'resolve' && !!flag,
        resolveNoChange: state.step === 'resolve' && state.noChangeReview,
      }),
      (c.tb = this.vmToolbar(state, t, lang, flag, s, i)),
      c.is.queue && (c.q = this.vmQueue(state, t, lang, now, i)),
      (c.is.findRec || c.is.edit || c.is.impact || c.is.resolve) &&
        flag &&
        (c.batch = this.vmBatch(state, t, lang, i)),
      c.is.findRec && (c.fr = this.vmFindRec(state, t, lang, flag)),
      c.is.findCell && (c.fc = this.vmFindCell(state, t, lang, i)),
      c.is.edit && (c.ed = this.vmEdit(state, t, lang, flag, i)),
      c.is.impact && (c.im = this.vmImpact(state, t, lang, flag)),
      c.is.resolve && (c.rs = this.vmResolve(state, t, lang, flag, now, i)),
      c.is.resolveNoChange && (c.nc = this.vmNoChange(state, t, lang, now)),
      (c.ov = {
        drawer: state.drawer,
        jump: state.jump,
        help: state.help,
        confirm: state.confirm,
        filterMenu: state.menu === 'filter',
        linkMenu: state.menu === 'link',
        closeAll: i(function () {
          self.set(
            {
              drawer: false,
              jump: false,
              help: false,
              confirm: false,
              menu: null,
            },
            'root',
          );
        }),
        noConfirm: i(function () {
          self.set(
            {
              confirm: false,
            },
            'root',
          );
        }),
        yesConfirm: i(this.startOver),
      }),
      state.menu === 'filter' &&
        (c.fm = FILTERS.map(function (filter, index) {
          var scoped = FLAGS.filter(function (flag) {
            return self.inScope(flag, state);
          });
          var o =
            filter === 'all'
              ? scoped.length
              : filter === 'open'
                ? scoped.filter(function (flag) {
                    return !state.resolved[flag.id];
                  }).length
                : scoped.filter(function (flag) {
                    return flag.pri === filter;
                  }).length;
          return {
            cls: (index === state.menuIdx ? 'sel' : '') + (state.filter === filter ? ' cur' : ''),
            go: i(function () {
              self.setFilter(filter);
            }),
            label: t['f_' + filter],
            n: String(o),
            checked: state.filter === filter ? 'true' : 'false',
          };
        })),
      state.menu === 'link')
    ) {
      var links = this.linkItems(state);
      c.lm = {
        empty: !links.length,
        items: links.map(function (item, index) {
          var o = state.resolved[item.id];
          return {
            cls: index === state.menuIdx ? 'sel' : '',
            go: i(function () {
              self.doLink(item);
            }),
            title:
              item.id +
              ' · ' +
              item.naics +
              '·' +
              item.prov +
              ' · ' +
              fmtFlagValue(item, item.cur, lang) +
              ' → ' +
              fmtFlagValue(item, o.val, lang),
            sub: o.aud + ' · ' + fmtTime(o.t, lang),
          };
        }),
      };
    }
    if (state.drawer) {
      c.au = this.vmAudit(state, t, lang, now);
    }
    if (state.jump) {
      c.jp = this.vmJump(state, t, lang, i);
    }
    if (state.help) {
      c.help = this.vmHelp(t);
    }
    c.ft = {
      keys: this.footKeys(state, t, flag, s),
    };
    c.toast = {
      show: !!state.toast,
      cls: state.toast ? state.toast.cls : '',
      msg: state.toast ? state.toast.msg : '',
    };
    return c;
  },
  ctxLine(state, t, n, flag, i) {
    return flag
      ? flag.id +
          ' · ' +
          flag.ent +
          ' · ' +
          flag.naics +
          '·' +
          flag.prov +
          (state.act.via ? ' · ' + t.viaQ : '')
      : i
        ? QUESTION.id + ' · ' + cellCode(QUESTION.cell, n) + ' · ' + t.v_EMP
        : '';
  },
  vmToolbar(state, t, n, flag, i, a) {
    var self = this;
    var s = null;
    var c = flag && state.resolved[flag.id];
    if (state.step === 'queue') {
      s = null;
    } else {
      if (state.step === 'find') {
        s = i
          ? t.cta_openUnit
          : flag
            ? c
              ? c.via
                ? fill(t.cta_openLead, c.via)
                : t.cta_update
              : t.cta_edit
            : null;
      } else {
        if (state.step === 'edit') {
          s = t.cta_impact;
        } else {
          if (state.step === 'impact') {
            s = t.cta_resolve;
          } else {
            if (state.step === 'resolve') {
              s = state.done || state.noChangeCommitted ? t.cta_queue : null;
            }
          }
        }
      }
    }
    return {
      backCls: state.step === 'queue' ? 'dis' : '',
      back: a(this.back),
      backTip: t.backTip,
      cancelTip: t.cancelTip,
      showCancel: !state.done && !state.noChangeCommitted,
      cancelCls: !state.act || state.step === 'queue' ? 'dis' : '',
      cancel: a(this.cancel),
      exit: a(this.askStartOver),
      saveExit: a(this.saveExit),
      inDataset: state.step !== 'select',
      audit: a(function () {
        self.set(
          {
            drawer: !self.state.drawer,
            menu: null,
            audScope: null,
          },
          'root',
        );
      }),
      jump: a(this.toggleJump),
      link: a(this.openLinkMenu),
      filter: a(this.openFilterMenu),
      filterLabel: state.filter === 'all' ? t.filter : fill(t.filterChip, t['f_' + state.filter]),
      filterCls: (state.filter === 'all' ? '' : 'act') + (state.menu === 'filter' ? ' open' : ''),
      linkCls: state.menu === 'link' ? 'open' : '',
      filterExp: state.menu === 'filter' ? 'true' : 'false',
      linkExp: state.menu === 'link' ? 'true' : 'false',
      reviewNoChange: a(this.startNoChangeReview),
      reviewNoChangeLabel: t.reviewedNoChange,
      hasCta: !!s,
      // Find, Edit and Impact show the main button at the end of the page, not in the toolbar.
      ctaAtEnd: state.step === 'find' || state.step === 'edit' || state.step === 'impact',
      ctaLabel: s || '',
      cta: a(this.primary),
      isQueue: state.step === 'queue',
      hideComments: state.noFlags,
    };
  },
  vmJump(state, t, lang, r) {
    var self = this;
    var items = this.jumpItems(state);
    var o = Math.min(state.jumpIdx, items.length - 1);
    return {
      q: state.jumpQ,
      onQ: function (event) {
        self.setState({
          jumpQ: event.target.value,
          jumpIdx: 0,
        });
      },
      empty: !items.length,
      items: items.map(function (item, index) {
        var s = {
          cls: index === o ? 'sel' : '',
          go: r(function () {
            self.openJump(item);
          }),
        };
        if (item.kind === 'flag') {
          s.kind = t.jk_flag;
          s.title = item.f.id + ' · ' + t['ft_' + item.f.type];
          s.sub = item.f.name + ' · ' + item.f.ent + ' · ' + item.f.naics + '·' + item.f.prov;
        } else {
          if (item.kind === 'q') {
            s.kind = t.jk_q;
            s.title = QUESTION.id + ' · ' + fill(t.fromWho, 'Diane Tremblay');
            s.sub = QUESTION.text[lang];
          } else {
            s.kind = t.unit;
            s.title = item.c.name;
            s.sub = item.c.ent + ' · 2361·ON';
          }
        }
        return s;
      }),
    };
  },
  vmHelp(e) {
    return [
      {
        h: e.h_nav,
        rows: [
          {
            k: ['1', '–', '6'],
            l: e.h_steps,
          },
          {
            k: ['↑', '↓'],
            l: e.h_move,
          },
          {
            k: ['↵'],
            l: e.h_open,
          },
          {
            k: ['Esc'],
            l: e.h_back,
          },
          {
            k: ['C'],
            l: e.h_cancel,
          },
          {
            k: ['Ctrl', 'Q'],
            l: this.sharedReady ? e.sharedHelpExit : e.h_exit,
          },
        ],
      },
      {
        h: e.h_act,
        rows: [
          {
            k: ['L'],
            l: e.h_link,
          },
          {
            k: ['F'],
            l: e.h_filter,
          },
          {
            k: [JUMP_KEY_LABEL],
            l: e.h_jump,
          },
          {
            k: ['R'],
            l: e.h_reason,
          },
          {
            k: ['N'],
            l: e.h_note,
          },
        ],
      },
      {
        h: e.h_view,
        rows: [
          {
            k: ['A'],
            l: e.h_audit,
          },
          {
            k: ['Shift', 'L'],
            l: e.h_lang,
          },
          {
            k: ['Shift', 'D'],
            l: e.h_theme,
          },
          {
            k: ['?'],
            l: e.h_help,
          },
        ],
      },
    ];
  },
  footKeys(state, t, flag, r) {
    var i = function (e, t) {
      return {
        caps: e,
        label: t,
      };
    };
    var a = [];
    if (state.step === 'select') {
      a.push(i(['1', '–', '6'], t.k_steps));
    } else {
      if (state.step === 'queue') {
        a.push(i(['↑', '↓'], t.k_move), i(['↵'], t.k_open));
        if (!state.noFlags) {
          a.push(i(['L'], t.k_linkS));
        }
        a.push(i(['F'], t.k_filterS), i([JUMP_KEY_LABEL], t.k_jumpS));
      } else {
        if (state.step === 'find') {
          if (r) {
            a.push(i(['↑', '↓'], t.k_move), i(['↵'], t.k_open));
          } else {
            if (flag && !state.resolved[flag.id]) {
              a.push(i(['↵'], t.k_next));
            }
          }
          a.push(i(['Esc'], t.k_back), i(['C'], t.k_cancel));
        } else {
          if (state.step === 'edit') {
            a.push(
              i(['↑', '↓'], t.k_option),
              i(['R'], t.k_reasonS),
              i(['N'], t.k_noteS),
              i(['↵'], t.k_next),
              i(['Esc'], t.k_back),
            );
          } else {
            if (state.step === 'impact') {
              a.push(i(['↵'], t.k_next), i(['Esc'], t.k_back), i(['C'], t.k_cancel));
            } else {
              if (state.step === 'resolve') {
                if (state.done || state.noChangeCommitted) {
                  a.push(i(['↵'], t.k_queue));
                } else {
                  if (!state.noChangeReview) {
                    a.push(i(['L'], t.k_linkS));
                  }
                  a.push(i(['↵'], t.k_commit), i(['Esc'], t.k_back));
                }
              }
            }
          }
        }
      }
    }
    a.push(i(['A'], t.k_auditS), i(['?'], t.k_keys));
    return a;
  },
};
