# Contributing

The work here is editing prompt text. There is no build and nothing to install except [Claude Code](https://claude.com/claude-code). The scripts need Node 22.

Read [the architecture](docs/internals/architecture.md) first: it says what each file is for and which paths may be written in a vault.

## Try your changes

In an empty folder, with the plugin from your clone:

```sh
claude --plugin-dir <clone>/plugins/gtd
```

Run `/gtd:install`, then compare. Only the log line, the placeholder item and the new empty folders may differ:

```sh
diff -r <clone>/plugins/gtd/vault <folder>
```

## Check

There is no CI, so run this after any edit:

```sh
claude plugin validate . && claude plugin validate ./plugins/gtd
```

Before releasing a change to the vault files or to updating, also run the [upgrade check](docs/internals/development/upgrade-check.md).

## Change a skill

Edit its `SKILL.md`, then [release](#release). It needs no migration.

If the change alters what the user sees, update its page in `docs/usage/` too.

## Change a vault file

Anything in `plugins/gtd/vault/` is already in people's vaults, so a change needs a migration:

1. Add a `### vN → vN+1` entry at the end of `plugins/gtd/skills/update/SKILL.md`. Say "copy the file from the plugin, verbatim"; [never describe the edit](docs/usage/update.md#how-it-works). For a `Board.base`, name exact line edits.
2. Raise the version in `plugins/gtd/vault/CLAUDE.md` and in the log line of `plugins/gtd/skills/install/SKILL.md`. Both must show the same number:

   ```sh
   grep -n 'Schema version: [0-9]' plugins/gtd/vault/CLAUDE.md
   grep -n 'schema v[0-9]' plugins/gtd/skills/install/SKILL.md
   ```

3. Run the upgrade check, then release.

## Record a decision

Add a record to [`docs/internals/adrs/`](docs/internals/adrs/README.md) when a choice is costly to reverse and had a real alternative.

## Release

Raise `version` in `plugins/gtd/.claude-plugin/plugin.json` and push to `main`. Until the version changes, a push reaches no installed plugin. New installs do get whatever is on `main`.

Some files skip that and are **live as soon as they reach `main`**: `update.md`, `import-notion.md` and the [web page](docs/internals/website.md). So are `CLAUDE.md` and `README.md` in `plugins/gtd/vault/`, for vaults that move over from before the plugin.
