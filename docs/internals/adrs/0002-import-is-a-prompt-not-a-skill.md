# 0002. The import is a prompt, not a skill

- **Status**: Accepted
- **Date**: 2026-07-22

## Context

Schema v5 first shipped the Notion import as a `/gtd-import` skill, copied into each vault. Vaults refreshed their skills only when the schema version rose. An edit to the import therefore never reached a vault that had it, and raising the schema for a wording fix made no sense.

## Decision

The import is one prompt, `import-notion.md`, that the user pastes in. Importing happens once per vault, and a pasted prompt is always the current one.

Plugin skills ([0006](0006-ship-as-a-claude-code-plugin.md)) no longer have the refresh problem. The once-per-vault argument still holds.

## Consequences

- It can be edited freely, with no version, migration or changelog entry.
- Users fetch it from `main`, so its address must not change and a push is live at once.
- It doesn't show up among the `/gtd:*` commands; the docs have to point at it.
