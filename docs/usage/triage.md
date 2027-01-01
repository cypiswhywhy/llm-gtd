# Triage the inbox

`/gtd:triage` empties the inbox with you: Claude proposes a column and tags for each item, and you say yes or name the exceptions.

## Run it

In Claude Code, in the vault folder:

```
/gtd:triage
```

It takes the 10 oldest inbox items and shows one numbered table. Answer like this:

```
all except #4, and #7 to someday
```

Nothing is written before your answer. Then it asks whether to go on with the next 10. Stopping loses nothing, because each finished batch is already saved. For a bigger batch, run `/gtd:triage 20`.

## What it does to each item

- **Summarizes a link**: if the note has a web address and no real text, it reads the page and adds 2–4 sentences.
- **Suggests tags**, reusing the ones you already have.
- **Suggests a column**, or moving the note to [Pocket](pocket.md) if it is only worth keeping.
- **Suggests a clearer name** when the title isn't an action.
- **Fills in missing fields**, such as the creation date of a hand-made note.

It warns you when `focus` would go above 5 items.

## When it goes wrong

**A link couldn't be read.** The item is still triaged, without a summary.

**Renamed items go back to `inbox`.** The vault has old templates: see [cards jump back to `inbox`](board.md#cards-jump-back-to-inbox).

## How it works

The skill is [`skills/triage/SKILL.md`](../../plugins/gtd/skills/triage/SKILL.md). It rebuilds the tag list before each batch, so a tag added in one batch is reused in the next. The batch limit exists because a full inbox once produced tables of over 100 rows.
