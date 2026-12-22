/** SQLite storage for the shared synthetic workspace. Requires Node 22.13 or newer. */
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { FLAGS, MERGED_FLAGS, CLEAN_RECORDS } from '../data/flags.js';
import { RECORDS } from '../data/records.js';
import { ALL_FILES, IN_PROGRESS } from '../data/programs.js';
import { REASONS } from '../data/reference.js';
import { CELLS } from '../data/cells.js';
import { AUDIT_SEED } from '../data/audit.js';

export const databasePath = fileURLToPath(new URL('./data/umdat.sqlite', import.meta.url));

export function openStore(path = databasePath) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS datasets (id TEXT PRIMARY KEY, kind TEXT NOT NULL, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS flags (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reasons (code TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS cells (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS audit_entries (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS saved_fixes (flag_id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS drafts (flag_id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id = 1), revision INTEGER NOT NULL, data TEXT NOT NULL);
  `);
  const json = JSON.stringify;
  const insert = (table, key, value, extra) => {
    if (extra === undefined) {
      db.prepare(`INSERT OR IGNORE INTO ${table} VALUES (?, ?)`).run(key, json(value));
    } else {
      db.prepare(`INSERT OR IGNORE INTO ${table} VALUES (?, ?, ?)`).run(key, extra, json(value));
    }
  };
  db.exec('BEGIN');
  try {
    ALL_FILES.forEach((item) => insert('datasets', item.id, item, 'file'));
    IN_PROGRESS.forEach((item) => insert('datasets', item.id, item, 'queue'));
    [...FLAGS, ...MERGED_FLAGS, ...CLEAN_RECORDS].forEach((item) => insert('flags', item.id, item));
    Object.entries(RECORDS).forEach(([id, item]) => insert('records', id, item));
    REASONS.forEach((item) => insert('reasons', item.c, item));
    Object.entries(CELLS).forEach(([id, item]) => insert('cells', id, item));
    [
      { id: 'analyst-01', name: { en: 'A. Analyst', fr: 'A. Analyste' } },
      { id: 'analyst-02', name: { en: 'B. Analyst', fr: 'B. Analyste' } },
    ].forEach((item) => insert('profiles', item.id, item));
    AUDIT_SEED.forEach((item) => insert('audit_entries', item.id, item));
    db.prepare('INSERT OR IGNORE INTO workspace VALUES (1, 0, ?)').run(
      json({ answered: null, nAud: 40, completedMerges: {}, deletedMerges: {} }),
    );
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    db.close();
    throw error;
  }
  const rows = (table) => db.prepare(`SELECT data FROM ${table} ORDER BY rowid`).all().map((r) => JSON.parse(r.data));
  const keyed = (table, key) => Object.fromEntries(rows(table).map((item) => {
    const { [key]: id, ...value } = item;
    return [id, value];
  }));
  return {
    close: () => db.close(),
    catalog: () => ({
      datasets: rows('datasets'), flags: rows('flags'),
      records: Object.fromEntries(db.prepare('SELECT id, data FROM records').all().map((r) => [r.id, JSON.parse(r.data)])),
      reasons: rows('reasons'),
      cells: Object.fromEntries(db.prepare('SELECT id, data FROM cells').all().map((r) => [r.id, JSON.parse(r.data)])),
      profiles: rows('profiles'),
    }),
    addProfile: (profile) => {
      db.prepare('INSERT INTO profiles VALUES (?, ?)').run(profile.id, json(profile));
      return profile;
    },
    read: () => {
      const row = db.prepare('SELECT revision, data FROM workspace WHERE id = 1').get();
      return { revision: row.revision, state: {
        ...JSON.parse(row.data), resolved: keyed('saved_fixes', 'flagId'),
        drafts: keyed('drafts', 'flagId'), audit: rows('audit_entries'),
      } };
    },
    write: (revision, state) => {
      db.exec('BEGIN IMMEDIATE');
      try {
        const current = db.prepare('SELECT revision FROM workspace WHERE id = 1').get().revision;
        if (current !== revision) {
          db.exec('ROLLBACK');
          return null;
        }
        const known = new Map(rows('audit_entries').map((item) => [item.id, json(item)]));
        for (const item of state.audit) {
          if (known.has(item.id) && known.get(item.id) !== json(item)) throw new Error('Audit entries cannot be changed');
          if (!known.has(item.id)) {
            db.prepare('INSERT INTO audit_entries VALUES (?, ?)').run(item.id, json(item));
            known.set(item.id, json(item));
          }
        }
        for (const [table, values] of [['saved_fixes', state.resolved], ['drafts', state.drafts]]) {
          db.exec(`DELETE FROM ${table}`);
          const put = db.prepare(`INSERT INTO ${table} VALUES (?, ?)`);
          for (const [id, value] of Object.entries(values)) put.run(id, json({ ...value, flagId: id }));
        }
        const { answered, nAud, completedMerges, deletedMerges } = state;
        db.prepare('UPDATE workspace SET revision = ?, data = ? WHERE id = 1').run(
          current + 1, json({ answered, nAud, completedMerges, deletedMerges }),
        );
        db.exec('COMMIT');
        return current + 1;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
