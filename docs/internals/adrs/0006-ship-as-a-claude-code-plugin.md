# 0006. Ship as a Claude Code plugin

- **Status**: Accepted
- **Date**: 2026-10-10

## Context

Installing meant pasting a long prompt that wrote a copy of every skill into the vault. Each skill change then needed identical text in `install.md`, `update.md` and `install.html`, plus a migration to overwrite every vault's copy. Every push to `main` also reached all vaults at once.

## Decision

The repo is a marketplace with one plugin, `gtd` (schema v15). Skills run from the plugin, and the vault keeps only data. `/gtd:install` copies the vault files from the plugin.

`update.md` stays, frozen, as the way in for older vaults.

## Consequences

- A skill lives in one file, and changing it needs no migration.
- An installed plugin changes only when `version` in `plugin.json` is raised. New installs, and vaults moving over from before the plugin, take what is on `main`.
- Commands changed their names, from `/gtd-triage` to `/gtd:triage`.
- `update.md` and the old skill texts in it must stay at the same address.
