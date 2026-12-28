# Claude Code and Codex in the macOS menu bar

This fork shows a separate icon for each client with active work. Claude Code uses its selected animation. Codex uses a terminal prompt with a blinking cursor that turns amber when approval is needed. Each menu lists that client's active sessions, with independent timer, label and sound settings.

## Install this fork

1. Run `./build.sh` with Xcode Command Line Tools installed. Quit any running copy, put `build/Claude Status Bar.app` in `/Applications` and launch it once to register Claude Code hooks.
2. To enable Codex, run the following command. It backs up an existing `$CODEX_HOME/hooks.json` (default `~/.codex/hooks.json`) before changes and preserves unrelated handlers.

   ```sh
   node "/Applications/Claude Status Bar.app/Contents/Resources/install-codex.js"
   ```

3. Review and trust the new [Codex hooks](https://developers.openai.com/codex/hooks/) in **Settings → Hooks** or use `/hooks` in the CLI. Start a fresh session and submit a prompt. An idle chat leaves the menu bar empty.

## Updating

Rebuild this fork to update it. Homebrew and upstream release links install the Claude-only version.

## What it shows

- **Thinking / working** — the icon animates, with a live `1m 1s` timer.
- **Running a tool** — a short label (`Editing`, `Reading`, `Running command`, `Using tool`, …).
- **Awaiting permission** — a paused yellow dot, in both the CLI and the Desktop app.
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
- **Version and update:** the menu shows your current version and tells you when an update is ready (see [Updating](#updating)).

### Where it works

| Surface | Tracked? |
|---|---|
| Codex CLI and desktop with trusted hooks | ✅ |
| Claude Code CLI (terminal) | ✅ |
| Claude Code Desktop — **Code** tab | ✅ |
| Cursor (Claude Code extension) | ✅ |
| Claude Desktop — **Chat/Cowork** tab | ❌ |

## How it works

Hooks write local session files in `~/.claude/statusbar/state.d` for Claude Code and `~/.claude/statusbar/codex.d` for Codex. The app polls both directories every 0.4 seconds. Approval requests take priority over other work. Finished rows disappear from an open menu. Reopen it to see newly added sessions.

The Claude Code installer merges its hooks into `~/.claude/settings.json` (backing it up first), and the app's only network activity is a once-a-day update check against GitHub's and Homebrew's public APIs ([details](PRIVACY.md)).

## Requirements

- macOS 12+, [Claude Code](https://claude.com/claude-code) (CLI or the Desktop app), Node.js

## Troubleshooting

See [Troubleshooting](TROUBLESHOOTING.md)

## Uninstall

```bash
node "/Applications/Claude Status Bar.app/Contents/Resources/install-codex.js" --uninstall
node "/Applications/Claude Status Bar.app/Contents/Resources/uninstall.js"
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

I built this for myself, then open-sourced it because other people might find it handy too, and I'm genuinely thrilled that so many of you do. An extra thank-you to everyone who went the extra mile and contributed code, fixes, and ideas.

**[See the contributors →](ACKNOWLEDGEMENTS.md)**

## Trademark / Not Affiliated

This is an unofficial, open-source side project. **It is not affiliated with, endorsed by, or sponsored by Anthropic.** "Claude" and the Claude spark logo are trademarks of Anthropic, used here nominatively. This project is MIT licensed, but that covers the source code only and conveys no rights to Anthropic's trademarks or brand.

If I'm violating or impeding your trademark, Contact me on X ([@mickces](https://x.com/mickces))
This is a free side project; I'm not monetizing it.

## License

MIT 
