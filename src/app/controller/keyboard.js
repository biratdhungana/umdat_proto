/**
 * AppController methods: keyboard shortcuts. onKey handles global keys, then hands off to the
 * handler for the current step or open menu. Keep shortcuts and the help overlay in sync.
 */
import { FILTERS, STEPS } from '../constants.js';
import { CELL_UNITS } from '../../data/cellUnits.js';

export const keyboardMethods = {
  onKey(event) {
    var state = this.state;
    var n = event.key;
    var r = event.target;
    var i = (r && r.tagName) || '';
    var a = i === 'INPUT' || i === 'TEXTAREA';
    var o = n && n.length === 1 ? n.toLowerCase() : n;
    var s = event.ctrlKey || event.metaKey;
    if (state.confirm) {
      if (i === 'BUTTON' && (n === 'Enter' || n === ' ')) {
        return;
      }
      if (n === 'Enter' || n === 'Escape') {
        event.preventDefault();
        this.set(
          {
            confirm: false,
          },
          'root',
        );
      }
    } else if (n === 'Enter' && event.repeat) {
      event.preventDefault();
    } else if (s && o === 'k') {
      event.preventDefault();
      this.toggleJump();
    } else if (event.ctrlKey && !event.metaKey && o === 'q') {
      event.preventDefault();
      this.set(
        {
          confirm: true,
          menu: null,
          help: false,
          jump: false,
          drawer: false,
        },
        'root',
      );
    } else if (state.jump) {
      this.keyJump(event, n);
    } else if (state.help) {
      if (n === 'Escape' || n === '?') {
        event.preventDefault();
        this.set(
          {
            help: false,
          },
          'root',
        );
      }
    } else if (a) {
      this.keyTyping(event, n, r);
    } else if (
      !(s || event.altKey) &&
      ((i !== 'BUTTON' && i !== 'A') || (n !== 'Enter' && n !== ' '))
    ) {
      if (event.shiftKey && o === 'l') {
        event.preventDefault();
        this.toggleLang();
      } else if (event.shiftKey && o === 'd') {
        event.preventDefault();
        this.toggleDark();
      } else if (state.menu) {
        this.keyMenu(event, n, o);
      } else if (state.drawer) {
        if (n === 'Escape' || o === 'a') {
          event.preventDefault();
          this.set(
            {
              drawer: false,
            },
            'root',
          );
        }
      } else if (n === '?') {
        event.preventDefault();
        this.set({
          help: true,
        });
      } else if (o === 'a' && !event.shiftKey) {
        event.preventDefault();
        this.set({
          drawer: true,
        });
      } else if (/^[1-6]$/.test(n)) {
        event.preventDefault();
        this.goStep(STEPS[n - 1]);
      } else if (n === 'Escape') {
        event.preventDefault();
        this.back();
      } else if (o === 'c' && !event.shiftKey) {
        if (state.done || state.noChangeCommitted) {
          return;
        }
        event.preventDefault();
        this.cancel();
      } else {
        var c = {
          queue: this.keyQueue,
          find: this.keyFind,
          edit: this.keyEdit,
          impact: this.keyImpact,
          resolve: this.keyResolve,
        }[state.step];
        if (c) {
          c.call(this, event, n, o);
        }
      }
    }
  },
  keyQueue(event, t, n) {
    var state = this.state;
    var items = this.queueItems(state);
    var a = items.length;
    var o = Math.min(state.qIdx, a - 1);
    if (state.noFlags) {
      if (t === 'Enter') {
        event.preventDefault();
        if (state.selectedIds.length) {
          this.openSelected();
        } else {
          this.setState({
            queueSelectionError: true,
          });
        }
      }
    } else {
      if (t === 'ArrowDown' || n === 'j') {
        event.preventDefault();
        this.setState({
          qIdx: Math.min(a - 1, o + 1),
        });
      } else {
        if (t === 'ArrowUp' || n === 'k') {
          event.preventDefault();
          this.setState({
            qIdx: Math.max(0, o - 1),
          });
        } else {
          if (t === 'ArrowRight') {
            event.preventDefault();
            if (items[o].kind === 'flag') {
              this.setState({
                qIdx: a - 1,
                lastFlagIdx: o,
              });
            }
          } else {
            if (t === 'ArrowLeft') {
              event.preventDefault();
              if (items[o].kind === 'q') {
                this.setState({
                  qIdx:
                    Math.min(state.lastFlagIdx, a - 2) < 0 ? 0 : Math.min(state.lastFlagIdx, a - 2),
                });
              }
            } else {
              if (t === 'Home') {
                event.preventDefault();
                this.setState({
                  qIdx: 0,
                });
              } else {
                if (t === 'End') {
                  event.preventDefault();
                  this.setState({
                    qIdx: a - 1,
                  });
                } else {
                  if (t === 'Enter') {
                    event.preventDefault();
                    if (state.selectedIds.length) {
                      this.openSelected();
                    } else {
                      this.setState({
                        queueSelectionError: true,
                      });
                    }
                  } else {
                    if (t === ' ' && items[o].kind === 'flag') {
                      event.preventDefault();
                      this.toggleSelected(items[o].id);
                    } else {
                      if (n === 'l') {
                        event.preventDefault();
                        this.openLinkMenu();
                      } else {
                        if (n === 'f') {
                          event.preventDefault();
                          this.openFilterMenu();
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  keyFind(event, t, n) {
    var state = this.state;
    if (state.act.kind === 'q') {
      var i = CELL_UNITS.length;
      if (t === 'ArrowDown' || n === 'j') {
        event.preventDefault();
        this.setState({
          cIdx: Math.min(i - 1, state.cIdx + 1),
        });
        return;
      }
      if (t === 'ArrowUp' || n === 'k') {
        event.preventDefault();
        this.setState({
          cIdx: Math.max(0, state.cIdx - 1),
        });
        return;
      }
      if (t === 'Enter') {
        event.preventDefault();
        this.openContrib(state.cIdx);
      }
    } else {
      if (t === 'Enter') {
        event.preventDefault();
        this.goStep('edit');
      }
    }
  },
  keyEdit(event, t, n) {
    var flag = this.actFlag();
    if (flag) {
      var draft = this.draft(flag);
      var a = draft.opt === null || draft.opt === undefined;
      if (t === 'ArrowDown' || n === 'j') {
        event.preventDefault();
        this.pickOpt(a ? 0 : draft.opt + 1);
      } else {
        if (t === 'ArrowUp' || n === 'k') {
          event.preventDefault();
          this.pickOpt(a ? flag.opts.length - 1 : draft.opt - 1);
        } else {
          if (n === 'r') {
            event.preventDefault();
            this.cycleReason(event.shiftKey ? -1 : 1);
          } else {
            if (n === 'n' || t === 'Tab') {
              event.preventDefault();
              this.set({}, t === 'Tab' && this.optK(flag, draft) === 'manual' ? 'manual' : 'note');
            } else {
              if (n === 'e') {
                event.preventDefault();
                this.set({}, 'rec0');
              } else {
                if (t === 'Enter') {
                  event.preventDefault();
                  this.goStep('impact');
                }
              }
            }
          }
        }
      }
    }
  },
  keyImpact(event, t) {
    if (t === 'Enter') {
      event.preventDefault();
      this.goStep('resolve');
    }
  },
  keyResolve(event, t, n) {
    var state = this.state;
    if (state.noChangeReview) {
      if (t === 'Enter') {
        event.preventDefault();
        this.primary();
      }
    } else {
      if (state.done) {
        if (t === 'Enter') {
          event.preventDefault();
          this.toQueue();
        }
      } else {
        if (n === 'l') {
          event.preventDefault();
          this.toggleLink();
        } else {
          if (t === 'Enter') {
            event.preventDefault();
            this.commit();
          }
        }
      }
    }
  },
  keyTyping(event, t, n) {
    var state = this.state;
    var flag = this.actFlag(state);
    if (
      state.step === 'edit' &&
      flag &&
      (n === this.R.manual.current || n === this.R.note.current)
    ) {
      if (t === 'Enter') {
        event.preventDefault();
        this.goStep('impact');
        return;
      }
      if (t === 'Escape') {
        event.preventDefault();
        this.set({}, 'root');
        return;
      }
      if (t === 'Tab') {
        event.preventDefault();
        var a = this.optK(flag, this.draft(flag)) === 'manual';
        this.set({}, n === this.R.note.current ? (a ? 'manual' : 'root') : 'note');
      }
    }
  },
  keyMenu(event, t, n) {
    var state = this.state;
    var i = state.menu === 'filter' ? FILTERS.length : this.linkItems(state).length;
    if (
      (event.preventDefault(),
      t === 'Escape' ||
        (state.menu === 'filter' && n === 'f') ||
        (state.menu === 'link' && n === 'l'))
    ) {
      this.set(
        {
          menu: null,
        },
        'root',
      );
    } else if (t === 'ArrowDown' || n === 'j') {
      if (i) {
        this.setState({
          menuIdx: (state.menuIdx + 1) % i,
        });
      }
    } else if (t === 'ArrowUp' || n === 'k') {
      if (i) {
        this.setState({
          menuIdx: (state.menuIdx - 1 + i) % i,
        });
      }
    } else if (t === 'Enter') {
      if (state.menu === 'filter') {
        this.setFilter(FILTERS[state.menuIdx]);
        return;
      }
      var a = this.linkItems(state)[state.menuIdx];
      if (a) {
        this.doLink(a);
      } else {
        this.set(
          {
            menu: null,
          },
          'root',
        );
      }
    }
  },
  keyJump(event, t) {
    var state = this.state;
    var items = this.jumpItems(state);
    if (t === 'Escape') {
      event.preventDefault();
      this.set(
        {
          jump: false,
        },
        'root',
      );
    } else {
      if (t === 'ArrowDown') {
        event.preventDefault();
        this.setState({
          jumpIdx: Math.min(Math.max(0, items.length - 1), state.jumpIdx + 1),
        });
      } else {
        if (t === 'ArrowUp') {
          event.preventDefault();
          this.setState({
            jumpIdx: Math.max(0, state.jumpIdx - 1),
          });
        } else {
          if (t === 'Enter') {
            event.preventDefault();
            this.openJump(items[Math.min(state.jumpIdx, items.length - 1)]);
          }
        }
      }
    }
  },
};
