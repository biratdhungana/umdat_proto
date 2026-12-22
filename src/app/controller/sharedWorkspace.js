/** Connect the browser workspace to the optional local SQLite server. */
import { FLAGS, MERGED_FLAGS, CLEAN_RECORDS } from '../../data/flags.js';
import { RECORDS } from '../../data/records.js';
import { ALL_FILES, EDIT_FILES, IN_PROGRESS } from '../../data/programs.js';
import { REASONS } from '../../data/reference.js';
import { CELLS } from '../../data/cells.js';

const sharedKeys = ['resolved', 'drafts', 'audit', 'answered', 'nAud', 'completedMerges', 'deletedMerges'];
export function sharedState(state) {
  return Object.fromEntries(sharedKeys.map((key) => [key, state[key]]));
}

function applyCatalog(catalog) {
  const update = (items, source) => {
    const byId = new Map(source.map((item) => [item.id, item]));
    items.forEach((item) => { if (byId.has(item.id)) Object.assign(item, byId.get(item.id)); });
  };
  update([...FLAGS, ...MERGED_FLAGS, ...CLEAN_RECORDS], catalog.flags);
  update([...ALL_FILES, ...EDIT_FILES, ...IN_PROGRESS], catalog.datasets);
  Object.assign(RECORDS, catalog.records);
  Object.assign(CELLS, catalog.cells);
  const reasons = new Map(catalog.reasons.map((item) => [item.c, item]));
  REASONS.forEach((item) => { if (reasons.has(item.c)) Object.assign(item, reasons.get(item.c)); });
}

export const sharedWorkspaceMethods = {
  sharedSnapshot() { return sharedState(this.state); },
  async loadSharedWorkspace(resetActivity = false) {
    try {
      const response = await fetch('./api/demo');
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
      const { catalog, revision, state } = await response.json();
      applyCatalog(catalog);
      this.sharedRevision = revision;
      this.sharedApplying = true;
      this.setState({ ...state, profiles: catalog.profiles, sharedStatus: 'connected',
        ...(resetActivity ? { step: 'select', resumeStep: null, datasetReady: false, activeMerge: null,
          act: null, done: null, batchIds: [], selectedIds: [], noChangeReview: false,
          noChangeCommitted: null, drawer: false, menu: null } : {}),
      }, () => {
        this.lastSharedSnapshot = JSON.stringify(sharedState(this.state));
        this.sharedApplying = false;
        this.sharedReady = true;
      });
    } catch {
      // A static preview has no local server and continues in browser memory.
    }
  },
  scheduleSharedSave() {
    if (!this.sharedReady || this.sharedBlocked || this.sharedApplying) return;
    clearTimeout(this.sharedTimer);
    this.sharedTimer = setTimeout(() => this.saveSharedWorkspace(), 250);
  },
  async saveSharedWorkspace() {
    if (!this.sharedReady || this.sharedBlocked) return;
    if (JSON.stringify(sharedState(this.state)) === this.lastSharedSnapshot) return;
    if (this.sharedSaving) { this.sharedAgain = true; return; }
    this.sharedSaving = true;
    const snapshot = JSON.stringify(sharedState(this.state));
    try {
      const response = await fetch('./api/workspace', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: this.sharedRevision, state: JSON.parse(snapshot) }),
        keepalive: true,
      });
      if (!response.ok) throw new Error('save');
      this.sharedRevision = (await response.json()).revision;
      this.lastSharedSnapshot = snapshot;
    } catch {
      this.sharedBlocked = true;
      this.setState({ sharedStatus: 'blocked' });
    } finally {
      this.sharedSaving = false;
      if (this.sharedAgain || snapshot !== JSON.stringify(sharedState(this.state))) {
        this.sharedAgain = false;
        this.scheduleSharedSave();
      }
    }
  },
  async refreshSharedWorkspace() {
    if (!this.sharedReady || this.sharedBlocked || this.sharedSaving || this.sharedRefreshing ||
      (!this.state.entry && !['select', 'queue'].includes(this.state.step)) ||
      JSON.stringify(sharedState(this.state)) !== this.lastSharedSnapshot) return;
    this.sharedRefreshing = true;
    try {
      const response = await fetch('./api/demo');
      if (!response.ok) return;
      const { catalog, revision, state } = await response.json();
      if (this.sharedSaving || this.sharedBlocked ||
        JSON.stringify(sharedState(this.state)) !== this.lastSharedSnapshot) return;
      if (revision !== this.sharedRevision) {
        this.sharedApplying = true;
        this.sharedRevision = revision;
        this.setState({ ...state, profiles: catalog.profiles }, () => {
          this.lastSharedSnapshot = JSON.stringify(sharedState(this.state));
          this.sharedApplying = false;
        });
      } else if (catalog.profiles.length !== this.state.profiles.length) {
        this.setState({ profiles: catalog.profiles });
      }
    } catch {
      // A later refresh can retry after a temporary connection failure.
    } finally {
      this.sharedRefreshing = false;
    }
  },
  reloadSharedWorkspace() {
    this.sharedBlocked = false;
    this.sharedReady = false;
    this.loadSharedWorkspace(true);
  },
  async addDemoProfile(name) {
    try {
      const response = await fetch('./api/profiles', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }),
      });
      if (!response.ok) throw new Error('profile');
      const profile = await response.json();
      this.setState((state) => ({ profiles: [...state.profiles, profile], profileId: profile.id }));
      return true;
    } catch {
      return false;
    }
  },
};
