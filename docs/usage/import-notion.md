# Move in from Notion or a CSV

Loads an existing task list onto the board, once. [Install LLM-GTD](install.md) first.

## Export from Notion

In Notion: **⋯ → Export**, with these settings:

| Setting | Value |
|---|---|
| Export format | **Markdown & CSV**, not HTML or PDF |
| Include content | **Everything** |
| Include databases | **All rows** |
| Create folders for subpages | **On** |

Large workspaces arrive as several `-Part-N.zip` files. Keep them all. A plain CSV from another tool works too, without page text.

## Import it

1. Make a folder `.gtd-import/` in your vault and put the zip files in. Don't unzip them.
2. If the vault is a git repo, add `.gtd-import/` to `.gitignore`. Exports can be hundreds of megabytes.
3. Run `claude` in the vault folder and paste this:

   ```text
   Import my Notion export into this vault.

   1. Download this file with curl and read all of it:
      https://raw.githubusercontent.com/cypiswhywhy/llm-gtd/main/import-notion.md
      (Don't use a web-fetch tool. It summarizes.)
   2. Follow the prompt between its two `---` lines exactly,
      as if I had pasted it in.
   ```

4. Check the proposal: how your old statuses and tags map to the board. Nothing is written until you say yes.
5. Delete `.gtd-import/` when it is done, then run [`/gtd:triage`](triage.md).

Done items older than 30 days go straight to `GTD/Archive/`, so the board opens clean.

## When it goes wrong

| Symptom | Cause | Fix |
|---|---|---|
| It can't find the export | It looks only in `.gtd-import/`, the vault folder, `~/Downloads/` and the folder above the vault | Move the zip, or give the path |
| Notion pages show up in Obsidian's search | The export was unzipped into a normal folder | Move it into `.gtd-import/`; Obsidian ignores names starting with a dot |
| It asks for another export | You exported as HTML | Export as Markdown & CSV |
| It stopped halfway | | Run it again; items already imported are skipped |
| Some pages were left out | They belong to no database, so they aren't tasks | It lists them; place them yourself |

Formulas, rollups, comments and page history have no place here and are dropped. Other fields without a match are kept in the note's text.

## How it works

The import is a prompt, [`import-notion.md`](../../import-notion.md), and deliberately not a skill ([ADR 0002](../internals/adrs/0002-import-is-a-prompt-not-a-skill.md)). It has no version, so edit it freely. Keep its address, and its two `---` lines, because the text above points at both.
