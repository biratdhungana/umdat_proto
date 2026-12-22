/**
 * Checks that every string table in src/i18n/ has the same keys in English (en) and French (fr).
 */
import { readdirSync } from 'node:fs';

const folder = new URL('../src/i18n/', import.meta.url);
const problems = [];
let tables = 0;

function compare(en, fr, path) {
  for (const key of new Set([...Object.keys(en), ...Object.keys(fr)])) {
    const name = `${path}.${key}`;
    if (!(key in en)) problems.push(`${name} has no English (en) text`);
    else if (!(key in fr)) problems.push(`${name} has no French (fr) text`);
    else if (en[key] && fr[key] && typeof en[key] === 'object' && typeof fr[key] === 'object') {
      compare(en[key], fr[key], name);
    }
  }
}

for (const file of readdirSync(folder).filter((name) => name.endsWith('.js'))) {
  for (const [name, table] of Object.entries(await import(new URL(file, folder)))) {
    if (!table || !table.en || !table.fr) continue;
    tables += 1;
    compare(table.en, table.fr, `${file}: ${name}`);
  }
}

if (!tables) problems.push('no string tables with en and fr were found in src/i18n/');
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`English and French keys match in ${tables} string tables.`);
