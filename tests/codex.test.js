const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const test = require("node:test");

function fixture(t) {
  const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "status-codex-"));
  t.after(() => fs.rmSync(HOME, { recursive: true, force: true }));
  const CODEX_HOME = path.join(HOME, ".codex");
  fs.mkdirSync(CODEX_HOME);
  const env = { HOME, CODEX_HOME, TERM_PROGRAM: "Codex" };
  const root = path.join(HOME, ".agentbar");
  const file = (id = "a") => path.join(root, "codex.d", id + ".json");
  const read = () => JSON.parse(fs.readFileSync(file()));
  const config = path.join(CODEX_HOME, "hooks.json");
  const install = (...args) => execFileSync(process.execPath,
    [path.resolve(__dirname, "../hooks/install-codex.js"), ...args], { env, stdio: "pipe" });
  // No LaunchServices, process inspection, or access to the user's real hooks.
  const run = (event, id = "a", tool_name = "") => execFileSync(process.execPath, ["-e", `
    const cp = require("node:child_process");
    cp.spawnSync = (_, args) => ({ status: args[1] === "AgentBar" ? 1 : 0 });
    cp.spawn = (_, args) => {
      if (args[2] !== "com.local.agentbar") throw Error("Unexpected bundle id");
      require("node:fs").appendFileSync(process.env.HOME + "/launch", "x");
      return { on() { return this }, unref() {} };
    };
    require(process.argv[1]);
  `, path.resolve(__dirname, "../hooks/codex.js")], {
    env, input: JSON.stringify({ hook_event_name: event, session_id: id, cwd: "/tmp/example",
      tool_name, prompt: "private input", tool_input: { command: "secret" } }),
  });
  const launches = () => fs.readFileSync(path.join(HOME, "launch"), "utf8");
  return { config, install, root, file, read, run, launches };
}

test("Codex sessions start on activity and disappear individually on completion, interrupt or end", t => {
  const { run, read, file, launches, root } = fixture(t);
  const claude = path.join(root, "state.d/a.json");
  fs.mkdirSync(path.dirname(claude), { recursive: true });
  fs.writeFileSync(claude, "{}");
  run("SessionStart");
  assert.ok(!fs.existsSync(file()));
  run("UserPromptSubmit");
  assert.equal(read().state, "thinking");
  assert.equal(read().pid, process.pid);
  assert.equal(read().entrypoint, "codex-desktop");
  assert.equal(read().project, "example");
  assert.doesNotMatch(JSON.stringify(read()), /private input|secret/);
  const start = read().startedAt;
  run("PreToolUse", "a", "Bash");
  assert.equal(read().label, "Running command");
  run("PermissionRequest");
  assert.equal(read().state, "permission");
  run("PostToolUse");
  assert.equal(read().startedAt, start);
  assert.equal(read().state, "thinking");
  run("PreToolUse", "b");
  run("Stop");
  assert.equal(read().state, "done");
  assert.equal(read().startedAt, 0);
  assert.ok(fs.existsSync(file("b")));
  const before = launches();
  run("UserPromptSubmit");
  assert.equal(launches(), before + "x");
  run("Interrupt");
  run("SessionEnd", "b");
  assert.deepEqual(fs.readdirSync(path.dirname(file())), []);
  assert.equal(fs.readFileSync(claude, "utf8"), "{}");
});

test("Quit suppresses wake until SessionStart and invalid IDs cannot write outside codex.d", t => {
  const { run, root, launches } = fixture(t);
  run("UserPromptSubmit");
  fs.writeFileSync(path.join(root, "quit-intent"), "");
  run("PreToolUse");
  run("SessionStart");
  run("UserPromptSubmit", "../wrong");
  assert.ok(!fs.existsSync(path.join(root, "wrong.json")));
  assert.equal(launches(), "x");
  run("UserPromptSubmit");
  assert.equal(launches(), "xx");
});

test("install and removal are idempotent and preserve other hooks and settings", t => {
  const { config, install } = fixture(t);
  const initial = { description: "local", hooks: {
    Stop: [{ hooks: [{ type: "command", command: "LidAwake idle" }] }],
    PreCompact: [{ hooks: [{ type: "command", command: "cleanup" }] }],
  } };
  fs.writeFileSync(config, JSON.stringify(initial));
  const read = () => JSON.parse(fs.readFileSync(config));
  install();
  const installed = read();
  assert.equal(installed.hooks.Stop.length, 2);
  assert.match(installed.hooks.UserPromptSubmit[0].hooks[0].command, /exec node .*codex\.js/);
  install();
  assert.deepEqual(read(), installed);
  install("--uninstall");
  install("--uninstall");
  assert.deepEqual(read(), initial);
  fs.writeFileSync(config, "invalid");
  assert.throws(() => install());
  assert.equal(fs.readFileSync(config, "utf8"), "invalid");
});

test("Codex migration replaces old commands exactly once without removing other handlers", t => {
  const { config, install } = fixture(t);
  const old = 'PATH="/opt/homebrew/bin:/usr/local/bin${PATH:+:$PATH}" exec node "/Applications/Claude Status Bar.app/Contents/Resources/codex.js"';
  const keep = { type: "command", command: "LidAwake idle" };
  const legacy = { type: "command", command: old };
  fs.writeFileSync(config, JSON.stringify({ hooks: {
    Stop: [{ hooks: [legacy, keep] }, { hooks: [legacy] }]
  } }));
  install();
  install();
  const installed = JSON.parse(fs.readFileSync(config, "utf8"));
  assert.deepEqual(installed.hooks.Stop, [
    { hooks: [keep] },
    { hooks: [{ type: "command", command: old.replace("Claude Status Bar.app", "AgentBar.app") }] }
  ]);
  install("--uninstall");
  assert.deepEqual(JSON.parse(fs.readFileSync(config, "utf8")), { hooks: { Stop: [{ hooks: [keep] }] } });
});
