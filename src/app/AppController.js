/**
 * AppController holds all of the prototype's state and behaviour (no UI).
 * The class below has the core: initial state, lifecycle, focus handling and toasts.
 * The rest of its methods live in ./controller/*.js and are attached at the bottom of this file,
 * so `this.someMethod()` works the same wherever a method is defined.
 * App (./App.jsx) extends this class and renders the interface.
 */
import * as React from 'react';
import { actionMethods } from './controller/actions.js';
import { draftMethods } from './controller/drafts.js';
import { keyboardMethods } from './controller/keyboard.js';
import { navigationMethods } from './controller/navigation.js';
import { queueMethods } from './controller/queue.js';
import { recordMethods } from './controller/records.js';
import { viewModelMethods } from './controller/viewModel.js';
import { findViewModelMethods } from './controller/viewModelFind.js';
import { queueViewModelMethods } from './controller/viewModelQueue.js';
import { stepViewModelMethods } from './controller/viewModelSteps.js';
import { AUDIT_SEED } from '../data/audit.js';
import { STRINGS } from '../i18n/strings.js';
import { sharedState, sharedWorkspaceMethods } from './controller/sharedWorkspace.js';

export class AppController extends React.Component {
  constructor(e) {
    super(e);
    this.loadT = Date.now();
    this.focusReq = null;
    this.toastSeq = 0;
    this.rootRef = React.createRef();
    this.R = {
      manual: React.createRef(),
      note: React.createRef(),
      jump: React.createRef(),
      rec0: React.createRef(),
    };
    this.state = Object.assign(this.initState('en', false), {
      textSize: 'm',
    });
    this.stepAt = 0;
  }
  initState(lang, t, n) {
    return {
      lang,
      dark: t,
      profiles: [],
      profileId: 'analyst-01',
      sharedStatus: 'local',
      entry: n === undefined ? 'login' : n,
      step: 'select',
      resumeStep: null,
      datasetReady: false,
      selectFirst: '',
      selectSecond: '',
      compat: 'idle',
      activeMerge: null,
      completedMerges: {},
      deletedMerges: {},
      noFlags: false,
      noChangeReview: false,
      noChangeCommitted: null,
      queueView: 'flags',
      // Industries (two-digit sectors) and provinces the queue is narrowed to. Empty means all.
      queueFilter: {
        sectors: [],
        provs: [],
      },
      selectedIds: [],
      queueSelectionError: false,
      hiddenResolved: {},
      batchIds: [],
      batchIdx: 0,
      qIdx: 0,
      lastFlagIdx: 0,
      filter: 'all',
      expanded: {},
      priFlash: null,
      audScope: null,
      menu: null,
      menuIdx: 0,
      act: null,
      cIdx: 0,
      drafts: {},
      resolved: {},
      answered: null,
      audit: AUDIT_SEED.slice(),
      nAud: 40,
      done: null,
      committedBatch: [],
      drawer: false,
      jump: false,
      jumpQ: '',
      jumpIdx: 0,
      help: false,
      confirm: false,
      toast: null,
      tick: 0,
    };
  }
  componentDidMount() {
    var self = this;
    this.loadSharedWorkspace();
    this.focusRoot();
    this.timer = setInterval(function () {
      self.setState({
        tick: Date.now(),
      });
      self.refreshSharedWorkspace();
    }, 15000);
    this._sharedFocus = () => this.refreshSharedWorkspace();
    this._sharedPageHide = () => this.saveSharedWorkspace();
    window.addEventListener('focus', this._sharedFocus);
    window.addEventListener('pagehide', this._sharedPageHide);
    this._docKey = function (t) {
      var activeElement = document.activeElement;
      if (!(
        self.state.entry ||
        (activeElement &&
          activeElement !== document.body &&
          activeElement !== document.documentElement)
      )) {
        self.focusRoot();
        if (self.state.settings) {
          if (self.settingsKey) {
            self.settingsKey(t);
          }
        } else {
          self.onKey(t);
        }
      }
    };
    document.addEventListener('keydown', this._docKey);
  }
  componentWillUnmount() {
    clearTimeout(this.sharedTimer);
    window.removeEventListener('focus', this._sharedFocus);
    window.removeEventListener('pagehide', this._sharedPageHide);
    clearInterval(this.timer);
    clearTimeout(this.toastT);
    clearTimeout(this.priFlashT);
    document.removeEventListener('keydown', this._docKey);
  }
  componentDidUpdate(e, t) {
    var state = this.state;
    if (this.sharedReady && !this.sharedApplying && Object.keys(sharedState(state)).some((key) => t[key] !== state[key])) {
      this.scheduleSharedSave();
    }
    if (
      (t &&
        (t.step !== state.step ||
          t.done !== state.done ||
          t.noChangeCommitted !== state.noChangeCommitted) &&
        (this.stepAt = Date.now()),
      t && t.qIdx !== state.qIdx && state.step === 'queue' && this.rootRef.current)
    ) {
      var r = this.rootRef.current.querySelector('.frow.focused');
      if (r && r.scrollIntoView) {
        r.scrollIntoView({
          block: 'nearest',
        });
      }
    }
    if (t && t.step !== state.step && this.rootRef.current) {
      // Start each step at the top: on small or zoomed-in screens the main area scrolls.
      var main = this.rootRef.current.querySelector('.main');
      if (main) {
        main.scrollTop = 0;
      }
    }
    if (this.focusReq) {
      var focusReq = this.focusReq;
      this.focusReq = null;
      var a =
        focusReq === 'root' ? this.rootRef.current : this.R[focusReq] && this.R[focusReq].current;
      if (a && a.focus) {
        try {
          a.focus({
            preventScroll: focusReq !== 'rec0',
          });
        } catch {
          a.focus();
        }
        if ((focusReq === 'manual' || focusReq === 'rec0') && a.select) {
          try {
            a.select();
          } catch {}
        }
      }
    }
  }
  now() {
    return Math.floor(Date.now() / 1000);
  }
  tr() {
    return STRINGS[this.state.lang];
  }
  set(patch, focusTarget) {
    if (focusTarget) {
      this.focusReq = focusTarget;
    }
    this.setState(patch);
  }
  focusRoot() {
    var e = this.rootRef.current;
    if (e && document.activeElement !== e) {
      try {
        e.focus({
          preventScroll: true,
        });
      } catch {
        e.focus();
      }
    }
  }
  guardClick(event) {
    var t = Date.now() - this.stepAt;
    if (t < 250 || (event.detail >= 2 && t < 500)) {
      event.stopPropagation();
      event.preventDefault();
    }
  }
  click(handler) {
    var self = this;
    return function (event) {
      if (event && event.stopPropagation) {
        event.stopPropagation();
      }
      handler.call(self, event);
      self.focusReq ||= 'root';
    };
  }
  toast(msg, cls) {
    var self = this;
    var id = ++this.toastSeq;
    this.setState({
      toast: {
        msg: msg,
        cls: cls || '',
        id: id,
      },
    });
    clearTimeout(this.toastT);
    this.toastT = setTimeout(function () {
      if (self.state.toast && self.state.toast.id === id) {
        self.setState({
          toast: null,
        });
      }
    }, 3800);
  }
}
Object.assign(
  AppController.prototype,
  draftMethods,
  recordMethods,
  queueMethods,
  navigationMethods,
  actionMethods,
  keyboardMethods,
  viewModelMethods,
  queueViewModelMethods,
  findViewModelMethods,
  stepViewModelMethods,
  sharedWorkspaceMethods,
);
