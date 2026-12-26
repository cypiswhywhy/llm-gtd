---
name: gtd-triage
description: Process the GTD inbox — enrich, tag, and route items to kanban columns. Use when the user wants to clear or triage their inbox, or asks "what's in my inbox".
---

# GTD inbox triage

Process every item with `status: inbox` in `GTD/Items/`. Follow the schema and rules in the vault's `CLAUDE.md`.

## Steps

1. **Collect.** Read frontmatter of all notes in `GTD/Items/`; select those with `status: inbox`, oldest `created` first. Some hand-made notes may lack `created` or `source` — for ordering, treat a missing `created` as the note's file-creation date. If none: say the inbox is empty and stop.

2. **Build the tag vocabulary.** Gather all `tags` used across `GTD/Items/` and `GTD/Archive/` so suggestions reuse existing tags.

3. **Enrich each item:**
   - If `source` has a URL and the body is empty or just a raw clip: fetch the URL and write a 2–4 sentence summary into the body, in the human's own voice (rule 8 in `CLAUDE.md`); keep any existing user text above it and put the summary under a `## Summary` heading. If the fetch fails, note that and move on — never block the batch.
   - Suggest tags from the vocabulary (new tag only if nothing fits). A row proposed `→ Pocket` takes its category and tags from the Pocket vocabulary instead (every `category` and `tags` value in `Pocket/Notes/`).
   - Propose a destination status using GTD clarification rules:
     - actionable and quick (~2 min) → suggest the user just does it now; otherwise `next`
     - actionable but the user is actively on it → `focus` (warn if Focus would exceed 5 items)
     - blocked on someone/something else → `waiting`
     - "maybe someday", no commitment → `someday`
     - pure reference with no action (e.g. an interesting read already skimmed) → propose `done` after distilling the useful part into the body, or keeping it as `someday` reading; if it is worth keeping for good, propose `→ Pocket` with a category and Pocket tags instead (the `## Pocket` section of `CLAUDE.md`)
   - If the title isn't action-oriented, propose a rename: a short verb phrase, worded the way the human would write it on their own list (rule 8 in `CLAUDE.md`).

4. **Propose the batch.** Present one table: `#` (rule 9 in `CLAUDE.md`), item, proposed status, proposed tags, rename (if any), one-line rationale — one item per row, so every item has its own number. Ask the user to confirm all / pick exceptions by number.

5. **Apply confirmed changes only.** A confirmed `→ Pocket` row is moved exactly as the `## Pocket` section of `CLAUDE.md` describes and skips the rest of this step. For every other row: update frontmatter (`status`, `tags`), rename files via `mv` when approved, bump `updated` to today, keep `created` untouched. Also backfill schema gaps on every processed item: if `created` is missing, set it to the note's file-creation date (fall back to today); if the `source` key is absent, add an empty `source:`; if `kanban_order` is absent, set it to minus the note's file-creation time in milliseconds (an item with no sort key sinks to the bottom of its column). Never change a `kanban_order` that is already there, whatever its value. This heals hand-made notes that bypassed the template.

6. **Log.** Append one line per processed item to `GTD/Log.md`: `YYYY-MM-DD HH:MM [triage] "<title>" → <status> (tags: ...)`, or `YYYY-MM-DD HH:MM [pocket] "<title>" → Pocket/<category> (tags: ...)` for a row moved to Pocket.

7. **Report.** Summarize what moved where, and mention anything the user should decide later.
