/**
 * AppController methods: the analyst's unsaved choices for a flag (chosen fix, manual value,
 * reason, note) and their validation.
 */
import { FLAG_BY_ID } from '../../data/flags.js';
import { isNum, parseNumber } from '../../utils/format.js';
import { RECORD_FIELDS, sameNumber } from '../../utils/recordMath.js';

export const draftMethods = {
  actFlag(state) {
    state ||= this.state;
    return state.act && state.act.kind === 'flag' ? FLAG_BY_ID[state.act.id] : null;
  },
  draft(flag, state) {
    state ||= this.state;
    return (
      state.drafts[flag.id] || {
        opt: null,
        manual: '',
        note: null,
        reason: null,
        link: null,
        err: null,
        rec: null,
        recTxt: null,
        force: null,
        recErr: null,
      }
    );
  },
  setDraft(flag, patch, focusTarget) {
    var state = this.state;
    var next = Object.assign({}, this.draft(flag), patch);
    var drafts = Object.assign({}, state.drafts);
    drafts[flag.id] = next;
    this.set(
      {
        drafts: drafts,
      },
      focusTarget,
    );
  },
  optK(flag, draft) {
    return draft.opt === null || draft.opt === undefined ? '' : flag.opts[draft.opt].k;
  },
  optVal(flag, draft) {
    if (draft.opt === null || draft.opt === undefined) {
      return flag.cur;
    }
    var opt = flag.opts[draft.opt];
    if (opt.k !== 'manual') {
      return opt.val;
    }
    var r = parseNumber(draft.manual);
    return isNum(r) ? ((flag.v === 'EMP' || flag.v === 'HRS') && (r = Math.round(r)), r) : NaN;
  },
  reasonOf(flag, draft) {
    return (
      draft.reason ||
      (draft.opt === null || draft.opt === undefined ? null : flag.opts[draft.opt].reason)
    );
  },
  noteOf(flag, draft, lang) {
    if (draft.note !== null && draft.note !== undefined) {
      return draft.note;
    }
    if (draft.opt === null || draft.opt === undefined) {
      return '';
    }
    var opt = flag.opts[draft.opt];
    return opt.note ? opt.note[lang] : '';
  },
  validate(flag, draft) {
    var t = this.tr();
    if (draft.opt === null || draft.opt === undefined) {
      return t.errPick;
    }
    var val = this.optVal(flag, draft);
    if (!isNum(val) || val < 0) {
      return t.errNum;
    }
    var rec = this.recOf(flag, draft);
    if (
      RECORD_FIELDS.some(function (recordField) {
        return !isNum(rec[recordField]) || rec[recordField] < 0;
      })
    ) {
      return t.errRec;
    }
    if (
      flag.opts[draft.opt].k === 'manual' &&
      Math.abs(val - flag.cur) < 1e-9 &&
      RECORD_FIELDS.every(function (recordField) {
        return sameNumber(rec[recordField], flag.rec[recordField]);
      })
    ) {
      return t.errSame;
    }
    var bal = this.recBal(flag, draft);
    return !bal.ok && !bal.forced
      ? t.errRule
      : this.reasonOf(flag, draft) === 'OTHER' &&
          !String(this.noteOf(flag, draft, this.state.lang)).trim()
        ? t.errNote
        : null;
  },
};
