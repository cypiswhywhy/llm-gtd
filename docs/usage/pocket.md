# Pocket

GTD is for things to do; Pocket is for things to keep: an article, a recipe, a tool. It is a separate board, `Pocket/Board.base`, where the columns are categories.

## Keep something you finished

Drag its card to `done`, then name it:

```
/gtd:pocket the sourdough article
```

Claude proposes a category and tags, and moves the note once you say yes.

## Tidy Pocket

```
/gtd:pocket
```

With no argument it files the unsorted notes and lists done items you might want again. [Triage](triage.md) and [review](review.md) suggest moves to Pocket too.

To save a page there directly, use the `Pocket` [clipper template](web-clipper.md).

## Bring in a folder of saved articles

```
/gtd:pocket-import Reading
```

It goes through the folder with you, 20 notes at a time, and moves only the notes you confirm. The rest stay untouched. Run it again to continue where you stopped.

Images and PDFs are never moved. Before you confirm, it warns you about notes that others link to by folder path, since moving those breaks the link.

## Add a category

Use the new name when you answer a proposal, or type it into a note's `category` field. Its column appears at the right-hand end of the board; drag it where you want it.

## When it goes wrong

**Cards added with `+` lack dates and tags.** Add the `Pocket/Notes` row in [Templater](install.md#install-it-in-a-vault).

**A note of the same name is already in Pocket.** Nothing is overwritten; Claude proposes another name.

## How it works

Pocket shares nothing with GTD except the log; [ADR 0005](../internals/adrs/0005-keep-pocket-separate-from-gtd.md) says why. Its notes have a `category` and no `status`, and its tags are a separate vocabulary.

Moving an item:

1. Only a `done` item moves. If it isn't done, the proposal marks it done first.
2. The file is moved with `mv`, never copied. Nothing moves back.
3. `status` and `project` are dropped, `created` and `source` kept, `category` and `tags` set fresh.
4. `kanban_order` is stamped again, because it is a new card on a new board.

The first column, `(No value)`, is the unsorted pile: `""` in the board's `boardColumns`. `Base Board` adds a column for any category it finds, so a new one never needs an edit to `Pocket/Board.base`.

Being done is not a reason to keep something. The sweep proposes an item only for lasting content, or as a runner-up in a choice that comes up again, like holiday places.

The skills are [`pocket`](../../plugins/gtd/skills/pocket/SKILL.md) and [`pocket-import`](../../plugins/gtd/skills/pocket-import/SKILL.md).
