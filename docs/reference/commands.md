# Commands

Type these in Claude Code, in the vault folder. Each one shows its plan and waits for your yes before it changes a note.

| Command | Argument | What it does |
|---|---|---|
| `/gtd:install` | none | [Sets up the vault](../usage/install.md) |
| `/gtd:triage` | batch size, default 10 | [Sorts the inbox](../usage/triage.md) |
| `/gtd:review` | none | [Weekly check](../usage/review.md) |
| `/gtd:project` | a goal, or the name of a project | [Plans it, or changes the plan](../usage/projects.md) |
| `/gtd:project` | none | Moves every active project to its next step |
| `/gtd:pocket` | item names or a description | [Moves those items to Pocket](../usage/pocket.md) |
| `/gtd:pocket` | none | Files unsorted Pocket notes, suggests done items to keep |
| `/gtd:pocket-import` | a folder in the vault | Goes through the folder, moves what you confirm to Pocket |
| `/gtd:update` | none | [Updates the plugin and the vault](../usage/update.md) |

`/gtd:install` runs only when you type it. Claude can start the others when you ask in plain words, such as "what's in my inbox?".
