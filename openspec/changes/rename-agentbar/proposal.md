## Why

The app tracks both Claude Code and Codex. Its name should reflect both clients.

## What Changes

Use AgentBar for the installed app, executable, repository, plugin and documentation. Migrate settings and hooks. Remove update suggestions for the upstream application.

## Capabilities

### New Capabilities

- `app-identity` covers the AgentBar bundle and upgrades.

## Impact

macOS application paths, local preferences and the two clients' hook registrations change. Codex requires another hook review.
