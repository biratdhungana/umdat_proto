/**
 * AppController methods: user actions such as choosing a fix, reasons, committing a change
 * (writes the audit entry), linking, filters, language, theme and Jump to record.
 */
import { FILTERS } from '../constants.js';
import { CELL_UNITS } from '../../data/cellUnits.js';
import { FLAGS, FLAG_BY_ID } from '../../data/flags.js';
import { QUESTION } from '../../data/question.js';
import { INDUSTRIES, REASONS, REASON_INDEX } from '../../data/reference.js';
import { STRINGS } from '../../i18n/strings.js';
import { fill, foldText } from '../../utils/format.js';
import { recordFieldOf } from '../../utils/recordMath.js';

export const actionMethods = {
  pickOpt(index) {
    var flag = this.actFlag();
    if (flag) {
      var n = flag.opts.length;
      index = (index + n) % n;
      var r = {
        opt: index,
        reason: null,
        err: null,
      };
      if (index !== this.draft(flag).opt) {
        r.rec = null;
        r.recTxt = null;
        r.force = null;
        r.recErr = null;
        r.good = null;
      }
      this.setDraft(flag, r, flag.opts[index].k === 'manual' ? 'manual' : 'root');
    }
  },
  cycleReason(e) {
    var flag = this.actFlag();
    if (flag) {
      var draft = this.draft(flag);
      var r = REASONS.length;
      var reason = this.reasonOf(flag, draft);
      var a = reason ? REASON_INDEX[reason] : e > 0 ? -1 : 0;
      this.setDraft(flag, {
        reason: REASONS[(a + e + r) % r].c,
        err: null,
      });
    }
  },
  toggleLink() {
    var state = this.state;
    var t = this.tr();
    var flag = this.actFlag(state);
    if (flag) {
      if (!this.canLink(flag, state)) {
        this.toast(state.answered ? t.tAnsweredAlready : t.linkHelpNo);
      } else {
        var r = !this.linkOn(flag, this.draft(flag), state);
        this.setDraft(flag, {
          link: r,
        });
        this.toast(r ? t.tLinkOn : t.tLinkOff, r ? 'ok' : '');
      }
    }
  },
  commit() {
    var state = this.state;
    var t = this.tr();
    var lang = state.lang;
    var flag = this.actFlag(state);
    if (flag) {
      var i = (state.batchIds.length ? state.batchIds : [flag.id]).filter(function (item) {
        return FLAG_BY_ID[item] && !state.resolved[item];
      });
      if (i.length) {
        for (var a = 0; a < i.length; a++) {
          var flag2 = FLAG_BY_ID[i[a]];
          var draft = this.draft(flag2);
          var err = this.validate(flag2, draft);
          if (err) {
            var l = Object.assign({}, state.drafts);
            l[flag2.id] = Object.assign({}, draft, {
              err,
            });
            this.set(
              {
                step: 'edit',
                act: {
                  kind: 'flag',
                  id: flag2.id,
                  via: null,
                },
                batchIdx: a,
                drafts: l,
              },
              this.optK(flag2, draft) === 'manual' ? 'manual' : 'root',
            );
            return;
          }
        }
        for (
          var now = this.now(),
            nAud = state.nAud,
            f = Object.assign({}, state.resolved),
            p = state.audit.slice(),
            answered = state.answered,
            h = [],
            g = Object.assign({}, state.drafts),
            _ = [],
            v = false,
            b = 0;
          b < i.length;
          b++
        ) {
          var flag3 = FLAG_BY_ID[i[b]];
          var draft2 = this.draft(flag3);
          var val = this.optVal(flag3, draft2);
          var reason = this.reasonOf(flag3, draft2);
          var T = String(this.noteOf(flag3, draft2, lang)).trim();
          var ee =
            !answered &&
            this.linkOn(
              flag3,
              draft2,
              Object.assign({}, state, {
                answered,
              }),
            );
          var E = 'AUD-' + (1000 + nAud);
          nAud++;
          var rec = this.recOf(flag3, draft2);
          var changes = this.recChanges(flag3, rec);
          var forced = this.recBal(flag3, draft2).forced;
          var k = draft2.prev ? draft2.prev.res : null;
          if (
            (k && (v = true),
            (f[flag3.id] = {
              opt: draft2.opt,
              val,
              reason,
              note: T,
              aud: E,
              t: now,
              link: ee,
              rec,
              changes,
              forced,
              prevAud: k ? k.aud : null,
            }),
            h.push(flag3.id),
            delete g[flag3.id],
            p.push({
              id: E,
              t: now,
              who: 'me', actorId: state.profileId,
              kind: k ? 'UPDATE' : 'RESOLVE',
              flag: flag3.id,
              ent: flag3.ent,
              field: recordFieldOf(flag3),
              from: k ? k.val : flag3.cur,
              to: val,
              reason,
              note: T,
              changes,
              forced,
              prevAud: k ? k.aud : null,
            }),
            ee)
          ) {
            var ne = 'AUD-' + (1000 + nAud);
            nAud++;
            answered = {
              t: now,
              flag: flag3.id,
              aud: ne,
              val,
              fixAud: E,
            };
            p.push({
              id: ne,
              t: now,
              who: 'me', actorId: state.profileId,
              kind: 'ANSWER',
              flag: flag3.id,
            });
          }
        }
        h.slice().forEach(function (item) {
          var flag4 = FLAG_BY_ID[item];
          var linked = flag4.linked;
          if (!(!linked || f[linked] || h.indexOf(linked) >= 0)) {
            var r = f[item];
            if (!(Math.abs(r.val - flag4.cur) < 1e-9)) {
              var flag5 = FLAG_BY_ID[linked];
              var a = 'AUD-' + (1000 + nAud);
              nAud++;
              f[linked] = {
                opt: r.opt,
                val: r.val,
                reason: r.reason,
                note: r.note,
                aud: a,
                t: now,
                link: false,
                rec: r.rec,
                changes: r.changes,
                forced: r.forced,
                via: item,
                viaAud: r.aud,
              };
              delete g[linked];
              p.push({
                id: a,
                t: now,
                who: 'me', actorId: state.profileId,
                kind: 'CLEAR',
                flag: linked,
                ent: flag5.ent,
                field: recordFieldOf(flag5),
                from: flag5.cur,
                to: r.val,
                reason: r.reason,
                via: item,
                viaAud: r.aud,
              });
              _.push(linked);
            }
          }
        });
        var A = {
          resolved: f,
          audit: p,
          answered,
          nAud,
          done: flag.id,
          committedBatch: h,
          linkedDone: _,
          drafts: g,
        };
        if (state.activeMerge) {
          var re = Object.assign({}, state.completedMerges);
          re[state.activeMerge] = true;
          A.completedMerges = re;
        }
        this.set(A, 'root');
        this.toast(
          h.length === 1
            ? fill(v ? t.doneUpd : t.doneTitle, h[0])
            : fill(t.batchDoneTitle, String(h.length)),
          'ok',
        );
      }
    }
  },
  openLinkMenu() {
    var state = this.state;
    var t = this.tr();
    if (state.answered) {
      this.toast(t.tAnsweredAlready);
    } else {
      this.set(
        {
          menu: state.menu === 'link' ? null : 'link',
          menuIdx: 0,
        },
        'root',
      );
    }
  },
  doLink(item) {
    var state = this.state;
    var t = this.tr();
    if (!state.answered) {
      var now = this.now();
      var i = 'AUD-' + (1000 + state.nAud);
      var a = Object.assign({}, state.resolved);
      a[item.id] = Object.assign({}, a[item.id], {
        link: true,
      });
      this.set(
        {
          answered: {
            t: now,
            flag: item.id,
            aud: i,
            val: state.resolved[item.id].val,
            fixAud: state.resolved[item.id].aud,
          },
          resolved: a,
          audit: state.audit.concat([
            {
              id: i,
              t: now,
              who: 'me', actorId: state.profileId,
              kind: 'ANSWER',
              flag: item.id,
            },
          ]),
          nAud: state.nAud + 1,
          menu: null,
        },
        'root',
      );
      this.toast(t.tAnswered, 'ok');
    }
  },
  openFilterMenu() {
    var state = this.state;
    this.set(
      {
        menu: state.menu === 'filter' ? null : 'filter',
        menuIdx: Math.max(0, FILTERS.indexOf(state.filter)),
      },
      'root',
    );
  },
  setFilter(filter) {
    var t = this.tr();
    this.set(
      {
        filter,
        menu: null,
        qIdx: 0,
      },
      'root',
    );
    this.toast(fill(t.tFilter, t['f_' + filter]));
  },
  toggleLang() {
    var e = this.state.lang === 'en' ? 'fr' : 'en';
    this.setState({
      lang: e,
    });
    this.toast(STRINGS[e].tLang);
  },
  toggleDark() {
    var e = !this.state.dark;
    var t = this.tr();
    this.setState({
      dark: e,
    });
    this.toast(fill(t.tTheme, e ? t.dark : t.light));
  },
  setLang(e) {
    if (this.state.lang !== e) {
      this.toggleLang();
    }
  },
  setDark(e) {
    if (this.state.dark !== e) {
      this.toggleDark();
    }
  },
  toggleJump() {
    if (this.state.jump) {
      this.set(
        {
          jump: false,
        },
        'root',
      );
    } else {
      this.set(
        {
          jump: true,
          jumpQ: '',
          jumpIdx: 0,
          menu: null,
          help: false,
          drawer: false,
        },
        'jump',
      );
    }
  },
  jumpItems(state) {
    var lang = state.lang;
    var t = STRINGS[lang];
    var r = foldText(state.jumpQ).split(/\s+/).filter(Boolean);
    function i(e) {
      e = foldText(e);
      for (var t = 0; t < r.length; t++) {
        if (e.indexOf(r[t]) < 0) {
          return false;
        }
      }
      return true;
    }
    var a = [];
    FLAGS.forEach(function (flag) {
      if (
        i(
          [
            flag.id,
            flag.ent,
            flag.name,
            flag.naics,
            flag.prov,
            flag.naics + '·' + flag.prov,
            t['ft_' + flag.type],
            INDUSTRIES[flag.naics][lang],
            t['vs_' + flag.v],
          ].join(' '),
        )
      ) {
        a.push({
          kind: 'flag',
          f: flag,
        });
      }
    });
    if (i(['Q-07', 'Diane Tremblay', '2361', 'ON', QUESTION.text[lang]].join(' '))) {
      a.push({
        kind: 'q',
      });
    }
    if (r.length) {
      CELL_UNITS.forEach(function (cellUnit, index) {
        if (
          cellUnit.ent &&
          !cellUnit.flag &&
          i([cellUnit.ent, cellUnit.name, '2361 ON'].join(' '))
        ) {
          a.push({
            kind: 'unit',
            c: cellUnit,
            i: index,
          });
        }
      });
    }
    return a.slice(0, 8);
  },
  openJump(item) {
    if (item) {
      var t = {
        jump: false,
        step: 'find',
        done: null,
        menu: null,
        drawer: false,
      };
      if (item.kind === 'flag') {
        t.act = {
          kind: 'flag',
          id: item.f.id,
          via: null,
        };
        t.batchIds = [item.f.id];
        t.batchIdx = 0;
      } else {
        t.act = {
          kind: 'q',
          id: QUESTION.id,
        };
        t.cIdx = item.kind === 'unit' ? item.i : 0;
        t.batchIds = [];
      }
      this.set(t, 'root');
    }
  },
};
