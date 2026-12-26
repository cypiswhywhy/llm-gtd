# LLM-GTD — vault schema

This vault is an Obsidian-based GTD (Getting Things Done) system maintained jointly by the human and Claude, following the llm-wiki idea: the human captures and decides, the LLM does the bookkeeping. This file is the schema — read it before touching anything.

**Schema version: 6.** Version marker for migrations — the `/gtd-update` skill and the repo's `update.md` read the integer here to know which schema changes a vault still needs. Migrations bump it; don't edit it by hand.

## Layout

```
GTD/Board.base    # kanban board (Bases + Base Board plugin) + Inbox/Stale/All views
GTD/Items/        # one markdown note per GTD item — the ONLY place items live
GTD/Archive/      # old done items, moved here by review
GTD/Attachments/  # files an import brought with it — created on demand
GTD/Log.md        # append-only activity log
Templates/GTD Item.md   # Templater template for new items
clipper/          # Obsidian Web Clipper template
```

Nothing is written outside those paths — in particular `.obsidian/` is never touched.

## Item schema

Every note in `GTD/Items/` and `GTD/Archive/` has this frontmatter — it is the single source of truth (the board just renders it):

```yaml
---
status: inbox   # inbox | focus | next | someday | waiting | done
tags: []        # lowercase, kebab-case; REUSE existing tags before inventing new ones
created: YYYY-MM-DD
updated: YYYY-MM-DD   # bump on EVERY meaningful change
source:         # URL for web clips; empty otherwise
---
```

One further key may appear, and it is **not** yours to manage: `kanban_order`, a number the
`Base Board` plugin writes when cards are dragged within a column. Leave it exactly as found —
never add, reorder, normalize, or strip it. It carries no GTD meaning.

`status` is the single source of truth and the ONLY completion signal — an item is done when `status: done`, nothing else. There is deliberately no separate `done` boolean: the kanban plugin has no per-card checkbox that moves a card between columns, so a second field would just drift out of sync with `status`.

Status vocabulary (kanban columns, in order):

| status | meaning |
|---|---|
| `inbox` | unprocessed capture — thoughts, clips, notes |
| `focus` | being worked on right now (keep ≤ 3–5 items) |
| `next` | queued for when Focus frees up |
| `someday` | worth keeping, no timeline |
| `waiting` | blocked on another party |
| `done` | finished or cancelled |

Note title = file name, short and action-oriented ("Buy trail running shoes", not "shoes"). Body holds content: clip summaries, links, checklists, research.

To complete an item on the board, **drag its card to the `done` column** — that sets `status: done`. (Dragging between any two columns is how the board rewrites `status`.)

## Operations

- **capture** — create a note in `GTD/Items/` from the template with `status: inbox`. Do NOT process at capture time; capture must stay frictionless. New notes get their frontmatter from the Templater folder-template (a one-time Obsidian setting — see the README); any hand-made note that's missing `created` or `source` is backfilled at triage.
- **triage** (`/gtd-triage`) — process the inbox: enrich (summarize `source` URLs into the body), tag, propose a destination status per item. llm-wiki's *ingest*.
- **review** (`/gtd-review`) — the lint pass: flag stale items, archive old done items, surface someday items, spot duplicates. llm-wiki's *lint*.
- **import** — bulk-load an existing system (a Notion export, a CSV) into `GTD/Items/` by pasting the repo's `import-notion.md` prompt: it surveys the export, proposes a status/tag/field map, then writes. A capture operation — the thinking happens afterwards at triage.
- **query** — answer questions from item notes ("what am I waiting for?", "what did I research about shoes?"). Read-only.

## Rules for the agent

1. **Never delete** an item note. Cancelled → `status: done` with a `Cancelled: <reason>` line in the body. Old done items → move to `GTD/Archive/`.
2. **Propose, then apply.** Triage and review present a batch proposal and wait for the human's confirmation before writing (the human decides; you file).
3. **Bump `updated`** (YYYY-MM-DD) on every note you modify.
4. **Log every operation** in `GTD/Log.md`: append-only, newest at the bottom, format `YYYY-MM-DD HH:MM [op] message`. Never rewrite existing lines.
5. **Keep the tag vocabulary tight.** Before tagging, list tags already used across `GTD/Items/` and `GTD/Archive/` and reuse them; introduce a new tag only when nothing fits.
6. **Don't touch** `.obsidian/` config or `GTD/Board.base`, ever — not during item operations, and not during `/gtd-update`. Everything this system writes lives under `GTD/`, `Templates/GTD Item.md`, `clipper/`, and `.claude/skills/`.
7. Frontmatter must always match the schema above — no renamed keys, and no extra keys of your own. The one key you may find and must preserve untouched is the plugin's `kanban_order`.
