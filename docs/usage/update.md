# Update LLM-GTD

There are two parts: the plugin (the commands) and your vault (the boards, templates and rules). `/gtd:update` handles both.

## Update

In Claude Code, in the vault folder:

```
/gtd:update
```

- If a newer plugin exists, it offers to install it. Say yes, type `/exit`, start `claude` again and run `/gtd:update` once more.
- If the vault needs changes, it shows a plan and waits for your yes.

## When it goes wrong

### It says "already up to date", but you expected something new

Plugins older than 1.2.0 don't check for a newer version. In a terminal, in the vault folder:

1. `claude plugin marketplace update llm-gtd`
2. `claude plugin update gtd@llm-gtd --scope project`
3. Start `claude` again and run `/gtd:update`.

### Your commands are still called `/gtd-triage`, with a hyphen

The vault was installed before the plugin. Run its own `/gtd-update`, which moves it over. If that fails, paste [`update.md`](../../update.md) into Claude Code.

### Both `/gtd-triage` and `/gtd:triage` exist

The old commands were left behind. Run `/gtd:update`: it offers to delete them, and to keep any text you added.

### It stops and asks for `Base Board` 2.6.0

Update `Base Board` in Obsidian under Community plugins, then run `/gtd:update` again.

## How it works

```mermaid
flowchart TD
  start["/gtd:update"] --> newer{"Newer plugin on GitHub?"}
  newer -- yes --> plugin["Update the plugin, restart"]
  newer -- no --> old{"Vault older than v15?"}
  old -- yes --> frozen["Follow update.md up to v15"]
  old -- no --> plan["Plan the steps up to the newest version"]
  frozen --> plan
  plan -- "you confirm" --> apply["Apply, raise the version, log"]
```

The vault's `CLAUDE.md` holds a `Schema version: N` marker. The changelog in the [update skill](../../plugins/gtd/skills/update/SKILL.md) has one entry per version, applied in order.

**New text is copied from the plugin, never described.** A migration that describes an edit in words gets reworded by the agent applying it. The next one then edits that rewording, until no one can tell a rewording from a lost rule.

**The two `Board.base` files are the exception.** They hold the user's colors and extra columns, so a migration names exact line edits instead.

**[`update.md`](../../update.md) is frozen at v15.** Old vaults fetch it from `main` on every run, and it keeps the old skill texts its entries point at. Change it only to fix the path to v15, and remember a push is live at once.

To add a migration, see [CONTRIBUTING](../../CONTRIBUTING.md#change-a-vault-file).
