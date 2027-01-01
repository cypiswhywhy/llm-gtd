# Projects

A project is a goal that needs more than one action, like "buy a flat". `/gtd:project` turns it into small steps and puts only the next one on the board.

![A project note: an outcome, then a checklist of small steps with time estimates, the first one ticked off](../assets/project.png)

## Start a project

```
/gtd:project I want to have a tattoo
```

1. Claude asks how you will know it is finished.
2. It proposes 5–12 steps, each doable in one sitting, with a time estimate.
3. You confirm, cut or reorder.

The plan becomes a note in `GTD/Projects/`. The first step becomes a card in `next`.

To change the plan later, run the same command with the project's name. Finished steps stay as they are.

## Move projects forward

Drag a finished step to `done`, then run it with no argument:

```
/gtd:project
```

It ticks off finished steps and proposes the next one for every active project.

To allow two steps at once, set `wip: 2` in the project note. Do this only when they really run side by side.

## Get a stalled project moving

After 14 quiet days, [`/gtd:review`](review.md) names the stuck step and proposes one way out:

| What it sees | It proposes |
|---|---|
| The step is done, others remain | run `/gtd:project` |
| The step was never touched | split it into two smaller ones |
| Someone else is holding it up | set the project to `waiting` |
| Over 60 quiet days, nothing else fits | `someday`, or cancel it |

## How it works

```mermaid
flowchart LR
  plan["Checklist in GTD/Projects/"] -- "promote the next step" --> card["Item in GTD/Items/, status next"]
  card -- "dragged to done" --> sweep["/gtd:project"]
  sweep -- "tick the line, add the date" --> plan
```

Only the active step is an item; the reason is [ADR 0004](../internals/adrs/0004-one-visible-step-per-project.md). The board shows `GTD/Items/` only, so projects stay off it without a filter or a `type` field.

**Rules that keep the checklist and the cards in step:**

- A checklist line is never deleted. Finished is `- [x]` with `✅ date`; abandoned is struck through, with a reason.
- Links to items use the name only, `[[Call 3 studios]]`, so they survive the move to `GTD/Archive/`.
- A done project stays in `GTD/Projects/`. The archive is for items.
- Project notes have no `kanban_order`.

**When a project last moved is computed, never stored.** It is the newest of: the last `✅` date, the `updated` date of its live step, and the project's `created` date. A stored date that some path forgets to write is worse than none.

Review never promotes a step itself. That belongs to [`/gtd:project`](../../plugins/gtd/skills/project/SKILL.md).
