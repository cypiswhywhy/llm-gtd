# 0003. Draw the boards with Base Board

- **Status**: Accepted
- **Date**: 2026-08-10

## Context

The first board used the `kanban-bases-view` plugin. It stored card order inside `Board.base` and, for some views, wrote every note path into that file. On a 1000-item vault the file reached 88 KB and the board was slow.

`Base Board` stores order in each note as `kanban_order`, colors tags and is actively maintained. It ignores the Bases `sort:` setting, though, and its author [declined to add sorting by a field](https://github.com/mderazon/obsidian-base-board/issues/38). Columns showed the oldest card first.

## Decision

Use `Base Board` (v6). To get the newest card first, stamp each new item's `kanban_order` with minus its creation time in milliseconds (v7).

## Consequences

- `Board.base` stays small, and no CSS snippet is needed.
- Every way of creating an item has to write the stamp.
- After creation the value belongs to the plugin: no skill may change it.
- The boards depend on the plugin's view name. Obsidian 1.14 took `kanban` for itself, which forced the move to `base-board` in v16.
