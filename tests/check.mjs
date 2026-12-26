// Compares a vault before and after /gtd:update. No AI, no dependencies.
// node tests/check.mjs <v6|v8|v13|v16|v17> <before-dir> <after-dir>
import {readFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const shipped = join(here, '..', 'plugins', 'gtd', 'vault');
const read = (...p) => readFileSync(join(...p), 'utf8');

export const listFiles = dir => readdirSync(dir, {recursive: true, withFileTypes: true})
  .filter(e => !e.isDirectory()).map(e => relative(dir, join(e.parentPath, e.name))).sort();

// Every path that differs between two folders, byte for byte.
export const changedFiles = (a, b) => [...new Set([...listFiles(a), ...listFiles(b)])]
  .filter(p => !existsSync(join(a, p)) || !existsSync(join(b, p)) || !readFileSync(join(a, p)).equals(readFileSync(join(b, p))));

const isNote = p => /^(GTD\/(Items|Projects|Archive)|Pocket\/Notes)\//.test(p);
const isOldSkill = p => /^\.claude\/skills\/gtd-(triage|review|project|pocket|pocket-import|update)\//.test(p);
// Files the migrations own. Each one has its own check below; everything else must not change.
const SYSTEM = ['CLAUDE.md', 'README.md', 'GTD/Log.md', 'GTD/Board.base', 'Pocket/Board.base', 'Templates/GTD Item.md',
  'Templates/Pocket Note.md', 'clipper/gtd-clipper-template.json', 'clipper/pocket-clipper-template.json'];

function splitNote(text) {
  const m = /^---\n([\s\S]*?\n)---(?:\n|$)/.exec(text);
  return m ? {fm: m[1].trimEnd().split('\n'), body: text.slice(m[0].length)} : {fm: [], body: text};
}
const key = line => /^([\w-]+):/.exec(line)?.[1];
const value = (fm, k) => fm.find(l => key(l) === k)?.slice(k.length + 1).trim();

function checkNote(name, before, after, allowed, window, fail) {
  if (before === after && !allowed) return;
  const b = splitNote(before), a = splitNote(after);
  if (a.body !== b.body) fail(`${name}: body changed`);
  for (const k of new Set([...b.fm, ...a.fm].map(key).filter(Boolean))) {
    const was = value(b.fm, k), now = value(a.fm, k), want = allowed?.[k];
    if (want === undefined) {
      if (was !== now) fail(`${name}: ${k} changed from "${was}" to "${now}"`);
    } else if (want === 'stamped') { // v7: minus the file's creation time in ms
      const ms = -Number(now);
      if (!(ms >= window[0] && ms <= window[1])) fail(`${name}: ${k} should be minus the file's creation time, is "${now}"`);
    } else if (want === 'date') {
      if (!/^\d{4}-\d\d-\d\d$/.test(now) || now <= was) fail(`${name}: ${k} should be a newer date than ${was}, is "${now}"`);
    } else if (now !== want) fail(`${name}: ${k} should be "${want}", is "${now}"`);
  }
  // Catches what the key comparison can't see: list values, reordered or duplicated lines.
  const rest = fm => fm.filter(l => !(key(l) in (allowed ?? {}))).join('\n');
  if (rest(a.fm) !== rest(b.fm)) fail(`${name}: frontmatter lines changed`);
}

// Take the first occurrence of each listed line out; what is left must match, in order.
function without(text, drop, where, fail) {
  const lines = text.trimEnd().split('\n');
  for (const d of drop) {
    const i = lines.indexOf(d);
    if (i < 0) fail(`${where}: missing line "${d.trim()}"`); else lines.splice(i, 1);
  }
  return lines.join('\n');
}

const squash = s => s.replace(/\n{2,}/g, '\n\n').trim();
const logLines = s => s.split('\n').filter(l => /^\d{4}-\d\d-\d\d \d\d:\d\d \[/.test(l));

export function check(version, before, after) {
  const problems = [], fail = m => problems.push(m);
  const expected = JSON.parse(read(here, 'fixtures', version, 'expected.json'));
  const old = listFiles(before), now = new Set(listFiles(after));
  const window = [statSync(join(before, 'CLAUDE.md')).mtimeMs - 60_000, Date.now()];

  // 1. Notes, and everything the migrations have no business with
  for (const p of old) {
    if (isOldSkill(p)) { if (now.has(p)) fail(`${p}: old in-vault skill still there`); continue; }
    if (!now.has(p)) { fail(`${p}: file is gone`); continue; }
    if (isNote(p)) checkNote(p, read(before, p), read(after, p), expected.notes[p], window, fail);
    else if (!SYSTEM.includes(p) && !readFileSync(join(before, p)).equals(readFileSync(join(after, p)))) fail(`${p}: changed, but no migration owns it`);
  }
  for (const p of now) if (!old.includes(p) && !SYSTEM.includes(p)) fail(`${p}: unexpected new file`);
  for (const d of ['GTD/Items', 'GTD/Projects', 'Pocket/Notes']) if (!existsSync(join(after, d))) fail(`${d}/: folder missing`);

  // 2. Files that must equal what the plugin ships
  for (const p of SYSTEM) if (!now.has(p)) fail(`${p}: missing`);
  if (problems.some(m => m.endsWith(': missing'))) return problems;
  for (const p of ['Templates/GTD Item.md', 'Templates/Pocket Note.md']) if (read(after, p).trimEnd() !== read(shipped, p).trimEnd()) fail(`${p}: differs from the plugin's`);
  for (const p of SYSTEM.filter(p => p.startsWith('clipper/'))) {
    const parse = d => { try { return JSON.stringify(JSON.parse(read(d, p))); } catch { return 'not valid JSON'; } };
    if (parse(after) !== parse(shipped)) fail(`${p}: differs from the plugin's`);
  }
  for (const [p, keep] of [['CLAUDE.md', expected.claudeKeep], ['README.md', expected.readmeKeep]]) {
    const text = read(after, p), section = read(shipped, p).trim();
    if (!text.includes(section)) fail(`${p}: GTD section differs from the plugin's`);
    else if (squash(text.replace(section, () => '')) !== squash(keep)) fail(`${p}: your own text around the GTD section changed`);
  }
  const target = /Schema version: (\d+)/.exec(read(shipped, 'CLAUDE.md'))[1];
  const got = /Schema version: (\d+)/.exec(read(after, 'CLAUDE.md'))?.[1];
  if (got !== target) fail(`CLAUDE.md: schema version is ${got}, should be ${target}`);

  // 3. Boards: only the listed lines may differ, so the user's colors survive
  for (const p of ['GTD/Board.base', 'Pocket/Board.base']) {
    const edit = expected.boards[p];
    const [was, is] = edit
      ? [without(read(before, p), edit.removed, `${p} (before)`, fail), without(read(after, p), edit.added, p, fail)]
      : [read(shipped, p).trimEnd(), read(after, p).trimEnd()];
    if (was !== is) fail(`${p}: changed beyond the migration's edits`);
  }

  // 4. Log: old lines intact, migration recorded
  const was = logLines(read(before, 'GTD/Log.md')), is = logLines(read(after, 'GTD/Log.md'));
  if (was.some((l, i) => l !== is[i])) fail('GTD/Log.md: old log lines changed');
  if (!is.slice(was.length).some(l => l.includes('[migrate]') && l.includes(`v${target}`))) fail(`GTD/Log.md: no [migrate] line for v${target}`);
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [version, before, after] = process.argv.slice(2);
  if (!after) { console.error('usage: node tests/check.mjs <v6|v8|v13|v16|v17> <before-dir> <after-dir>'); process.exit(2); }
  const problems = check(version, before, after);
  console.log(problems.length ? `FAIL ${version}\n` + problems.map(p => `  - ${p}`).join('\n') : `PASS ${version}`);
  process.exit(problems.length ? 1 : 0);
}
