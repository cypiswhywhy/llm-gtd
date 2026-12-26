# My vault

I write in Polish and English. Never touch `Private/`.

# LLM-GTD — vault schema

This vault is an Obsidian-based GTD (Getting Things Done) system maintained jointly by the human and Claude, following the llm-wiki idea: the human captures and decides, the LLM does the bookkeeping. This file is the schema — read it before touching anything.

**Schema version: 8.** Version marker for migrations — the `/gtd-update` skill and the repo's `update.md` read the integer here to know which schema changes a vault still needs. Migrations bump it; don't edit it by hand.

## Layout

```
GTD/Board.base    # kanban board (Bases + Base Board plugin) + Inbox/Stale/All views
GTD/Items/        # one markdown note per GTD item — the ONLY place items live
GTD/Projects/     # one note per project — the plan for a multi-step outcome, never on the board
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
project:        # OPTIONAL — "[[Project name]]" when this item is a step of a project
kanban_order: -1786636800000   # board sort key — stamped at creation, then hands off to the plugin
---
```

`kanban_order` is the board's sort key and it is **write-once, at creation**. A new item is born
with minus its creation timestamp in milliseconds (`-1786636800000`). `Base Board` sorts a column
by this value ascending, so a more negative number means a newer item and every column shows
**newest at the top** with no dragging involved. All three capture paths stamp it: the Templater
template, the web-clipper template, and the board's own `+` button (which supplies its own value).

After creation it belongs to the plugin. Dragging a card inside a column makes `Base Board`
rewrite the numbers in **that whole column** as its own short string keys (`a0`, `a1`, …),
preserving the order on screen — that is expected, not corruption. Numbers sort before strings,
so freshly captured items still arrive above hand-arranged ones.

So: stamp it on items *you* create, and otherwise leave every existing value **exactly as
found** — never re-stamp, reorder, normalize, or strip one, and never bump `updated` because of
it. It carries no GTD meaning and it is not a completion signal.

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

An item that is a step of a project carries `project: "[[Project name]]"` — a name-only wikilink to
its note in `GTD/Projects/`. The key is **absent on every item that isn't a project step**: neither
the Templater template nor the web clipper writes it, so an ordinary capture never has it, and only
`/gtd-project` adds it.

## Projects

A **project** is an outcome that needs more than one action — "buy a flat", "get a tattoo", "plan
the holiday", "quit smoking". Projects live in `GTD/Projects/`, one note each, and they are **not
items**: they never appear on the board, they are never dragged, and they carry no `kanban_order`.

The split exists because a project's plan must not become twenty cards. The plan lives as a
checklist inside the project note; only the **active step** exists as a real item in `GTD/Items/`.
Every other step is plain text until its turn comes.

Project note frontmatter:

```yaml
---
status: active   # active | someday | waiting | done — projects have their own vocabulary
tags: []
created: YYYY-MM-DD
updated: YYYY-MM-DD
wip: 1           # how many of this project's steps may sit on the board at once
outcome: "one sentence — how I'll know this project is finished"
---
```

`status: done` is still the only completion signal. The vocabulary differs from an item's because a
project is never on the board: `active` (being worked), `someday` (kept, no timeline), `waiting`
(blocked on another party), `done` (finished, or abandoned with a `Cancelled: <reason>` line).

`wip` is 1 unless the human raises it. Raise it only for tracks that genuinely run side by side (a
renovation where choosing a contractor and choosing materials really are parallel) — never to get
more done at once, which is how a project turns back into twenty cards.

Body shape:

```markdown
## Outcome
One sentence, the same one as in the frontmatter.

## Steps
- [x] Collect 5 reference photos ~10m → [[Collect tattoo references]] ✅ 2026-09-10
- [ ] Call 3 studios for a quote ~20m → [[Call 3 tattoo studios]]
- [ ] Pick a studio and pay the deposit ~30m
- [ ] Book the date ~5m

## Notes
Decisions, links, research — whatever the project accumulates.
```

Every step is written as a physical action — a verb the human can start without deciding anything
first — with a rough estimate appended (`~10m`, `~45m`, `~2h`). "Research studios" is not a step;
"open Instagram, search #tattoowarsaw, paste 3 profiles into the project note ~10m" is. A step
estimated at more than about two hours is really two steps.

Three rules keep the checklist and the items from drifting apart:

1. **The checklist is the plan; items are the work.** A step becomes a note in `GTD/Items/` only
   when it is promoted, and promotion appends `→ [[Item name]]` to its checklist line.
2. **A checklist line is never deleted.** Finished → `- [x]` plus `✅ YYYY-MM-DD`. Abandoned →
   `- [x] ~~text~~ (cancelled: reason)`. The checklist is the project's history.
3. **Link by note name, never by path** (`[[Call 3 tattoo studios]]`). Review moves done items into
   `GTD/Archive/`; a name-only wikilink survives that move, a path-based one breaks.

A done project stays in `GTD/Projects/` — it is the record of how the thing got done. Projects are
never archived; `GTD/Archive/` is for items.

## Operations

- **capture** — create a note in `GTD/Items/` from the template with `status: inbox`. Do NOT process at capture time; capture must stay frictionless. New notes get their frontmatter from the Templater folder-template (a one-time Obsidian setting — see the README); any hand-made note that's missing `created` or `source` is backfilled at triage.
- **triage** (`/gtd-triage`) — process the inbox: enrich (summarize `source` URLs into the body), tag, propose a destination status per item. llm-wiki's *ingest*.
- **review** (`/gtd-review`) — the lint pass: flag stale items, archive old done items, surface someday items, spot duplicates. llm-wiki's *lint*.
- **project** (`/gtd-project`) — turn a multi-step outcome into a `GTD/Projects/` note with a step checklist, and keep exactly `wip` of its steps on the board. With a description it plans (or re-plans) one project; with no argument it sweeps every active project and promotes the next step of any that has room.
- **import** — bulk-load an existing system (a Notion export, a CSV) into `GTD/Items/` by pasting the repo's `import-notion.md` prompt: it surveys the export, proposes a status/tag/field map, then writes. A capture operation — the thinking happens afterwards at triage.
- **query** — answer questions from item notes ("what am I waiting for?", "what did I research about shoes?"). Read-only.

## Rules for the agent

1. **Never delete** an item note or a project note. Cancelled → `status: done` with a `Cancelled: <reason>` line in the body. Old done items → move to `GTD/Archive/`.
2. **Propose, then apply.** Triage and review present a batch proposal and wait for the human's confirmation before writing (the human decides; you file).
3. **Bump `updated`** (YYYY-MM-DD) on every note you modify.
4. **Log every operation** in `GTD/Log.md`: append-only, newest at the bottom, format `YYYY-MM-DD HH:MM [op] message`. Never rewrite existing lines.
5. **Keep the tag vocabulary tight.** Before tagging, list tags already used across `GTD/Items/` and `GTD/Archive/` and reuse them; introduce a new tag only when nothing fits.
6. **Don't touch** `.obsidian/` config or `GTD/Board.base`, ever — not during item operations, and not during `/gtd-update`. Everything this system writes lives under `GTD/`, `Templates/GTD Item.md`, `clipper/`, and `.claude/skills/`.
7. Frontmatter must always match the schema above — no renamed keys, and no extra keys of your own. Two exceptions are part of the schema, not deviations from it: `project` appears only on an item that is a project step, and a project note carries its own keys (`wip`, `outcome`, and no `kanban_order`). `kanban_order` is the one key with split ownership: stamp it on an item you create (minus the creation timestamp in milliseconds), and preserve any value you find untouched.

# Reading notes

Book notes go in `Private/`, one file per book.
