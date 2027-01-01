# Weekly review

`/gtd:review` looks for what got stuck and proposes one fix for each. Run it once a week.

## Run it

```
/gtd:review
```

You get one numbered report. Say yes, or name the exceptions: `all except #3`. Nothing changes before that.

## What it looks for

| Check | Flagged when | It proposes |
|---|---|---|
| Stalled project | no movement for 14 days; 30 if the project is `waiting` | [one way out](projects.md#get-a-stalled-project-moving) |
| Inbox backlog | in `inbox` over 3 days | run [`/gtd:triage`](triage.md) |
| Stale `focus` | untouched over 7 days | `next`, `waiting` or `someday` |
| Stale `waiting` | untouched over 14 days | follow up, or unblock it |
| Old `next` | untouched over 30 days | `focus` or `someday` |
| `someday` | the 5 oldest, every time | do it next, or close it |
| Old `done` | over 30 days | move to `GTD/Archive/` |
| Worth keeping | a done item you could want again | move to [Pocket](pocket.md) |
| Hygiene | no tags, near-duplicate titles, wrong fields | a fix |

It ends with the 1–3 things that most need you this week.

Between reviews, the **Stale** view of `GTD/Board.base` lists the stale items by the same limits.

## How it works

The skill is [`skills/review/SKILL.md`](../../plugins/gtd/skills/review/SKILL.md). Items are judged by their `updated` date; projects by [a date worked out on the spot](projects.md#how-it-works).

The limits for items are also in the Stale view's filters in `GTD/Board.base`. Change both together.

An item that is a step of a stalled project is reported once, under its project.
