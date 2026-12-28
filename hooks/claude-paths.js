// The previous installer used ~/.claude/statusbar and sometimes an absolute Node path.
// Match both generations of script calls without touching unrelated scripts in either directory.
const path = require("node:path");
const home = require("node:os").homedir();
const dir = path.join(home, ".agentbar");
const legacyDir = path.join(home, ".claude", "statusbar");
const settingsPath = path.join(home, ".claude", "settings.json");
const shellQuote = (value) => `'${value.replace(/'/g, `'\\''`)}'`;
const scripts = [dir, legacyDir].flatMap(root =>
  ["update.js", "lifecycle.js"].flatMap(name => {
    const file = path.join(root, name);
    return [file, shellQuote(file), `"${file}"`];
  })
);

function isOurs(command) {
  return scripts.some(script => command.includes(` ${script} `));
}

module.exports = { dir, legacyDir, settingsPath, shellQuote, isOurs };
