#!/usr/bin/env node
// Explicit opt-in. Run with --uninstall to remove only our command.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const file = path.join(process.env.CODEX_HOME || path.join(os.homedir(), ".codex"), "hooks.json");
const command = 'PATH="/opt/homebrew/bin:/usr/local/bin${PATH:+:$PATH}" exec node "/Applications/AgentBar.app/Contents/Resources/codex.js"';
const legacyCommand = command.replace("/AgentBar.app/", "/Claude Status Bar.app/");
const events = ["SessionStart", "UserPromptSubmit", "PreToolUse", "PermissionRequest",
  "PostToolUse", "Stop", "Interrupt", "SessionEnd"];

function configure(remove) {
  let original;
  try { original = fs.readFileSync(file, "utf8"); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    if (remove) return;
  }
  const config = original === undefined ? {} : JSON.parse(original);
  if (!config || typeof config !== "object" || Array.isArray(config)) throw Error("Invalid hooks file");
  if (config.hooks === undefined) config.hooks = {};
  const hooks = config.hooks;
  if (!hooks || typeof hooks !== "object" || Array.isArray(hooks)) throw Error("Invalid hooks map");

  for (const event of events) {
    const groups = hooks[event] ?? [];
    const others = groups.flatMap(group => {
      const kept = group.hooks.filter(h => h.type !== "command" || (h.command !== command && h.command !== legacyCommand));
      if (kept.length === group.hooks.length) return [group];
      return kept.length ? [{ ...group, hooks: kept }] : [];
    });
    if (!remove) others.push({ hooks: [{ type: "command", command }] });
    if (others.length) hooks[event] = others;
    else if (groups.length) delete hooks[event];
  }

  if (original !== undefined && JSON.stringify(config) === JSON.stringify(JSON.parse(original))) return;
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  if (original !== undefined) {
    fs.writeFileSync(file + ".agentbar-" + Date.now() + ".bak", original, { flag: "wx", mode: 0o600 });
  }
  const tmp = file + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(config, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  fs.renameSync(tmp, file);
}

if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== "--uninstall")) {
  throw Error("Usage: node install-codex.js [--uninstall]");
}
configure(process.argv[2] === "--uninstall");
