# Note fields

The fields at the top of each note, and the log format. The full rules Claude follows are in the [vault's `CLAUDE.md`](../../plugins/gtd/vault/CLAUDE.md).

## Items: `GTD/Items/`, `GTD/Archive/`

| Field | Value |
|---|---|
| `status` | `inbox`, `focus`, `next`, `someday`, `waiting` or `done` ([meanings](../usage/board.md#pick-the-right-column)) |
| `tags` | lowercase, words joined with `-` |
| `created` | `YYYY-MM-DD` |
| `updated` | `YYYY-MM-DD`, changed with every real edit |
| `source` | web address of a clip, or empty |
| `project` | `"[[Project name]]"`, only on a step of a project |
| `kanban_order` | [card order](../usage/board.md#card-order); leave it alone |

## Projects: `GTD/Projects/`

| Field | Value |
|---|---|
| `status` | `active`, `someday`, `waiting` or `done` |
| `tags`, `created`, `updated` | as on items |
| `wip` | how many steps may be on the board at once, default 1 |
| `outcome` | one sentence: how you know it is finished |

## Pocket notes: `Pocket/Notes/`

| Field | Value |
|---|---|
| `category` | the board column: one value, or empty while unsorted |
| `tags` | Pocket's own set, never mixed with GTD tags |
| `created`, `updated`, `source`, `kanban_order` | as on items |

A note from `/gtd:pocket-import` also keeps the fields it came with, except `status`.

## Log: `GTD/Log.md`

One line per action, newest at the bottom: `YYYY-MM-DD HH:MM [op] message`.

| `op` | Written by |
|---|---|
| `capture` | install, for the first line |
| `triage`, `review`, `project`, `pocket` | the command of that name; `pocket` also by triage, review and `/gtd:pocket-import` |
| `archive` | review, per archived item |
| `import` | the [Notion import](../usage/import-notion.md) |
| `migrate` | `/gtd:update`, per version |
| `fix` | any command that restored fields Templater had rewritten, and `/gtd:update` |
