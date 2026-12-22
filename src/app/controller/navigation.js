/**
 * AppController methods: moving through the workflow (Queue → Find → Edit → Impact → Resolve),
 * the main Continue button, Back, Cancel, reopening committed work and starting over.
 */
import { STEPS } from '../constants.js';
import { CELL_UNITS } from '../../data/cellUnits.js';
import { CELLS } from '../../data/cells.js';
import { FLAG_BY_ID } from '../../data/flags.js';
import { QUESTION } from '../../data/question.js';
import { STRINGS } from '../../i18n/strings.js';
import { CUT_IN, fmtDayTime } from '../../utils/dates.js';
import { fmtPctAbs, withPeriod } from '../../utils/display.js';
import { fill, fmtInt, fmtSigned } from '../../utils/format.js';
import { sharedState } from './sharedWorkspace.js';

export const navigationMethods = {
  stepOK(step, state) {
    if (step === 'select') {
      return true;
    }
    if (step === 'queue') {
      return state.datasetReady;
    }
    if (state.noChangeReview) {
      return step === 'resolve';
    }
    if ((step === 'find' && state.step === 'queue' && !state.selectedIds.length) || !state.act) {
      return false;
    }
    if (step === 'find') {
      return true;
    }
    var flag = this.actFlag(state);
    return flag
      ? !state.resolved[flag.id] || (step === 'resolve' && state.done === flag.id)
      : false;
  },
  answerText(state, lang, n) {
    STRINGS[lang];
    var flag = FLAG_BY_ID['FL-01'];
    var cell = QUESTION.cell;
    var cell2 = CELLS[cell];
    var o;
    var s;
    if (n) {
      o = n.val;
      s = n.aud;
    } else {
      var c = state.resolved[state.answered.flag] || {};
      o = state.answered.val === undefined ? c.val : state.answered.val;
      s = state.answered.fixAud || c.aud;
    }
    var l = state;
    if (n) {
      l = Object.assign({}, state, {
        resolved: Object.assign({}, state.resolved),
      });
      l.resolved[flag.id] = {
        val: o,
      };
    }
    var aug = this.cellAug(cell, l);
    var d = cell2.aug / cell2.jul - 1;
    var f = aug / cell2.jul - 1;
    var p = flag.cur - o;
    var m = fmtDayTime(CUT_IN, lang);
    var h = f >= 0;
    if (Math.abs(p) < 0.5) {
      return lang === 'fr'
        ? 'Diane, nous avons vérifié le principal contributeur à la hausse de ' +
            fmtPctAbs(d, lang) +
            ' et conservé sa valeur déclarée; la hausse est donc maintenue pour l’instant. La vérification est consignée sous ' +
            s +
            '.'
        : 'Diane, we checked the largest contributor to the +' +
            fmtPctAbs(d, lang) +
            ' and kept its reported value, so the increase stands for now. The review is logged as ' +
            s +
            '.';
    }
    var g = Math.abs(o - flag.opts[flag.recIdx].val) < 0.5;
    var _ = fmtSigned(aug - cell2.jul, lang);
    return lang === 'fr'
      ? 'Diane, la majeure partie de la hausse de ' +
          fmtPctAbs(d, lang) +
          ' vient d’une erreur de déclaration, pas de nouvelles embauches. La déclaration d’août d’une entreprise à l’enquête couvrait aussi une entreprise liée' +
          (g
            ? ', de sorte que ' + fmtInt(p, lang) + ' employés ont été comptés deux fois.'
            : '; nous avons retiré ' + fmtInt(p, lang) + ' employés comptés en double.') +
          ' Après la correction, l’emploi en construction résidentielle en Ontario ' +
          (h ? 'augmente' : 'diminue') +
          ' de ' +
          fmtPctAbs(f, lang) +
          ' (' +
          _ +
          ') en août' +
          (g ? ', ce qui concorde avec les données PD7 et la tendance de juillet' : '') +
          '. La correction est consignée sous ' +
          s +
          ' et sera intégrée au cut-in, ' +
          withPeriod(m)
      : 'Diane, most of the +' +
          fmtPctAbs(d, lang) +
          ' is a reporting error, not new hiring. One business’s August survey report also covered a related business' +
          (g
            ? ', so ' + fmtInt(p, lang) + ' employees were counted twice.'
            : '; we removed ' + fmtInt(p, lang) + ' double-counted employees.') +
          ' With the correction, residential building construction employment in Ontario is ' +
          (h ? 'up ' : 'down ') +
          fmtPctAbs(f, lang) +
          ' (' +
          _ +
          ') in August' +
          (g ? ', in line with the PD7 data and July’s trend' : '') +
          '. The fix is logged as ' +
          s +
          ' and goes in at cut-in, ' +
          withPeriod(m);
  },
  goStep(step) {
    var state = this.state;
    var t = this.tr();
    if (step !== state.step) {
      if (step === 'select') {
        this.goHome();
      } else if (step === 'queue') {
        if (!state.datasetReady) {
          this.toast(t.tSelectFiles);
          return;
        }
        this.set(
          {
            step: 'queue',
            menu: null,
            noChangeReview: false,
            noChangeCommitted: null,
          },
          'root',
        );
      } else if (!state.act) {
        this.toast(t.tPick);
      } else if (step === 'find') {
        this.set(
          {
            step: 'find',
          },
          'root',
        );
      } else {
        var flag = this.actFlag(state);
        if (!flag) {
          this.toast(t.tFlagOnly);
        } else if (state.resolved[flag.id]) {
          if (step === 'resolve' && state.done === flag.id) {
            this.set(
              {
                step: 'resolve',
              },
              'root',
            );
            return;
          }
          this.toast(fill(t.tAlready, flag.id));
        } else {
          var draft = this.draft(flag);
          if (step === 'edit') {
            this.set(
              {
                step: 'edit',
              },
              this.optK(flag, draft) === 'manual' ? 'manual' : 'root',
            );
          } else {
            var err = this.validate(flag, draft);
            if (err) {
              var o = Object.assign({}, state.drafts);
              o[flag.id] = Object.assign({}, draft, {
                err,
              });
              this.set(
                {
                  step: 'edit',
                  drafts: o,
                },
                this.optK(flag, draft) === 'manual' ? 'manual' : 'root',
              );
            } else if (state.drafts[flag.id] && state.drafts[flag.id].err) {
              var s = Object.assign({}, state.drafts);
              s[flag.id] = Object.assign({}, draft, {
                err: null,
              });
              this.set(
                {
                  step,
                  drafts: s,
                },
                'root',
              );
            } else {
              this.set(
                {
                  step,
                },
                'root',
              );
            }
          }
        }
      }
    }
  },
  goHome() {
    var state = this.state;
    if (!state.entry) {
      if (state.step === 'select') {
        this.set(
          {
            settings: false,
            menu: null,
            drawer: false,
            jump: false,
            help: false,
          },
          'root',
        );
      } else {
        this.set(
          {
            step: 'select',
            resumeStep: state.step,
            settings: false,
            menu: null,
            drawer: false,
            jump: false,
            help: false,
          },
          'root',
        );
      }
    }
  },
  resumeActivity() {
    var resumeStep = this.state.resumeStep;
    if (resumeStep) {
      this.set(
        {
          step: resumeStep,
          resumeStep: null,
        },
        'root',
      );
    }
  },
  back() {
    var state = this.state;
    if (state.step !== 'queue') {
      if (state.noChangeReview) {
        this.set(
          {
            step: 'queue',
            noChangeReview: false,
            noChangeCommitted: null,
          },
          'root',
        );
      } else {
        if (state.step === 'resolve' && state.done) {
          this.toQueue();
        } else {
          if (
            state.step === 'find' &&
            state.act &&
            state.act.kind === 'flag' &&
            state.act.via === 'Q-07'
          ) {
            this.set(
              {
                act: {
                  kind: 'q',
                  id: QUESTION.id,
                },
              },
              'root',
            );
          } else {
            this.set(
              {
                step: STEPS[STEPS.indexOf(state.step) - 1],
              },
              'root',
            );
          }
        }
      }
    }
  },
  cancel() {
    var state = this.state;
    var t = this.tr();
    if (!state.act || state.step === 'queue') {
      this.toast(t.tNothing);
    } else {
      var n = {
        step: 'queue',
        act: null,
        done: null,
        menu: null,
      };
      var r = null;
      if (state.act.kind === 'flag' && !state.resolved[state.act.id]) {
        var i = Object.assign({}, state.drafts);
        var a = i[state.act.id] && i[state.act.id].prev;
        if ((delete i[state.act.id], (n.drafts = i), (r = fill(t.tDiscard, state.act.id)), a)) {
          var o = Object.assign({}, state.resolved);
          o[state.act.id] = a.res;
          if (a.linked) {
            o[a.linked.id] = a.linked.res;
          }
          n.resolved = o;
          r = fill(t.tUpdKept, state.act.id);
        }
      }
      this.set(n, 'root');
      if (r) {
        this.toast(r);
      }
    }
  },
  toQueue() {
    for (
      var state = this.state, items = this.queueItems(state), n = 0, r = 0;
      r < items.length;
      r++
    ) {
      var i = items[r];
      if ((i.kind === 'flag' && !state.resolved[i.id]) || (i.kind === 'q' && !state.answered)) {
        n = r;
        break;
      }
    }
    this.set(
      {
        step: 'queue',
        act: null,
        done: null,
        qIdx: n,
        noChangeReview: false,
        noChangeCommitted: null,
        selectedIds: state.selectedIds.filter(function (selectedId) {
          return !state.resolved[selectedId];
        }),
      },
      'root',
    );
  },
  startNoChangeReview() {
    this.set(
      {
        step: 'resolve',
        act: null,
        done: null,
        noChangeReview: true,
        noChangeCommitted: null,
        queueSelectionError: false,
        menu: null,
      },
      'root',
    );
  },
  commitNoChange() {
    var state = this.state;
    var t = this.tr();
    if (!state.noChangeCommitted) {
      var now = this.now();
      var r = 'AUD-' + (1000 + state.nAud);
      var i = Object.assign({}, state.completedMerges);
      if (state.activeMerge) {
        i[state.activeMerge] = true;
      }
      this.set(
        {
          noChangeCommitted: {
            aud: r,
            t: now,
          },
          audit: state.audit.concat([
            {
              id: r,
              t: now,
              who: 'me', actorId: state.profileId,
              kind: 'REVIEW',
            },
          ]),
          nAud: state.nAud + 1,
          completedMerges: i,
        },
        'root',
      );
      this.toast(t.noChangeDone, 'ok');
    }
  },
  openItem(e, t) {
    if (e) {
      var n = {
        step: 'find',
        done: null,
        menu: null,
      };
      if (t !== undefined) {
        n.qIdx = t;
      }
      if (e.kind === 'q') {
        n.act = {
          kind: 'q',
          id: QUESTION.id,
        };
        n.cIdx = 0;
        n.batchIds = [];
      } else {
        n.act = {
          kind: 'flag',
          id: e.id,
          via: null,
        };
        n.batchIds = [e.id];
        n.batchIdx = 0;
      }
      this.set(n, 'root');
    }
  },
  openContrib(index) {
    var cellUnit = CELL_UNITS[index];
    if (cellUnit) {
      if (cellUnit.flag) {
        this.set(
          {
            act: {
              kind: 'flag',
              id: cellUnit.flag,
              via: 'Q-07',
            },
            step: 'find',
            cIdx: index,
            done: null,
            batchIds: [cellUnit.flag],
            batchIdx: 0,
          },
          'root',
        );
      } else {
        this.setState({
          cIdx: index,
        });
        this.toast(this.tr().noFlagHere);
      }
    }
  },
  primary() {
    var state = this.state;
    if ((this.tr(), state.step === 'queue')) {
      if (state.selectedIds.length) {
        this.openSelected();
        return;
      }
      this.setState({
        queueSelectionError: true,
      });
    } else if (state.step === 'find') {
      if (state.act.kind === 'q') {
        this.openContrib(state.cIdx);
        return;
      }
      var flag = this.actFlag(state);
      var n = flag && state.resolved[flag.id];
      if (n) {
        if (n.via) {
          this.openItem({
            kind: 'flag',
            id: n.via,
          });
        } else {
          this.reopen(flag);
        }
        return;
      }
      this.goStep('edit');
    } else if (state.step === 'edit') {
      this.goStep('impact');
    } else if (state.step === 'impact') {
      this.goStep('resolve');
    } else if (state.step === 'resolve') {
      if (state.noChangeReview) {
        if (state.noChangeCommitted) {
          this.toQueue();
        } else {
          this.commitNoChange();
        }
        return;
      }
      if (state.done) {
        this.toQueue();
      } else {
        this.commit();
      }
    }
  },
  reopen(flag) {
    var state = this.state;
    var t = this.tr();
    var r = state.resolved[flag.id];
    if (r) {
      var i = Object.assign({}, state.resolved);
      delete i[flag.id];
      var a = {
        res: r,
        linked: null,
      };
      if (flag.linked && i[flag.linked] && i[flag.linked].via === flag.id) {
        a.linked = {
          id: flag.linked,
          res: i[flag.linked],
        };
        delete i[flag.linked];
      }
      var o = flag.opts[r.opt].k === 'manual';
      var s = flag.opts[r.opt].note ? flag.opts[r.opt].note[state.lang] : '';
      var c = {
        opt: r.opt,
        manual: o ? String(r.val) : '',
        note: r.note === s ? null : r.note,
        reason: r.reason,
        link: false,
        err: null,
        rec: Object.assign({}, r.rec),
        recTxt: null,
        force: null,
        recErr: null,
        prev: a,
      };
      if (r.forced) {
        var rec = r.rec;
        c.force = [rec.h, rec.s, rec.o, rec.emp].join('|');
      }
      var u = Object.assign({}, state.drafts);
      u[flag.id] = c;
      this.set(
        {
          resolved: i,
          drafts: u,
          step: 'edit',
          act: {
            kind: 'flag',
            id: flag.id,
            via: null,
          },
          batchIds: [flag.id],
          batchIdx: 0,
          done: null,
          committedBatch: [],
          linkedDone: [],
        },
        o ? 'manual' : 'root',
      );
      this.toast(fill(t.tReopen, flag.id));
    }
  },
  saveExit() {
    var t3 = this.tr();
    var t = this.state.step !== 'select';
    this.goHome();
    if (t) {
      this.toast(t3.tSaved);
    }
  },
  askStartOver() {
    this.set(
      {
        confirm: true,
        menu: null,
        drawer: false,
        help: false,
        jump: false,
      },
      'root',
    );
  },
  startOver() {
    var state = this.state;
    this.loadT = Date.now();
    var t = this.initState(state.lang, state.dark, null);
    if (this.sharedReady) Object.assign(t, sharedState(state), {
      profiles: state.profiles, profileId: state.profileId, sharedStatus: state.sharedStatus,
    });
    this.set(t, 'root');
    this.toast(this.sharedReady ? STRINGS[state.lang].sharedReset : STRINGS[state.lang].tReset);
  },
};
