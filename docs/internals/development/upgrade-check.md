# Upgrade check

Tests that `/gtd:update` brings old vaults to the newest version without damaging notes. Run it before releasing a change to `plugins/gtd/vault/`, `skills/update/SKILL.md` or `update.md`.

## Run it

```sh
node tests/upgrade.mjs             # all fixtures
node tests/upgrade.mjs v13 v16     # only these; also --model <name>, --keep
```

It runs Claude Code without a window and **uses your Claude quota**, about 1–2 minutes per fixture. It copies the plugin and `update.md` from your working tree, so unpushed migrations are tested.

To repeat only the comparison on a kept run, without AI:

```sh
node tests/check.mjs v16 <before> <after>
```

## When it fails

The run keeps its temporary folder and prints the path. The transcript is in `turn-*.jsonl`.

Every note must come out byte for byte the same, except the fields listed in that fixture's `expected.json`. That file also lists the board lines a migration may change.

## After adding a migration

- It edits notes or boards: add the edit to each fixture's `expected.json`.
- It touches a file the check doesn't know: add the file to `SYSTEM` in `tests/check.mjs`.
- Never update a fixture to a newer version. Each is a snapshot of what that version installed.

## How it works

```mermaid
flowchart LR
  fixture["tests/fixtures/vN/vault"] -- copy --> before & vault
  vault -- "/gtd:update, then a yes" --> after
  before & after --> check["check.mjs"]
  expected["expected.json"] --> check
```

| Fixture | Why it exists |
|---|---|
| `v6`, `v8`, `v13` | vaults from before the plugin, migrated through `update.md` |
| `v16` | a plugin vault whose items the old template reset |
| `v17` | a plugin vault with old skills left behind |

`_CLAUDE.md`, `_claude` and `_obsidian` start with `_` so Claude Code doesn't load them while you work here. The runner renames them in its copy.

`tests/approve.mjs` answers Claude Code's delete prompt, and only for the old `gtd-*` skill folders.

Obsidian and Templater don't run, so what they do to a file afterwards is not tested.
