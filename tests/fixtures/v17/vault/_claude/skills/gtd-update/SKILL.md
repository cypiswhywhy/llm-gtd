---
name: gtd-update
description: Bring this LLM-GTD vault up to the current schema version — apply any pending schema migrations to frontmatter, the board, template, clipper, and skills. Use when the schema changed, after pulling a new version of the scripts, or when something references a `done`/legacy field that no longer fits the schema.
---

# GTD schema migration

Reconcile this vault to the latest LLM-GTD schema version. Follow the propose-then-apply rule in `CLAUDE.md` and never touch notes outside `GTD/` and `Pocket/`.

## How versioning works

The vault's current version is the integer after `Schema version:` in the root `CLAUDE.md` (absent → **version 1**, the original release before versioning). The migrations this skill can apply are in the changelog at the bottom — but this skill is a *snapshot* from when it was installed, so newer migrations may exist in the repo. Before planning, it checks a canonical source for a fresher changelog and self-refreshes if there is one, so `/gtd-update` never silently misses a newer version.

## Canonical source (latest-version self-check)

CANONICAL_SOURCE: https://raw.githubusercontent.com/cypiswhywhy/llm-gtd/main/update.md

The always-latest copy of this skill and its changelog lives in the [llm-gtd repo](https://github.com/cypiswhywhy/llm-gtd)'s `update.md`. `CANONICAL_SOURCE` says where to find it — that's how `/gtd-update` learns about migrations authored *after* this skill was installed. It ships pointing at the public raw URL above, so the self-check works with no setup. Two forms work:

- **A public raw URL** — the default, and preferred: it works on any machine, needs no clone, and sees changes the moment they're pushed. Use the `raw.` host; a `github.com/...` link serves an HTML page, not the file.
- **A local file path** to a clone's copy — e.g. `~/devel/llm-gtd/update.md`. Switch to this when you're offline, or when you want the check to see migrations you've written but not yet pushed. Requires the clone to be present and pulled.

Change it whenever you like — future runs check whatever it points at.

## Steps

1. **Read the vault version** from `CLAUDE.md` (`Schema version: N`; absent → 1).

2. **Self-check for a newer changelog.**
   - If `CANONICAL_SOURCE` is `(unset)`: ask me for it — the public raw URL of the repo's `update.md`, or a local path to my clone's copy (see above). If I give one, write it into the `CANONICAL_SOURCE:` line above so it persists for next time. If I decline, skip to step 3 using the baked-in changelog and warn that the latest-version check was skipped.
   - If `CANONICAL_SOURCE` is set, read it — fetch it if it's a URL, read the file if it's a path:
     - **Reachable, and its highest `### vX → vY` entry is newer than the top of my baked-in changelog** → I'm stale. Use *that file's* changelog (its steps, not mine) for planning and applying. After applying, overwrite this `SKILL.md` with the `gtd-update` skill embedded in that file, then set the `CANONICAL_SOURCE:` line per the relocation rule below.
     - **Reachable but not newer** → I'm current; use my baked-in changelog. Still apply the relocation rule — a repo can move without the schema changing.
     - **Unreachable** (path moved, clone missing, URL 404/private, offline, fetch blocked) → the repo may have **moved**. Say which source failed, ask me for its new location, and if I give one, write it into `CANONICAL_SOURCE:` and retry the read once. If I decline or the retry also fails, fall back to the baked-in changelog, warn that the latest-version check was skipped, and remind me I can run `update.md` manually.

   **Relocation rule** — whenever the canonical file was read successfully, compare the `CANONICAL_SOURCE:` value declared *inside it* against mine:
   - Mine is a **URL** and theirs differs → **adopt theirs**, and say so in the report. This is how a repo announces that it moved: the canonical file is authoritative about where the canon lives.
   - Mine is a **local path** → **keep mine**. A local path is a deliberate override (offline work, testing unpushed migrations) and must survive a refresh.
   - Never revert `CANONICAL_SOURCE` to `(unset)`.

3. **Determine the target** = the highest version in the changelog now in effect (the canonical one if it was fresher, else baked-in). If current ≥ target: report "already up to date (vN)" — say whether the check reached the canonical source or fell back — and stop.

4. **Plan.** For each version from current+1 up to target, gather that entry's steps in order. Present one migration plan grouped by version, naming the exact files and notes each step touches. Wait for my confirmation.
5. **Apply** confirmed steps in version order. Never delete an item note or a Pocket note. Bump `updated` only on notes whose content actually changes.
6. **Bump the marker.** Set `Schema version:` in `CLAUDE.md` to the target (add the marker line if it was absent).
7. **Log.** Append to `GTD/Log.md`: one `YYYY-MM-DD HH:MM [migrate] vX → vY: <summary>` line per version applied (add a count of notes touched when the batch is large).
8. **Report** what changed, the effective latest version, and whether the self-check reached the canonical source.

## Changelog (oldest first; the canonical copy lives in the repo's `update.md`)

### v1 → v2 — drop the redundant `done` field (status is the single source of truth)

The old schema carried a `done: false` boolean beside `status`. The kanban plugin can't bind a card checkbox to a column, so it never moved cards and only drifted out of sync. v2 removes it: an item is done when `status: done` (drag the card to the Done column).

1. **Item + archive notes** — in every note under `GTD/Items/` and `GTD/Archive/`, delete the `done:` frontmatter line. Change nothing else.
2. **`Templates/GTD Item.md`** — delete the `done: false` line.
3. **`GTD/Board.base`** — delete the `note.done` property block; in the kanban view's `order:` list delete the `- done` entry. KEEP the `- done` under `columnOrders` — that is the Done *column*, not the field.
4. **`clipper/gtd-clipper-template.json`** — delete the `{ "name": "done", ... }` object from `properties`.
5. **`.claude/skills/gtd-review/SKILL.md`** — delete the "Done sync" check, renumber the remaining checks, and remove "sync done checkboxes" from the `description`.
6. **`CLAUDE.md`** — delete the `done:` frontmatter line and its comment; add the "single source of truth / drag to the Done column" notes; remove "sync `done`," from the review operation line.

### v2 → v3 — cleaner kanban cards + auto-frontmatter for hand-made items

Two fixes. (1) The kanban card printed the note name twice — once as the card title, once as a `file.name` property — and prefixed every property with its label (`Tags: ...`). (2) Notes created by hand in `GTD/Items/` (not via the template or web clipper) were missing `created`/`source`.

Changes to apply:

1. **`GTD/Board.base`** — in the **kanban view's** `order:` list, delete the `- file.name` line (keep `- tags`). The card already shows the note name as its title, so `file.name` there rendered it a second time. Do NOT touch the table views' `order:` lists — those still need `file.name` as a column.
2. **`.claude/skills/gtd-triage/SKILL.md`** — add frontmatter backfill when processing the inbox: if an item is missing `created`, set it to the note's file-creation date (fall back to today); if the `source` key is absent, add an empty `source:`. Hand-made notes then self-heal to the schema at triage time.
3. **`.obsidian/snippets/gtd-kanban.css`** — **skip this step; it is retired.** v3 created a CSS snippet here to hide the old kanban plugin's property labels. v6 replaced that plugin with `Base Board`, which draws no labels, so the snippet is inert and llm-gtd writes nothing outside `GTD/` again. A vault migrating through v3 today must not create it.
4. **`CLAUDE.md`** — note in the capture operation that new notes get frontmatter from the Templater folder-template (manual step below) and that triage backfills any item missing `created`/`source`. (v3 also put the snippet in the Layout and loosened the `.obsidian/` rule for it; both retire with step 3 — leave rule 6 alone.)

Manual step to REPORT to the user (it lives in `.obsidian/` plugin config and can't be scripted reliably — tell the user, don't attempt it):

- **Auto-fill new notes:** Settings → Templater → enable "Trigger Templater on new file creation", then add a Folder Template mapping `GTD/Items` → `Templates/GTD Item.md`. Every note created in `GTD/Items/` then gets the schema frontmatter automatically.

### v3 → v4 — `/gtd-update` survives the repo moving

The self-check couldn't cope with the canonical repo changing address. Three holes: a successful refresh re-injected the vault's *old* `CANONICAL_SOURCE` and threw away the new one; an unreachable source only warned and fell back, forever; and neither path did anything unless the schema version had also changed. (llm-gtd moving out of a private monorepo into its own public repo is what surfaced this.)

This migration touches no vault data. Its only job is to replace the skill, because a change to the skill's *logic* can only travel on a version bump — the self-refresh triggers on a newer changelog entry, so a fix shipped without one would never reach an installed vault.

1. **`.claude/skills/gtd-update/SKILL.md`** — overwrite it with the current version of this skill: the whole thing, from its frontmatter through the changelog in effect. Set its `CANONICAL_SOURCE:` by the relocation rule in step 2 — if the vault's existing value is a URL that differs from the one this file declares, take this file's; if it's a local path, keep the vault's.
2. **Nothing else.** No frontmatter, board, template, clipper, or `CLAUDE.md` edits. Don't touch item notes and don't bump `updated` on anything — only the `Schema version:` marker moves.

### v4 → v5 — room for an imported system

The item schema doesn't change. v5 makes space for bulk-loading an existing task system — a Notion "Markdown & CSV" export, or a plain CSV — into `GTD/Items/`: the `GTD/Attachments/` folder for files an import brings with it, and an `[import]` log op.

The import itself is **a prompt, not a skill**: the repo's `import-notion.md`, pasted into Claude Code at the vault root. Importing happens once per vault, so installing a command into every vault — and then keeping that copy current through schema bumps — costs more than it saves. Nothing to install here, and nothing that can go stale.

1. **`GTD/Log.md`** — add `[import]` to the `Ops:` line in the header.
2. **`CLAUDE.md`** — add `GTD/Attachments/  # files an import brought with it — created on demand` to the Layout block, and add an **import** bullet to Operations: "**import** — bulk-load an existing system (a Notion export, a CSV) into `GTD/Items/` by pasting the repo's `import-notion.md` prompt: it surveys the export, proposes a status/tag/field map, then writes. A capture operation — the thinking happens afterwards at triage."
3. **`README.md`** — if the vault has an `## LLM-GTD` section, add a line noting that `import-notion.md` brings a Notion export or CSV in.
4. **No item notes are touched**, no `updated` dates move, and `GTD/Attachments/` is not created until an import actually needs it.

### v5 → v6 — new kanban plugin (`Base Board`), and the board file stops bloating

The board moves from `kanban-bases-view` to `Base Board` (`mderazon/obsidian-base-board`), which is actively maintained, renders incrementally, colors tags, and — the reason this is urgent — stores manual card order as a `kanban_order` property **in each note** instead of as a list of note paths inside `Board.base`.

Under the old plugin, any kanban view without a `groupBy` fell back to grouping by `file.file` and wrote *every note path in the vault* into `columnOrders`. On a 1000-item vault that produced an 88 KB, 1500-line `Board.base` that the plugin re-parsed and re-serialized on every interaction — the direct cause of the board being slow. This migration removes that.

**Do the manual step FIRST.** Until `Base Board` is installed, a `type: kanban` view renders as an unknown-view error. If the user hasn't installed it yet, report the manual step and stop — do not rewrite `Board.base` and leave them with a broken board.

1. **`GTD/Board.base`** — rewrite the **kanban view** (the one named `Board`):
   - `type: kanban-view` → `type: kanban`
   - `groupByProperty: note.status` → a `groupBy:` block with `property: status` (**bare**, no `note.` prefix) and `direction: ASC`
   - `columnOrders: { note.status: [...] }` → `boardColumns:` as a **flat list** of the same six values in the same order: `inbox, focus, next, someday, waiting, done`
   - `order:` → **`file.name` only**. Delete `- tags`: `Base Board` renders tags as their own colored pills regardless of `order:`, so leaving it listed prints every tag twice. `file.name` is not drawn as a chip and must be present — the plugin re-inserts it on every render and rewrites the file if it's missing.
   - `quickAddFolder: GTD/Items` → `newItemFolder: GTD/Items`, and add `newItemTemplate: Templates/GTD Item.md` plus a `newItemProperties:` block setting `status: inbox`, so cards created on the board get the schema frontmatter.
   - Delete `cardOrders:` and any `columnColors:` block keyed by property (`columnColors: { note.status: {} }`). `Base Board`'s own `columnColors:` is a flat name→color map that it writes itself; don't hand-author it.
2. **`GTD/Board.base` — strip the bloat.** Delete every `columnOrders:` block anywhere in the file, in particular any `file.file:` list of `GTD/Items/...` note paths. These are dead config from the old plugin and can be thousands of lines. Then check the `Inbox` and `Stale` views: if either has `type: kanban-view`, set it back to `type: table` (that drift is what generated the path lists) and delete any `columnOrders`/`cardOrders` under it. Leave their `filters:`, `order:` and `sort:` blocks alone — table views keep `file.name` in `order:`. Report the before/after line count of the file.
3. **Item + archive notes** — nothing to change, but from now on a `kanban_order:` key may appear in any note's frontmatter. It is the plugin's, not ours: never add, reorder, normalize, or strip it, and don't bump `updated` because of it.
4. **`.obsidian/snippets/gtd-kanban.css`** — now inert: it targets `.obk-card-property-label`, a class only the old plugin emitted, and the new board draws no property labels to hide. **Do not delete it and do not touch `.obsidian/`** — just tell the user it does nothing now and they can remove it and its `enabledCssSnippets` entry themselves if they want. v6 restores the rule that llm-gtd writes nothing outside `GTD/`, `Templates/GTD Item.md`, `clipper/` and `.claude/skills/`.
5. **`CLAUDE.md`** — in the Layout block change the `GTD/Board.base` comment to say `Base Board plugin` and delete the `.obsidian/snippets/gtd-kanban.css` line, replacing it with a note that nothing is written outside those paths; after the item-schema YAML add a paragraph that `kanban_order` may appear, belongs to the plugin, and must be left exactly as found; restore rule 6 to forbid `.obsidian/` writes outright (no snippet exception, including during `/gtd-update`); and amend rule 7's "no extra keys" to except the plugin's `kanban_order`.
6. **`README.md`** — if the vault has an `## LLM-GTD` section, replace any mention of `kanban-bases-view` or the `gtd-kanban` CSS snippet with `Base Board`, and note that card order within a column is stored per note in `kanban_order`.

Manual steps to REPORT to the user (these live in Obsidian's plugin UI and can't be scripted — tell the user, don't attempt them):

- **Install the new plugin:** Settings → Community plugins → Browse → search **Base Board** → Install, then enable it. Needs Obsidian **1.10.2 or newer** (Settings → About shows the version). Do this before the board is rewritten.
- **Retire the old one:** once the board renders, `kanban-bases-view` can be disabled and uninstalled. Nothing in llm-gtd uses it after v6.
- **Optional:** column colors and per-column WIP limits are on the board's own right-click menu; tag colors are on a tag chip's context menu. These are stored in `Board.base` by the plugin.

### v6 → v7 — newest items at the top of every column

`Base Board` ignores the Bases `sort:` setting on a kanban view: it orders cards by the `kanban_order` property alone — dragged order first, then oldest-created — and its author has declined to make that configurable. v6 treated `kanban_order` as untouchable plugin state, which left every column stuck oldest-first with nothing the user could set to change it.

v7 takes ownership of the *initial* value instead. An item is created carrying minus its creation timestamp in milliseconds, and since the plugin sorts that ascending, the newest item sits at the top of its column. Dragging still wins: the first drag inside a column converts that column to the plugin's own string keys, preserving what's on screen. Numbers sort before strings, so later captures still arrive above hand-arranged cards.

1. **`Templates/GTD Item.md`** — add `kanban_order: <% -1 * Number(tp.date.now("x")) %>` as the last frontmatter line.
2. **`clipper/gtd-clipper-template.json`** — add `{ "name": "kanban_order", "value": "{{date|date:\"x\"|calc:\"*-1\"}}", "type": "number" }` to `properties`. The type must be `number`. Tell the user this file has to be re-imported into the Web Clipper extension by hand — editing the copy in the vault changes nothing on its own.
3. **`GTD/Board.base`** — in the kanban view (the one named `Board`), add `newCardsToTop: true` alongside `newItemProperties:`. Without it the `+` button — which writes its own `kanban_order` over whatever the template produced — drops new cards at the bottom. If that view has acquired a `sort:` block, delete it: it has never had any effect on a board and only misleads. Leave the table views' `sort:` blocks alone.
4. **Item notes** — for every note in `GTD/Items/` with **no** `kanban_order` key, add one set to minus the note's file-creation time in milliseconds (a note created 2026-08-13 12:00 UTC → `kanban_order: -1786622400000`). Notes that already have a value — a number, or one of the plugin's string keys — are left exactly as found. Do **not** bump `updated` on any of them: this is board bookkeeping, not a content change. `GTD/Archive/` is not on the board, so skip it. Report how many notes were stamped and how many were left alone.
5. **`.claude/skills/gtd-triage/SKILL.md`** — in the apply step, add `kanban_order` to the frontmatter backfill: if the key is absent set it to minus the note's file-creation time in milliseconds; never modify one that exists.
6. **`CLAUDE.md`** — add `kanban_order` to the item-schema YAML block; replace the "not yours to manage" paragraph with the write-once rule (born as minus the creation timestamp in ms, sorts newest first, the plugin rewrites a whole column into string keys on the first drag, never re-stamp an existing value, never bump `updated` for it); and amend rule 7 so `kanban_order` reads as stamped-at-creation and otherwise preserved.
7. **`README.md`** — if the vault has an `## LLM-GTD` section, note that board columns show newest first automatically, that the Bases "Sort" setting does nothing on the board, and that dragging a card overrides the automatic order for the cards present at that moment.

Manual step to REPORT to the user (only if they use the web clipper — it lives in the browser extension and can't be scripted):

- **Re-import the clipper template:** Web Clipper extension → Settings → Templates → import `clipper/gtd-clipper-template.json` again (or add the `kanban_order` property to the existing template by hand). Until then, clipped items keep arriving without a sort key and land at the bottom of the inbox column until the next `/gtd-triage` backfills them.

### v7 → v8 — projects: one outcome, one next step

Outcomes that need many actions ("buy a flat", "renovate the kitchen", "plan the holiday", "quit smoking") had nowhere to live. Written as a single item they never started, because the card named a result instead of an action. Broken into cards by hand they buried the board — twenty obligations where there should be one. Both failures hit hardest for the people this system is for.

v8 adds a home for the plan that is deliberately **not** the board: `GTD/Projects/`, one note per outcome, with the steps as a checklist and only the active step promoted to a real item. The new `/gtd-project` skill plans a project (`/gtd-project renovate the kitchen`) and, with no argument, sweeps every active project and promotes the next step of any that has room.

Nothing existing changes. No item frontmatter is rewritten, no `updated` date on an item moves, `GTD/Board.base` is untouched (projects live outside `GTD/Items/`, so the board's filter already excludes them), the Templater template and the clipper template are untouched — so there is **no clipper re-import and no manual step** in this migration.

1. **`GTD/Projects/`** — create the folder.
2. **`.claude/skills/gtd-project/SKILL.md`** — create it with the `gtd-project` skill, **verbatim**. Its full text is not repeated here: it is section 9 of `install.md`, and the `## The /gtd-project skill` section of the canonical `update.md` — the file `CANONICAL_SOURCE` points at, which the self-check has already read by this point. Take it from there. If the canonical source could not be read on this run, apply nothing for v8 and say so: a whole new skill file cannot be reconstructed from a changelog entry, and half a v8 is worse than none. If the path already exists, STOP and report the collision instead of overwriting.
3. **`GTD/Log.md`** — add `[project]` to the `Ops:` line in the header.
4. **`CLAUDE.md`** — add `GTD/Projects/     # one note per project — the plan for a multi-step outcome, never on the board` to the Layout block; add an optional `project:` key to the item-schema YAML with a note that it appears only on a project step and that neither the template nor the clipper writes it; add a `## Projects` section holding the project-note frontmatter (`status: active|someday|waiting|done` — projects have their own vocabulary because they are never on the board — plus `wip: 1`, `outcome:`, and no `kanban_order`), the `## Outcome` / `## Steps` / `## Notes` body shape with an example checklist, the physical-action-plus-estimate rule for step text, the three anti-drift rules (the checklist is the plan and only a promoted step becomes an item; a checklist line is never deleted; wikilinks are name-only so archiving an item doesn't break them), and the note that a done project stays in `GTD/Projects/` and is never archived; add a **project** bullet to Operations; widen rule 1 to cover project notes; and amend rule 7 so `project`, `wip` and `outcome` read as part of the schema rather than stray keys.
5. **`README.md`** — if the vault has an `## LLM-GTD` section, add a line for `/gtd-project`: projects live in `GTD/Projects/` and never appear as cards, only the active step does, and running `/gtd-project` with no argument advances every project that has room.
6. **No item notes are touched.** Only the `Schema version:` marker, the two new files, and the two docs change.

### v8 → v9 — a project that stalls gets surfaced, not forgotten

v8 gave every project exactly one visible step. The failure mode that creates is silent: the step goes cold, the card stays quiet, nothing is overdue, and the project simply stops existing. No signal fires, because the system is working as designed. That silence is precisely what this system exists to prevent, so v9 teaches `/gtd-review` to look for it.

Movement is **derived, never stored** — no new frontmatter key, no backfill, nothing that can drift. A project last moved on the latest of three dates already on disk: the most recent `✅ YYYY-MM-DD` in its `## Steps` checklist, the `updated` of its live step item(s), and its own `created`.

1. **`.claude/skills/gtd-review/SKILL.md`** — add a **Stalled projects** check as the new check **1** and renumber the existing eight to 2–9. The check: for each `GTD/Projects/` note with `status: active`, derive the last-moved date as above; stalled at **14 days** of no movement, or **30 days** for a project already at `status: waiting` (blocked is not a permanent state); `someday` projects are skipped. Stalled projects are reported **first**, one line each — project, days since it moved, the step it is stuck on — with the single question *what is blocking it?* and **exactly one** proposed exit out of four: needs a sweep (`/gtd-project` promotes the next step; the review never promotes), the step is too big (offer to split it into two checklist lines), blocked on another party (`status: waiting` with who and since when), or over 60 days with no exit fitting (ask outright: `someday`, or `done` with a `Cancelled:` line). Proposing all four per project is what turns a review into another pile of decisions, so propose one and say why. A step item of a *stalled* project is reported under its project and not again in checks 3–5; when the project is moving and only one step is cold, that item is reported by its own check and the project is left alone. Also: widen the skill's opening line and its `Read all notes` instruction to cover `GTD/Projects/` alongside `GTD/Items/`, add stalled projects to the `description:`, and add active/stalled project counts to the health line at the top of the report (Output step 1).
2. **`CLAUDE.md`** — extend the **review** operation bullet so it mentions spotting stalled projects alongside stale items.
3. **No item and no project notes are touched.** Only the `Schema version:` marker and those two files change — and nothing is written outside `GTD/`, `Templates/GTD Item.md`, `clipper/` and `.claude/skills/`.

### v9 → v10 — migrations stop paraphrasing the skills they edit

A migration that *edits* a skill used to describe the edit in prose — "add a check that derives the last-moved date" — and the agent applying it wrote that check in its own words. The result was correct but not the canonical text, and the damage compounds: v10's instructions land on v9's paraphrase and get paraphrased again, from a base that already drifted. After a few rounds the skill in a vault and the skill in the repo are two different documents, and nothing can tell a harmless rewording from a rule that quietly went missing.

v8 already solved this for a *new* skill: `/gtd-project` couldn't be described, so the canonical source prints it in full and the migration copies it verbatim. v10 extends that to edits. From here on the canonical `update.md` prints the current text of **every** skill, and a migration that changes one says "overwrite it verbatim from that section" instead of describing the change. v4 set the precedent for a whole-file overwrite; this makes it the rule.

Like v4, this migration touches no vault data. Its only job is to replace two skill files with their canonical text, which heals whatever paraphrasing earlier migrations left behind.

1. **`.claude/skills/gtd-triage/SKILL.md`** — overwrite it, verbatim, with the `## The /gtd-triage skill` section of the canonical `update.md` (the file `CANONICAL_SOURCE` points at, already read by the self-check). Report the line count before and after.
2. **`.claude/skills/gtd-review/SKILL.md`** — the same, from the `## The /gtd-review skill` section.
3. **Before overwriting either, check for content that is *not* in the canonical text** — a note someone added to their own copy. If you find any, show it and ask before dropping it; otherwise replace the file without asking. Whitespace and wording differences are exactly what this migration exists to remove, so don't ask about those.
4. **If the canonical source could not be read on this run, apply nothing for v10** and say so. There is no way to reconstruct a canonical text from a changelog entry, which is the whole point of the change.
5. **Nothing else.** No item notes, no project notes, no frontmatter, no board, no template, no clipper, no `CLAUDE.md` schema edits, and no `updated` date moves anywhere. Only the `Schema version:` marker and those two files change.

### v10 → v11 — the agent writes as the human, not to them

Text the agent put into notes read in someone else's voice. The clearest case was task titles: they came out as orders addressed to the reader, so a Polish board said "Zadzwoń do banku" ("call the bank!") where a person's own list says "Zadzwonić do banku". The notes in this vault are the human's own notes, so v11 adds one rule for every language: whatever the agent writes into a note reads as if the human wrote it for themselves — their language, their voice, never addressed to them.

The rule covers text written from now on. Existing notes are **not** rewritten or renamed: a rename breaks the `→ [[...]]` links in project checklists, and text the human typed is theirs.

1. **`.claude/skills/gtd-triage/SKILL.md`** — overwrite it, verbatim, with the `## The /gtd-triage skill` section of the canonical `update.md` (the file `CANONICAL_SOURCE` points at, already read by the self-check). Report the line count before and after.
2. **`.claude/skills/gtd-project/SKILL.md`** — the same, from the `## The /gtd-project skill` section.
3. **Before overwriting either, check for content that is *not* in the canonical text** — a note someone added to their own copy. If you find any, show it and ask before dropping it; otherwise replace the file without asking.
4. **`CLAUDE.md`** — append this to the end of `## Rules for the agent`, word for word, as rule 8:

   > 8. **Write as the human.** Everything you put into a note — a title, a project step, a summary, a line of body text — reads as if the human wrote it for themselves: in their language, in their voice, never addressed to them. A task is named the way a person writes it on their own list, not as an order to a reader; where a language has a distinct form for that, use it (Polish "Zadzwonić do banku", not "Zadzwoń do banku"; German "Bank anrufen", not "Ruf die Bank an"). In English the bare verb ("Call the bank") already is that form. The rule covers what you write, not what the human already wrote: never rewrite their text only to change its form. Your replies in the conversation are still addressed to the human.

5. **If the canonical source could not be read on this run, apply nothing for v11** and say so. Steps 1 and 2 need the canonical text, and skills that point at a rule 8 that isn't there are worse than no v11.
6. **Nothing else.** No item notes, no project notes, no renames, no board, no template, no clipper, and no `updated` date moves anywhere. Only the `Schema version:` marker, those two skill files and `CLAUDE.md` change.

### v11 → v12 — replies in the human's language, and every proposal numbered

Two frictions came from answering a proposal. Its rows had nothing to point at, so excepting one meant quoting it back — a triage row that grouped five camera listings had to be pasted into the reply just to say "leave these". And rule 8 fixed the language of the *notes* but not of the conversation, so a vault kept in Polish got its review in English. v12 adds rule 9: replies use the language the human writes in, and every proposal numbers its rows so the answer can be "#4 — leave it".

1. **`.claude/skills/gtd-triage/SKILL.md`** — overwrite it, verbatim, with the `## The /gtd-triage skill` section of the canonical `update.md` (the file `CANONICAL_SOURCE` points at, already read by the self-check). Report the line count before and after.
2. **`.claude/skills/gtd-review/SKILL.md`** — the same, from the `## The /gtd-review skill` section.
3. **`.claude/skills/gtd-project/SKILL.md`** — the same, from the `## The /gtd-project skill` section.
4. **Before overwriting any of them, check for content that is *not* in the canonical text** — a note someone added to their own copy. If you find any, show it and ask before dropping it; otherwise replace the file without asking.
5. **`CLAUDE.md`** — append this to the end of `## Rules for the agent`, word for word, as rule 9:

   > 9. **Answer in the human's language, and number what you propose.** Your replies in the conversation — reports, questions, proposals — are in the language the human writes to you in; their own messages decide, not the language of this file or of the skills. Every proposal that waits for their confirmation numbers its rows `#1`, `#2`, … in one sequence across the whole proposal, so they can answer "all except #4" or "#7 → someday" without quoting a row back.

6. **If the canonical source could not be read on this run, apply nothing for v12** and say so. Steps 1–3 need the canonical text, and skills that point at a rule 9 that isn't there are worse than no v12.
7. **Nothing else.** No item notes, no project notes, no renames, no board, no template, no clipper, and no `updated` date moves anywhere. Only the `Schema version:` marker, those three skill files and `CLAUDE.md` change.

### v12 → v13 — Pocket: a separate shelf for what's worth keeping

GTD was the only place anything could live, so an article that was read and worth keeping had two bad options: stay on the board as a card that is never really done, or go to `done` and disappear into `GTD/Archive/`. v13 adds **Pocket** — a second board, independent of GTD, for content to keep: its own folder, frontmatter and tag vocabulary, with one column per category instead of per status. A done item worth keeping *moves* there. The new `/gtd-pocket` skill does the move, and `/gtd-triage` and `/gtd-review` now propose it. A second new skill, `/gtd-pocket-import <folder>`, reviews an existing folder of notes with the human and moves the ones worth keeping.

The migration only adds. No item or project note is touched, no `updated` date moves, and `GTD/Board.base`, `Templates/GTD Item.md` and the GTD clipper template stay as they are.

Every new text below is printed in full in the canonical `update.md` — the file `CANONICAL_SOURCE` points at, already read by the self-check — and in `install.md`. Take it from there, verbatim. **If the canonical source could not be read on this run, apply nothing for v13** and say so: new files cannot be reconstructed from a changelog entry, and half a Pocket is worse than none.

1. **`Pocket/Notes/`** — create the folder.
2. **`Pocket/Board.base`**, **`Templates/Pocket Note.md`**, **`clipper/pocket-clipper-template.json`** — create each verbatim from the `## The Pocket files` section of the canonical `update.md`. One sanctioned deviation: if the human writes to you in a language other than English, name the four starter categories in `Pocket/Board.base` in that language (lowercase, kebab-case). If any of these paths already exists, STOP and report the collision instead of overwriting.
3. **`.claude/skills/gtd-pocket/SKILL.md`** and **`.claude/skills/gtd-pocket-import/SKILL.md`** — create each verbatim from its `## The /gtd-pocket skill` / `## The /gtd-pocket-import skill` section. If either path already exists, STOP and report the collision.
4. **`.claude/skills/gtd-triage/SKILL.md`** and **`.claude/skills/gtd-review/SKILL.md`** — overwrite each, verbatim, with its `## The /gtd-triage skill` / `## The /gtd-review skill` section. Before overwriting, check for content that is *not* in the canonical text — a note someone added to their own copy. If you find any, show it and ask before dropping it; otherwise replace the file without asking. Report the line counts before and after.
5. **`CLAUDE.md`** — make exactly the edits listed under **CLAUDE.md edits for v13** in the `## The Pocket files` section: the Layout block, the new `## Pocket` section, three Operations bullets and rules 1, 5, 6 and 7, each replaced word for word.
6. **`GTD/Log.md`** — add `[pocket]` to the `Ops:` line in the header, after `[project]`.
7. **`README.md`** — if the vault has an `## LLM-GTD` section, add a short paragraph: Pocket is a separate board (`Pocket/Board.base`, one column per category) for content worth keeping once its task is done; `/gtd-pocket` moves a done item there with a category and tags, and with no argument files Pocket's unsorted notes and suggests done items to keep; `clipper/pocket-clipper-template.json` clips straight into Pocket; `/gtd-pocket-import <folder>` reviews an existing folder with the human and moves the notes worth keeping.
8. **Nothing else.** Nothing is written outside `GTD/`, `Pocket/`, `Templates/Pocket Note.md`, `clipper/`, `.claude/skills/`, `CLAUDE.md` and `README.md`. The migration imports nothing — `/gtd-pocket-import` only runs when the human asks for it.

Manual step to REPORT to the user (only if they want to clip straight into Pocket — the extension can't be scripted):

- **Import the Pocket clipper template:** Web Clipper extension → Settings → Templates → import `clipper/pocket-clipper-template.json`. The existing `GTD Inbox` template stays as it is.

### v13 → v14 — triage in batches of 10

A full inbox made `/gtd-triage` propose everything at once: one table of a hundred rows or more, each waiting for a decision. A list that long is where triage stops getting done. v14 caps a proposal at 10 items, oldest first. Each batch is proposed, applied and logged on its own, then the skill asks before starting the next. Stopping after any batch loses nothing — the rest stay in the inbox for the next run. `/gtd-triage 20` sets another batch size for one run.

1. **`.claude/skills/gtd-triage/SKILL.md`** — overwrite it, verbatim, with the `## The /gtd-triage skill` section of the canonical `update.md` (the file `CANONICAL_SOURCE` points at, already read by the self-check). Report the line count before and after.
2. **Before overwriting, check for content that is *not* in the canonical text** — a note someone added to their own copy. If you find any, show it and ask before dropping it; otherwise replace the file without asking.
3. **If the canonical source could not be read on this run, apply nothing for v14** and say so. A changelog entry cannot rebuild the canonical text.
4. **Nothing else.** No item notes, no project notes, no board, no template, no clipper, no `CLAUDE.md` edits beyond the marker, and no `updated` date moves anywhere. Only the `Schema version:` marker and that one skill file change.
