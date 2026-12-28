#!/usr/bin/env node
// Codex command hook. Keep its state separate even if two clients share an ID.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const cp = require("node:child_process");

const root = path.join(os.homedir(), ".claude", "statusbar");
const dir = path.join(root, "codex.d");
const quit = path.join(root, "quit-intent");

function wake() {
  if (fs.existsSync(quit)) return;
  const check = cp.spawnSync("/usr/bin/pgrep", ["-x", "ClaudeStatusBar"], { stdio: "ignore" });
  if (check.status === 1) {
    cp.spawn("/usr/bin/open", ["-g", "-b", "com.local.claudestatusbar"],
      { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  }
}

function update(p) {
  const id = p.session_id;
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return;
  const file = path.join(dir, id + ".json");
  const event = p.hook_event_name;
  if (event === "SessionStart") fs.rmSync(quit, { force: true });
  if (["SessionStart", "SessionEnd", "Interrupt"].includes(event) ||
      (event === "Stop" && fs.existsSync(quit))) {
    fs.rmSync(file, { force: true });
    return;
  }

  let prev = {};
  try { prev = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
  const ts = Math.floor(Date.now() / 1000);
  let state, label;
  switch (event) {
    case "Stop":
      // Swift consumes this edge for the completion sound and removes the file immediately.
      if (!prev.started) return;
      state = "done"; label = "Done"; break;
    case "UserPromptSubmit":
    case "PostToolUse":
      state = "thinking"; label = "Thinking…"; break;
    case "PreToolUse":
      state = "tool";
      switch (p.tool_name) {
        case "Bash": case "exec_command": case "shell_command": label = "Running command"; break;
        case "Edit": case "Write": case "apply_patch": label = "Editing"; break;
        case "Read": label = "Reading"; break;
        case "WebSearch": case "web_search": label = "Searching"; break;
        default: label = "Using tool";
      }
      break;
    case "PermissionRequest":
      state = "permission"; label = "Awaiting permission"; break;
    default: return;
  }

  const cwd = p.cwd || prev.cwd || "";
  const term = process.env.TERM_PROGRAM || "";
  const desktop = /^(codex|chatgpt)$/i.test(term) || process.env.__CFBundleIdentifier === "com.openai.codex";
  const entrypoint = desktop ? "codex-desktop" : (term && term !== "vscode" ? "codex-cli" : "codex");
  // install-codex.js uses exec so the parent is the Codex process, not a short-lived shell.
  // Never save prompt text, tool arguments, output, or transcripts.
  const out = {
    state, label, cwd, project: path.basename(cwd), sessionId: id,
    entrypoint, term_program: term,
    pid: process.ppid, started: true, ts,
    startedAt: state === "done" ? 0 : (event === "UserPromptSubmit" ? ts : prev.startedAt || ts),
  };
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = file + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(out), { mode: 0o600 });
  fs.renameSync(tmp, file);
  if (state !== "done") wake();
}

// A malformed payload or unavailable state directory must never block Codex.
let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", chunk => { raw += chunk; });
process.stdin.on("end", () => {
  try { update(JSON.parse(raw)); } catch {}
});
