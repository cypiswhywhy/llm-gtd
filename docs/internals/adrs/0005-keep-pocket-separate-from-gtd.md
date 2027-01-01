# 0005. Keep Pocket separate from GTD

- **Status**: Accepted
- **Date**: 2026-09-19

## Context

Some finished items hold something the user could want again: an article, a recipe, the holiday places not chosen. In the archive they are hard to find. On the GTD board they mix things to keep with things to do.

## Decision

Pocket gets its own folder, board, fields and tags. Its columns are categories, and its notes have no `status`. A done item is moved there, not copied, and never moves back.

## Consequences

- The GTD board holds only things to do.
- There are two tag vocabularies, and every skill must read the right one.
- Acting on a Pocket note again takes a new item that links to it.
- New categories need no setup, because the board adds their columns itself.
