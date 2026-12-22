/**
 * AppController methods: queue items, status and selection; narrowing the queue to chosen
 * industries and provinces; opening and hiding rows; the priority guide; and linking an
 * edit to the unit head's question.
 */
import { CELLS } from '../../data/cells.js';
import { FLAGS, FLAG_BY_ID } from '../../data/flags.js';
import { QUESTION } from '../../data/question.js';
import { INDUSTRIES, PROVINCES, PROVINCE_ORDER, SECTORS } from '../../data/reference.js';
import { cellWeight, sectorOf, valueDelta } from '../../utils/cells.js';

export const queueMethods = {
  // A priority label in the queue was clicked: bring "Why records are prioritized" into view
  // and highlight it, with the matching row, for a moment.
  showPriorityGuide(pri) {
    var self = this;
    // Clear first, then set on the next frame, so a second click restarts the highlight.
    this.setState(
      {
        priFlash: null,
      },
      function () {
        requestAnimationFrame(function () {
          self.setState({
            priFlash: pri,
          });
        });
      },
    );
    var guide = document.getElementById('priority-guide');
    if (guide) {
      guide.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
    clearTimeout(this.priFlashT);
    this.priFlashT = setTimeout(function () {
      self.setState({
        priFlash: null,
      });
    }, 3200);
  },
  canLink(flag, state) {
    return flag.cells[0] === QUESTION.cell && !state.answered;
  },
  linkOn(flag, draft, state) {
    return this.canLink(flag, state)
      ? draft.link !== null && draft.link !== undefined
        ? draft.link
        : !!(state.act && state.act.via === 'Q-07')
      : false;
  },
  cellAug(cell, state, n) {
    var aug = CELLS[cell].aug;
    Object.keys(state.resolved).forEach(function (item) {
      var flag = FLAG_BY_ID[item];
      if (!state.resolved[item].via) {
        if (flag.cells.indexOf(cell) >= 0) {
          aug += cellWeight(flag, cell) * valueDelta(flag, state.resolved[item].val);
        }
      }
    });
    if (n && n.f.cells.indexOf(cell) >= 0) {
      aug += cellWeight(n.f, cell) * valueDelta(n.f, n.val);
    }
    return aug;
  },
  flagStatus(e, state) {
    return state.resolved[e.id]
      ? 'done'
      : (state.act && state.act.kind === 'flag' && state.act.id === e.id) || state.drafts[e.id]
        ? 'prog'
        : 'open';
  },
  // Is the flag in the industries and provinces the queue is narrowed to? An empty list means
  // every industry (or every province).
  inScope(flag, state) {
    var qf = state.queueFilter;
    return (
      (!qf.sectors.length || qf.sectors.indexOf(sectorOf(flag.naics)) >= 0) &&
      (!qf.provs.length || qf.provs.indexOf(flag.prov) >= 0)
    );
  },
  // Narrow the queue. Selected flags that drop out of it are unselected.
  setQueueFilter(queueFilter) {
    var self = this;
    this.setState(function (state) {
      var next = Object.assign({}, state, { queueFilter: queueFilter });
      return {
        queueFilter: queueFilter,
        qIdx: 0,
        queueSelectionError: false,
        selectedIds: state.selectedIds.filter(function (id) {
          var flag = FLAG_BY_ID[id];
          return !flag || self.inScope(flag, next);
        }),
      };
    });
  },
  // Choices for the Industries and Provinces pickers, each with how many flags it holds.
  areaOptions(kind, lang) {
    var codes = kind === 'sectors' ? SECTORS : PROVINCE_ORDER;
    return codes.map(function (code) {
      return {
        v: code,
        l: (kind === 'sectors' ? INDUSTRIES : PROVINCES)[code][lang],
        n: String(
          FLAGS.filter(function (flag) {
            return (kind === 'sectors' ? sectorOf(flag.naics) : flag.prov) === code;
          }).length,
        ),
      };
    });
  },
  queueItems(state) {
    var self = this;
    var n = FLAGS.filter(function (flag) {
      return (
        self.inScope(flag, state) &&
        (state.showHiddenResolved || !state.hiddenResolved[flag.id]) &&
        (state.filter === 'all'
          ? true
          : state.filter === 'open'
            ? self.flagStatus(flag, state) !== 'done'
            : state.filter === 'done'
              ? self.flagStatus(flag, state) === 'done'
              : flag.pri === state.filter)
      );
    });
    var r = {};
    var i = [];
    n.forEach(function (item2) {
      if (!r[item2.ent]) {
        r[item2.ent] = 1;
        var a = n.filter(function (item) {
          return item.ent === item2.ent && item.id !== item2.id;
        });
        i.push({
          kind: 'flag',
          id: item2.id,
          f: item2,
          kids: a.map(function (item) {
            return item.id;
          }),
        });
        if (a.length && state.expanded[item2.ent]) {
          a.forEach(function (item) {
            i.push({
              kind: 'flag',
              id: item.id,
              f: item,
              kids: [],
              child: item2.id,
            });
          });
        }
      }
    });
    i.push({
      kind: 'q',
      id: QUESTION.id,
    });
    return i;
  },
  toggleSelected(e) {
    var t = this.state.selectedIds.slice();
    var n = t.indexOf(e);
    if (n >= 0) {
      t.splice(n, 1);
    } else {
      t.push(e);
    }
    this.setState({
      selectedIds: t,
      queueSelectionError: false,
    });
  },
  openSelected(e) {
    var state = this.state;
    var n = state.selectedIds.length ? state.selectedIds.slice() : e ? [e] : [];
    var r = n.length && FLAG_BY_ID[n[0]];
    if (r) {
      this.set(
        {
          step: 'find',
          act: {
            kind: 'flag',
            id: r.id,
            via: null,
          },
          batchIds: n,
          batchIdx: 0,
          done: null,
          committedBatch: [],
          menu: null,
          queueSelectionError: false,
        },
        'root',
      );
    } else {
      this.setState({
        queueSelectionError: true,
      });
    }
  },
  openRow(e) {
    if (FLAG_BY_ID[e]) {
      var t = this.state.selectedIds.slice();
      var n = t.indexOf(e);
      if (n >= 0) {
        t.splice(n, 1);
      } else {
        t.push(e);
      }
      this.set(
        {
          selectedIds: t,
          step: 'find',
          act: {
            kind: 'flag',
            id: e,
            via: null,
          },
          batchIds: [e],
          batchIdx: 0,
          done: null,
          committedBatch: [],
          menu: null,
          queueSelectionError: false,
        },
        'root',
      );
    }
  },
  toggleExpand(e) {
    var t = Object.assign({}, this.state.expanded);
    t[e] = !t[e];
    this.set(
      {
        expanded: t,
      },
      'root',
    );
  },
  hideResolvedFlag(id) {
    var state = this.state;
    if (!state.resolved[id]) {
      return;
    }
    var oldItems = this.queueItems(state);
    var focusedId = oldItems[Math.min(state.qIdx, oldItems.length - 1)]?.id;
    var hiddenResolved = Object.assign({}, state.hiddenResolved, {
      [id]: true,
    });
    var nextState = Object.assign({}, state, {
      hiddenResolved,
    });
    var items = this.queueItems(nextState);
    var focusedIndex = items.findIndex(function (item) {
      return item.id === focusedId;
    });
    this.set(
      {
        hiddenResolved,
        selectedIds: state.selectedIds.filter(function (selectedId) {
          return selectedId !== id;
        }),
        qIdx: focusedIndex >= 0 ? focusedIndex : Math.min(state.qIdx, items.length - 1),
      },
      'root',
    );
  },
  linkItems(state) {
    return FLAGS.filter(function (flag) {
      return flag.cells[0] === QUESTION.cell && state.resolved[flag.id];
    });
  },
};
