// Upgrades each fixture vault with the local plugin, then checks the result.
// Runs Claude Code headless, so it uses your quota. Run it before a release.
// node tests/upgrade.mjs [v6 v8 v13 v16 v17] [--model <name>] [--keep]
import {spawnSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {changedFiles, check} from './check.mjs';

const here = dirname(fileURLToPath(import.meta.url)), repo = join(here, '..');
const args = process.argv.slice(2);
const keep = args.includes('--keep');
const m = args.indexOf('--model'), model = m < 0 ? [] : args.splice(m, 2);
const wanted = args.filter(a => a !== '--keep');
const versions = wanted.length ? wanted : ['v6', 'v8', 'v13', 'v16', 'v17'];
for (const v of versions) if (!existsSync(join(here, 'fixtures', v))) { console.error(`no fixture ${v}`); process.exit(2); }

const TARGET = /Schema version: (\d+)/.exec(readFileSync(join(repo, 'plugins/gtd/vault/CLAUDE.md'), 'utf8'))[1];
const YES = 'Yes, apply the whole plan now, up to the newest version, every row you proposed, including putting back statuses from the log. '
  + 'There is nothing to except. The manual steps in Obsidian are mine; I will do them later.';
const TOOLS = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Skill', ...['ls', 'cat', 'head', 'tail', 'grep', 'find', 'diff', 'cmp', 'wc', 'stat', 'date',
  'cp', 'mv', 'mkdir', 'rm', 'rmdir', 'sed', 'awk', 'echo', 'printf', 'test', 'sort', 'cd'].map(c => `Bash(${c}:*)`)];

function upgrade(version) {
  const work = mkdtempSync(join(tmpdir(), `gtd-upgrade-${version}-`));
  const vault = join(work, 'vault'), before = join(work, 'before'), source = join(work, 'repo');
  // A copy of the repo's files: the run can't harm the repo, and unpushed migrations get tested.
  mkdirSync(source);
  for (const p of ['update.md', 'plugins', '.claude-plugin']) cpSync(join(repo, p), join(source, p), {recursive: true});
  cpSync(join(here, 'fixtures', version, 'vault'), vault, {recursive: true});
  // Stored with "_" so Claude Code doesn't load them while someone works in this repo.
  for (const n of readdirSync(vault).filter(n => n.startsWith('_'))) renameSync(join(vault, n), join(vault, n === '_CLAUDE.md' ? 'CLAUDE.md' : '.' + n.slice(1)));
  // Stands in for `claude plugin install`, which v15 asks the human to run.
  mkdirSync(join(vault, '.claude'), {recursive: true});
  writeFileSync(join(vault, '.claude/settings.json'), '{\n  "enabledPlugins": {\n    "gtd@llm-gtd": true\n  }\n}\n');
  cpSync(vault, before, {recursive: true});

  const system = `This is an offline copy of a vault. Wherever an instruction names https://raw.githubusercontent.com/cypiswhywhy/llm-gtd/main/<path>, `
    + `read the local file ${source}/<path> instead; it is the current content of that URL. The gtd plugin is already installed. Never write under ${source}. When you delete files, do it with one plain \`rm -r <paths>\` command.`;
  const hooks = {PermissionRequest: [{matcher: 'Bash', hooks: [{type: 'command', command: `node '${join(here, 'approve.mjs')}' '${vault}'`}]}]};
  let session;
  const turn = (prompt, n) => {
    const r = spawnSync('claude', ['-p', prompt, ...(session ? ['--resume', session] : []), '--plugin-dir', join(source, 'plugins/gtd'), '--add-dir', source,
      '--setting-sources', 'project', '--strict-mcp-config', '--permission-mode', 'acceptEdits', '--append-system-prompt', system, '--settings', JSON.stringify({hooks}), ...model,
      '--output-format', 'stream-json', '--verbose', '--allowedTools', TOOLS.join(','), '--disallowedTools', 'WebFetch,WebSearch'],
    {cwd: vault, encoding: 'utf8', timeout: 30 * 60_000, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe']});
    writeFileSync(join(work, `turn-${n}.jsonl`), r.stdout ?? '');
    const events = (r.stdout ?? '').split('\n').flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } });
    const init = events.find(e => e.type === 'system' && e.subtype === 'init'), result = events.findLast(e => e.type === 'result');
    if (r.status !== 0 || !result || result.is_error) throw new Error(`claude failed: ${result?.result ?? (r.stderr || r.error)}`);
    const loaded = init?.plugins?.filter(p => p.name === 'gtd') ?? [];
    if (loaded.length !== 1 || !loaded[0].path.startsWith(source)) throw new Error(`expected only the local gtd plugin, got ${JSON.stringify(loaded)}`);
    session = result.session_id;
    writeFileSync(join(work, `turn-${n}.txt`), result.result);
  };

  const started = Date.now();
  let problems = [], turns = 1;
  try {
    turn('/gtd:update', 1);
    const early = changedFiles(before, vault);
    if (early.length) problems.push(`wrote before the plan was confirmed: ${early.join(', ')}`);
    const done = () => new RegExp(`Schema version: ${TARGET}\\b`).test(readFileSync(join(vault, 'CLAUDE.md'), 'utf8'));
    do turn(YES, ++turns); while (turns < 5 && !done());
    problems.push(...check(version, before, vault));
  } catch (e) { problems.push(e.message); }
  console.log(`${problems.length ? 'FAIL' : 'PASS'} ${version} → v${TARGET} (${turns} turns, ${Math.round((Date.now() - started) / 1000)} s)`);
  for (const p of problems) console.log(`  - ${p}`);
  if (problems.length || keep) console.log(`  kept: ${work}`); else rmSync(work, {recursive: true, force: true});
  return !problems.length;
}

const ok = versions.map(upgrade).every(Boolean);
process.exit(ok ? 0 : 1);
