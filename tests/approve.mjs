// PermissionRequest hook for upgrade.mjs. Claude Code always asks before deleting inside .claude/.
// This is the human saying yes to v15's skill removal, and to nothing else.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export function approves(command, vault) {
  if (/[`$<>|*?]/.test(command)) return false;
  const skill = '\\.claude/skills/gtd-(?:triage|review|project|pocket|pocket-import|update|\\{[a-z,-]+\\})/?';
  const rm = new RegExp(`^rm -(?:r|rf|fr|rv)(?: ${skill})+$`);
  const parts = command.replaceAll(vault + '/', '').replaceAll(/["']/g, '').split(/&&|;|\n/).map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
  return parts.some(p => rm.test(p)) && parts.every(p => rm.test(p) || p === `cd ${vault}` || /^(ls|echo)\b[^&]*$/.test(p));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (input.tool_name === 'Bash' && approves(input.tool_input.command, process.argv[2]))
    console.log(JSON.stringify({hookSpecificOutput: {hookEventName: 'PermissionRequest', decision: {behavior: 'allow'}}}));
}
