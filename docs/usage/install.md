# Install LLM-GTD

Sets up the GTD board, the Pocket board and the `/gtd:*` commands in one Obsidian vault, new or existing.

You need [Obsidian](https://obsidian.md) 1.10.2 or newer and [Claude Code](https://claude.com/claude-code).

## Install it in a vault

1. In Obsidian: Settings → Community plugins → install and enable `Base Board` (2.6.0 or newer) and `Templater`.
2. In a terminal, in the vault folder:

   ```sh
   claude plugin install gtd --marketplace cypiswhywhy/llm-gtd --scope project
   claude "/gtd:install"
   ```

   `--scope project` makes the commands appear only in this vault.
3. In Obsidian: Settings → Templater → turn on **Trigger Templater on new file creation**. Under **Folder Templates**, add both rows:

   | Folder | Template |
   |---|---|
   | `GTD/Items` | `Templates/GTD Item.md` |
   | `Pocket/Notes` | `Templates/Pocket Note.md` |

4. Open `GTD/Board.base`. That is [your board](board.md).

Optional: [clip web pages into it](web-clipper.md), or [move in from Notion](import-notion.md).

## What it adds to your vault

```
CLAUDE.md                 # the rules Claude follows
README.md                 # a short guide, for you
GTD/Board.base            # the board, plus Inbox / Stale / All items tables
GTD/Items/                # one note per item
GTD/Projects/             # one note per project
GTD/Archive/              # old done items
GTD/Attachments/          # files an import brought along (only if needed)
GTD/Log.md                # log of everything Claude did
Pocket/Board.base         # Pocket board, one column per category
Pocket/Notes/             # one note per thing you kept
Templates/GTD Item.md     # template for new items
Templates/Pocket Note.md  # template for new Pocket notes
clipper/                  # two Obsidian Web Clipper templates
.claude/settings.json     # turns the plugin on here (written by `claude plugin install`)
```

Your other notes are not read, moved or changed. The one exception is a folder you name yourself in [`/gtd:pocket-import`](pocket.md#bring-in-a-folder-of-saved-articles).

## When it goes wrong

| Symptom | Cause | Fix |
|---|---|---|
| It stops and reports a collision | One of its files or folders already exists | Tell it to rename, merge or skip. It never overwrites. |
| It sends you to `/gtd:update` | The vault already has LLM-GTD | [Update](update.md) instead |
| New notes have no frontmatter (the fields at the top) | The Templater switch in step 3 is off | Do step 3. In notes you already made, add `status: inbox`; `/gtd:triage` then fills in the rest |
| `GTD/Board.base` shows an unknown view | `Base Board` is missing or older than 2.6.0 | Install or update it |

## How it works

`/gtd:install` copies the files in [`plugins/gtd/vault/`](../../plugins/gtd/vault/) byte for byte, then adds one placeholder item and the first log line.

Two files are appended to when they exist: `CLAUDE.md` and `README.md`. For every other file, a collision means stop and ask.

The Templater switch lives in Obsidian's own settings. The skill reports it and never attempts it, because nothing here writes to `.obsidian/`.
