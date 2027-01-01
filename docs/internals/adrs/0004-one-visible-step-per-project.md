# 0004. Show one step per project

- **Status**: Accepted
- **Date**: 2026-09-11

## Context

Goals that need many actions had nowhere to live. As one card they never start, because the card names a result and not an action. Broken into twenty cards they bury the board, and everything looks equally urgent.

## Decision

A project is a note in `GTD/Projects/` with its plan as a checklist. Only the active step exists as an item. The limit is the project's `wip` field, 1 by default.

The limit is the point of the feature, not a cautious default to relax later.

## Consequences

- The board stays a list of things that can be done today.
- Projects need no board view, filter or `type` field, because they live outside `GTD/Items/`.
- The checklist and the items must be kept in step, which is `/gtd:project`'s job.
- One quiet card can hide a dead project, so the [review](../../usage/projects.md#get-a-stalled-project-moving) looks for stalled ones first.
