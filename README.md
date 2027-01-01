# llm-gtd

**A to-do system for Obsidian where the AI does the boring part.** You drop thoughts in. Claude Code sorts, tags and files them on a board of plain notes. You only decide what to do. It's for busy brains: capture takes seconds, big goals show one next step, and nothing gets stuck unnoticed.

[![Animated demo: capture notes, let Claude file them into columns, then turn a big goal into one next step](docs/assets/demo.gif)](docs/assets/demo.mp4)

*84-second demo; click for full quality. It shows the older install and command names.*

## Install

1. In Obsidian 1.10.2 or newer, install the community plugins `Base Board` (2.6.0 or newer) and `Templater`.
2. In a terminal, in your vault folder:

   ```sh
   claude plugin install gtd --marketplace cypiswhywhy/llm-gtd --scope project
   claude "/gtd:install"
   ```

3. Turn on [one Templater setting](docs/usage/install.md#install-it-in-a-vault).

It works in a vault you already use: if one of its files would collide with yours, it stops and asks.

## Try it

Add a few notes to `GTD/Items/`, open `GTD/Board.base`, then run this in Claude Code:

```
/gtd:triage
```

![The GTD board in Obsidian: six columns from inbox to done, each card a short action with colored tags](docs/assets/board.png)

## Learn more

- [Everything that is documented](docs/README.md)
- [How to use it](docs/usage/README.md): board, projects, Pocket, web clipper, Notion import
- [Commands and note fields](docs/reference/README.md)
- [How it is built](docs/internals/README.md)
- [Contributing](CONTRIBUTING.md)

Inspired by the [llm-wiki idea](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): you capture and decide, the AI does the bookkeeping.
