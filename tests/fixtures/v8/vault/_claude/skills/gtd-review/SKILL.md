---
name: gtd-review
description: GTD weekly review / lint pass — flag stale items, archive old done items, resurface someday items, spot duplicates. Use when the user asks for a review, weekly review, cleanup, or "what's rotting".
---

# GTD review (lint pass)

A maintenance sweep over `GTD/Items/`, in the spirit of llm-wiki's lint operation. Follow the schema and rules in the vault's `CLAUDE.md`. Report first; apply only what the user confirms.

## Checks

Read all notes in `GTD/Items/` and evaluate (thresholds by `updated`, relative to today):

1. **Inbox backlog** — items still `inbox` after 3 days → recommend running `/gtd-triage`.
2. **Stale focus** — `focus` untouched > 7 days → ask: still working on it? Suggest `next`, `waiting`, or `someday`.
3. **Stalled waiting** — `waiting` untouched > 14 days → suggest a follow-up action (ping the other party) or unblocking.
4. **Old next** — `next` untouched > 30 days → honesty check: promote to `focus` or demote to `someday`.
5. **Someday resurface** — pick up to 5 `someday` items (oldest `updated` first) and ask whether any should become `next` or be closed.
6. **Archive** — `status: done` with `updated` older than 30 days → move the file to `GTD/Archive/` (plain `mv`, keep the name).
7. **Hygiene** — items with no tags, near-duplicate titles, frontmatter that deviates from the schema in `CLAUDE.md`.
8. **Knowledge distillation** — for done items whose body holds lasting research (e.g. product comparisons, findings), offer to extract the essence into a permanent note outside `GTD/` (e.g. a `Wiki/` note) and link it from the item before it gets archived.

## Output

1. Present a **review report** grouped by check, with a proposed action per finding (skip empty checks). Focus/next/waiting counts at the top give the board's health at a glance.
2. Ask the user to confirm all / pick exceptions.
3. Apply confirmed changes: frontmatter edits, `mv` to Archive, bump `updated` on every touched note.
4. Append to `GTD/Log.md`: one `[review]` summary line plus one `[archive]` line per archived item.
5. Close with the 1–3 things that most need the user's attention this week.
