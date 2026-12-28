## Why

Users working in Claude Code and Codex need to see which client is busy or waiting for approval, without idle icons in the menu bar.

## What Changes

- Give each client an independent menu and icon, visible only during active turns.
- Provide optional Codex hooks and preserve other hook handlers.

## Capabilities

### New Capabilities

- `session-visibility` tracks active sessions separately for each client.

## Impact

Swift status controllers, bundled Node scripts and the local build. Codex setup is opt-in.
