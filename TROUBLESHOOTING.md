# AgentBar troubleshooting

## Known issues

- A client with no active turns has no menu bar icon. Submit a prompt to test it.
- Reopen a menu to see sessions added while it was open.
- After renaming or moving the app, Codex may require fresh hook approval. Check Settings → Hooks or run `/hooks` in the CLI.
- A session started before installation may still use the old commands. Restart it after following the [setup instructions](README.md#install-agentbar).

## Check the installation

Check that `node -v` works and AgentBar is at `/Applications/AgentBar.app`. Launch it once to install Claude Code hooks. Run the separate Codex installer from the README if needed. Avoid enabling the Claude plugin alongside installed hooks.

During a turn, look for a recent JSON file in `~/.agentbar/state.d` for Claude Code or `~/.agentbar/codex.d` for Codex. Avoid sharing session files or settings publicly.
