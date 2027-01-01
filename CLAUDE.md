# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A Claude Code plugin marketplace with one plugin, `gtd`, that runs a GTD system in an Obsidian vault.
The work is editing prompt text; there is no build. Each skill and vault file exists once; nothing mirrors it.

## Read before you edit

| You are changing | Read first |
|---|---|
| anything, for the first time | `docs/internals/architecture.md` |
| `plugins/gtd/vault/` or a migration | `CONTRIBUTING.md` and "How it works" in `docs/usage/update.md` |
| a `Board.base`, a template, `kanban_order` | "How it works" in `docs/usage/board.md` |
| a skill | its page in `docs/usage/`, "How it works" part |
| a clipper template or the clipper advice | `docs/usage/web-clipper.md` |
| `docs/index.html` or `demo/` | `docs/internals/website.md` |
| `tests/` | `docs/internals/development/upgrade-check.md` |

When a change makes a page in `docs/` wrong, fix the page in the same change. `docs/README.md` is the map.

## Hard rules

Schema and release:

- The vault schema version is the marker in `plugins/gtd/vault/CLAUDE.md`. Changing a file in
  `plugins/gtd/vault/` that vaults already have is a schema change: changelog entry, both version
  numbers, `version` in `plugin.json`. Steps in `CONTRIBUTING.md`.
- A migration copies text verbatim from the plugin. **Never describe a file edit in prose.** Only the two
  `Board.base` files get exact line edits instead, because they hold the user's settings.
- A skill edit needs no migration, only a `version` bump to reach users.
- `update.md` is frozen at v15 and live from `main`. Edit it only to fix the path to v15.
- `import-notion.md` stays a prompt at its address, never a skill. Edit it freely.

What the prompt text must preserve:

- **Nothing is written outside** `GTD/`, `Pocket/`, the two templates, `clipper/` and the LLM-GTD sections of
  the vault's `CLAUDE.md` and `README.md`. Never `.obsidian/`, including during `/gtd:update`. Exceptions:
  `/gtd:pocket-import` moves confirmed notes out of the folder the user names, `/gtd:update` deletes old
  `gtd-*` skill folders after a yes, and the Notion import unzips into `.gtd-import/`.
- **Never overwrite a user's file**: append to `CLAUDE.md` and `README.md`, stop and ask for the rest.
- **`status` is the only completion signal.** No `done:` field.
- **The Board view's `order:` lists `file.name` and nothing else**; `type: base-board`; bare `status` in
  `groupBy`; `boardColumns` a flat list. Table views stay `type: table` and keep `file.name`.
- **`kanban_order` is stamped once, at creation or on a move into Pocket**: minus the time in ms, type
  `number`. Then never re-stamped, and `updated` is never bumped for it. Upstream declined sorting by a
  field (issue #38); don't reopen it.
- **Projects are never cards.** Only `wip` steps (default 1) become items. No project view, `type:` field or
  board filter. Checklist lines are never deleted, item links are name-only, and done projects stay put.
- **A project's last-moved date is derived.** No `last_moved` field. Review proposes one exit per stalled
  project and never promotes a step.
- **Pocket is independent**: no `status`, its own tags, items move (never copied) and only when `done`.
  Being done is not a reason to keep something.
- **Templates print only the keys a note lacks**, read through `tp.file.content`, not `tp.frontmatter`. Every
  skill that creates, renames or moves a note into `GTD/Items/`, `GTD/Archive/` or `Pocket/Notes/` ends
  that step with rule 10's settle check.
- **The Templater folder-template setting is manual.** Report it to the user, never attempt it.
- **Clipper templates keep `"triggers": []`.**

## Check after any edit

```sh
claude plugin validate . && claude plugin validate ./plugins/gtd
grep -n 'Schema version: [0-9]' plugins/gtd/vault/CLAUDE.md
grep -n 'schema v[0-9]' plugins/gtd/skills/install/SKILL.md
```
