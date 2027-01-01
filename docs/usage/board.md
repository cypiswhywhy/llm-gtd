# The GTD board

`GTD/Board.base` shows every item as a card. Each card is a plain note in `GTD/Items/`, and its column is the note's `status`.

```mermaid
flowchart LR
  capture([You capture]) --> inbox
  inbox -- "/gtd:triage" --> focus & next & waiting & someday
  next --> focus
  waiting --> next
  someday --> next
  focus --> done
  done -- "after 30 days, /gtd:review" --> archive[("GTD/Archive")]
  done -- "worth keeping" --> pocket[("Pocket")]
```

![The GTD board in Obsidian: six columns from inbox to done, each card a short action with colored tags](../assets/board.png)

## Capture something

Any of these works. Don't sort it; [triage](triage.md) does that.

- Make a new note in `GTD/Items/`.
- Press `+` in a board column. The card stays in that column.
- Clip a web page with the [web clipper](web-clipper.md).

## Pick the right column

| Column | Meaning |
|---|---|
| `inbox` | not looked at yet |
| `focus` | doing it now; keep to 3–5 |
| `next` | up when `focus` has room |
| `someday` | worth keeping, no date |
| `waiting` | blocked on someone else |
| `done` | finished or cancelled |

Drag a card to change its status. To finish something, drag it to `done`.

## Change the order or the colors

- **Order:** the newest card is on top. Drag a card inside its column to order that column by hand; newer cards still arrive above.
- **Tag color:** right-click a tag on a card.
- **Column color and card limit:** right-click on the board.

The Bases "Sort" setting does nothing on this board.

## When it goes wrong

### Tags lost their colors, or columns stopped collapsing

Obsidian 1.14 added its own kanban view under the name `Base Board` used, so it draws your board instead.

1. Settings → Community plugins → update `Base Board` to 2.6.0 or newer.
2. [Update the plugin](update.md), then run `/gtd:update`.

### Cards jump back to `inbox`

Templates from before schema v17 overwrote the `status` of renamed notes and `+` cards.

1. [Update the plugin](update.md), then run `/gtd:update`. It replaces the templates and lists items to put back.
2. Check both [Templater rows](install.md#install-it-in-a-vault), since older installs lack the `Pocket/Notes` one.

## How it works

The board is one view in a `.base` file, drawn by the `Base Board` plugin. [ADR 0003](../internals/adrs/0003-draw-boards-with-base-board.md) says why that plugin, and [ADR 0001](../internals/adrs/0001-status-is-the-only-done-signal.md) why there is no `done` checkbox.

### Card order

`Base Board` ignores a kanban view's `sort:` and orders cards by the note's `kanban_order`: numbers ascending, then text, then empty. Ties go to the older file.

- Every new item is stamped with minus its creation time in milliseconds, so newest comes first.
- The `+` button writes its own value instead. `newCardsToTop: true` keeps those cards on top.
- The first drag inside a column rewrites that whole column as text keys. That is expected.
- After creation the value belongs to the plugin: never re-stamp it, and never bump `updated` for it.

The templates stamp it with `-1 * Number(tp.date.now("x"))`.

### Settings in `GTD/Board.base` that break easily

| Setting | Must be | Otherwise |
|---|---|---|
| Board view `type` | `base-board` | `kanban` is Obsidian's own view |
| Board view `order` | `file.name` only | `tags` prints every tag twice; without `file.name` the plugin rewrites the file |
| `groupBy.property` | `status`, not `note.status` | the plugin expects the bare name |
| `boardColumns` | a flat list | it is not keyed by property |
| The other views | `type: table`, with `file.name` in `order` | a kanban view without `groupBy` is what once filled the file with note paths |

The file also holds the user's own colors and collapsed columns, so a [migration](update.md#how-it-works) edits single lines and never replaces it.

### Templates

Templater runs a folder template on every note with an empty body that appears in the folder. That includes `+` cards and notes renamed with `mv`. It merges the result into the note, and the template's values win.

So both templates print only the keys a note lacks. They read the note through `tp.file.content`, because `tp.frontmatter` comes from a cache that can lag behind a new file. Printing any key unconditionally brings the "jumps back to `inbox`" bug back.

Obsidian itself copies nothing from them for a `+` card, because they hold a script and not a plain frontmatter block. Templater fills the card in.

As a second guard, every skill that creates, renames or moves a note re-reads it 5 seconds later and restores what changed.
