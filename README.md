# AgentBar

AgentBar tracks Claude Code and Codex in the macOS menu bar.

It shows a separate icon for each client with active work. Claude Code uses its selected animation. Codex uses a terminal prompt with a blinking cursor that turns amber when approval is needed. Each menu lists that client's active sessions, with independent timer, label and sound settings.

## Install AgentBar

1. Run `./build.sh` with Xcode Command Line Tools installed. Quit any running copy, put `build/AgentBar.app` in `/Applications` and launch it once to register Claude Code hooks.
2. To enable Codex, run the following command. It backs up an existing `$CODEX_HOME/hooks.json` (default `~/.codex/hooks.json`) before changes and preserves unrelated handlers.

   ```sh
   node "/Applications/AgentBar.app/Contents/Resources/install-codex.js"
   ```

3. Review and trust the new [Codex hooks](https://developers.openai.com/codex/hooks/) in **Settings → Hooks** or use `/hooks` in the CLI. Start a fresh session and submit a prompt. An idle chat leaves the menu bar empty.

## Updating

Rebuild from the [AgentBar repository](https://github.com/tktezy/AgentBar). When upgrading from Claude Status Bar, quit the old app and move it out of Applications. Launch AgentBar and repeat the Codex setup above. The installers replace the old commands and preserve other hooks. Review the changed commands in Codex before starting a new session.

## What it shows

- **Thinking / working** — the icon animates, with a live `1m 1s` timer.
- **Running a tool** — a short label (`Editing`, `Reading`, `Running command`, `Using tool`, …).
- **Awaiting permission** — a yellow dot for Claude Code or an amber terminal for Codex.
- **Idle / done** — hides the icon once the last active turn for that client ends.

Claude Code menu options include the following

- **Show timer:** toggle the elapsed `1m 1s` clock.
- **Show text:** show the status label next to the icon (`Manifesting…`, `Percolating…`, `Editing`, `Running command`), or turn it off for an icon-only menu bar (on by default).
- **Animation style:**
  - **Spark**, the web/chat "morph" spark
  - **Unicode**, the terminal glyph spinner
  - **Clawd™**, a pixel-art Clawd crab that scuttles while Claude works
  - **Orbit**, three dots that orbit, merge and breathe
- **Icon color:** **Orange** or **System** (adaptive black/white). All four styles follow this setting: in System mode Clawd™ renders as a shaded monochrome silhouette that matches the menu bar.
- **Version** — the menu shows the installed AgentBar version.

### Where it works

| Surface | Tracked? |
|---|---|
| Codex CLI and desktop with trusted hooks | ✅ |
| Claude Code CLI (terminal) | ✅ |
| Claude Code Desktop — **Code** tab | ✅ |
| Cursor (Claude Code extension) | ✅ |
| Claude Desktop — **Chat/Cowork** tab | ❌ |

## How it works

Hooks write local session files in `~/.agentbar/state.d` for Claude Code and `~/.agentbar/codex.d` for Codex. The app polls both directories every 0.4 seconds. Approval requests take priority over other work. Finished rows disappear from an open menu. Reopen it to see newly added sessions.

The Claude Code installer backs up and updates `~/.claude/settings.json`. See [Privacy](PRIVACY.md) for details.

## Requirements

- macOS 12+, Node.js and Claude Code or Codex with hooks enabled.

## Troubleshooting

See [Troubleshooting](TROUBLESHOOTING.md)

## Uninstall

```bash
node "/Applications/AgentBar.app/Contents/Resources/install-codex.js" --uninstall
node "/Applications/AgentBar.app/Contents/Resources/uninstall.js"
```

Quit the app and move it to the Trash.

## Tests

```sh
node --test tests/*.test.js
mkdir -p build
swiftc -D STATUS_BAR_TESTS Sources/*.swift tests/Visibility.swift -o build/visibility -framework Cocoa
build/visibility
```

Run the visibility test in a graphical macOS session. It briefly creates menu bar items using temporary state files.

## Acknowledgements

AgentBar is a fork of [Claude Status Bar](https://github.com/m1ckc3s/claude-status-bar) by Mick Cesanek. See the [original contributors](ACKNOWLEDGEMENTS.md).

AgentBar is independent of Anthropic and OpenAI. All trademarks belong to their respective owners.

## License

[MIT](LICENSE)
