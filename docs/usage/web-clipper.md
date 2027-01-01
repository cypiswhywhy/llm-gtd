# Clip web pages

Save a page from your browser straight to the GTD inbox or to [Pocket](pocket.md). Optional; it uses the [Obsidian Web Clipper](https://obsidian.md/clipper) extension.

## Set it up

1. In the extension: Settings → open any template → **Import** → `clipper/gtd-clipper-template.json` from your vault.
2. Do the same with `clipper/pocket-clipper-template.json`.
3. In the template list, drag `Default` back to the top. An import goes to the top, and the top template is used when you pick nothing.

## Clip a page

Pick a template in the menu at the top of the clipper:

- `GTD Inbox`: something to do. It lands in `inbox`.
- `Pocket`: something to keep. It lands in Pocket's unsorted column until `/gtd:pocket` files it.

To have one picked automatically on some sites, add their addresses under that template's *Template triggers*.

## When it goes wrong

**Every clip lands in the inbox.** `GTD Inbox` is first in the list, or its values were copied into `Default`. Drag a plain `Default` to the top. If you want everything in the inbox, leave `GTD Inbox` first instead.

**Clips sink to the bottom of their column.** The imported template is an old one without a sort key. Import the file again.

## How it works

Both templates ship with `"triggers": []` on purpose. The same page can be something to do or something to keep, so a person picks. With no match, Web Clipper uses the first template in its list.

The `kanban_order` property must have type `number`. Saved as text it sorts below every real number ([card order](board.md#card-order)).

The advice on this page is repeated in `docs/index.html`, the [install skill](../../plugins/gtd/skills/install/SKILL.md) and the [vault README](../../plugins/gtd/vault/README.md). Change them together.
