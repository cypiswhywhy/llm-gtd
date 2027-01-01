# Architecture

LLM-GTD is prompt text and a few data files; no program runs. This repo is a Claude Code plugin marketplace with one plugin, `gtd`. The plugin holds the instructions, the vault holds the data, and two Obsidian plugins display it.

```mermaid
flowchart LR
  subgraph repo["This repo"]
    market[".claude-plugin/marketplace.json"]
    skills["plugins/gtd/skills/"]
    files["plugins/gtd/vault/"]
  end
  subgraph vault["The user's vault"]
    rules["CLAUDE.md"]
    notes["Notes in GTD/ and Pocket/"]
    boards["Two Board.base files"]
    templates["Templates/"]
  end
  cc["Claude Code"]
  bb["Base Board"]
  tp["Templater"]
  market -- "plugin install" --> cc
  skills -- "instructions" --> cc
  files -- "/gtd:install copies" --> vault
  rules -- "read first" --> cc
  cc -- "reads, and writes after a yes" --> notes
  boards -- "settings" --> bb
  bb -- "status, category, kanban_order" --> notes
  templates --> tp
  tp -- "missing fields" --> notes
```

## Where each text lives

| Path | Role |
|---|---|
| `.claude-plugin/marketplace.json` | The marketplace users install from |
| `plugins/gtd/.claude-plugin/plugin.json` | The plugin's manifest; its `version` [releases](../../CONTRIBUTING.md#release) a change |
| `plugins/gtd/skills/<name>/SKILL.md` | One file per command. The vault has no copy, so an edit needs no migration. |
| `plugins/gtd/vault/` | Every file `/gtd:install` copies. An edit [needs a migration](../../CONTRIBUTING.md#change-a-vault-file). |
| `update.md` | [Frozen](../usage/update.md#how-it-works): moves vaults from before the plugin to v15 |
| `import-notion.md` | The [Notion import](../usage/import-notion.md) prompt |
| `docs/index.html`, `demo/` | The [web page and demo video](website.md) |
| `tests/` | The [upgrade check](development/upgrade-check.md) |

Each skill and vault file exists once, with no copies to keep in step. The [clipper advice](../usage/web-clipper.md#how-it-works) and the [install steps](website.md#change-the-page) do repeat on a few pages. [ADR 0006](adrs/0006-ship-as-a-claude-code-plugin.md) says how it got there.

## What may be written in a vault

Only these paths:

- `GTD/` and `Pocket/`
- `Templates/GTD Item.md` and `Templates/Pocket Note.md`
- `clipper/`
- the LLM-GTD sections of the root `CLAUDE.md` and `README.md`

`.obsidian/` is never written, not even by a migration. Settings that live there are reported to the user as manual steps. `.claude/settings.json` is written by `claude plugin install`, not by a skill.

Three exceptions, each after a yes or an announcement:

- `/gtd:pocket-import` moves confirmed notes out of the folder the user names.
- `/gtd:update` deletes the six old `gtd-*` skill folders.
- The Notion import unzips into `.gtd-import/`, and offers to add that folder to `.gitignore`.

## Rules every skill follows

They are in the [vault's `CLAUDE.md`](../../plugins/gtd/vault/CLAUDE.md), which each skill reads first. The ones a change breaks most easily:

- Propose, then apply. No note is changed before the user confirms.
- Never delete a note. Cancelled items become `done`, and old ones move to the archive.
- Log every operation in `GTD/Log.md`.
- After creating, renaming or moving notes, check that Templater [didn't rewrite them](../usage/board.md#templates).
