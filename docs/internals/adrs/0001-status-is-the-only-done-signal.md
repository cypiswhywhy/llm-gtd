# 0001. `status` is the only done signal

- **Status**: Accepted
- **Date**: 2026-07-21

## Context

Items had a `done: false` checkbox field beside `status`. The board plugin couldn't tie that checkbox to a column, so ticking it never moved the card. The two fields drifted apart.

Keeping both needed a sync check in every review. Dropping one needed a migration (v1 → v2).

## Decision

An item is done when `status: done`, and nothing else says so. The `done` field is removed from notes, the template, the board and the clipper.

## Consequences

- Dragging a card to `done` is the whole act of finishing it.
- There is no checkbox on a card.
- No other field may mean "finished", including on projects.
