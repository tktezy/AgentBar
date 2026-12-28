# AgentBar privacy

AgentBar processes hook events locally. It makes no network requests and has no telemetry or automatic update checks.

Session files under `~/.agentbar` contain identifiers, project paths, tool names, process IDs, timestamps and status. Claude Code can supply a transcript path. AgentBar reads the tail of that file locally to detect interruptions. Codex hooks omit prompts, tool arguments and outputs.

Keep hook configuration backups private. Claude debugging with `AGENTBAR_DEBUG=1` may log notification text.
