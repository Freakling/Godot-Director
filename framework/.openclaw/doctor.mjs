// Godot Director for OpenClaw: checks the setup, Godot and the models. framework-owned: replaced on upgrade.
//
//   node .openclaw/doctor.mjs                     checks everything; each problem comes with its fix
//   node .openclaw/doctor.mjs --models            first tests the models this project uses that haven't passed yet
//   node .openclaw/doctor.mjs --model <p/model>   first tests this model (again)
//   node .openclaw/doctor.mjs --build-anyway <p/model>  lets a model build that hasn't passed; it changes OpenClaw's config
//   node .openclaw/doctor.mjs --accept-identity   takes the git identity as it is now for the right one
//
// Run it as the user OpenClaw runs as, before the first session and after one. Exit 0 when nothing fails.
// Without --build-anyway it changes nothing in the project or in OpenClaw. What it learns, each model's result and the git identity, is kept in
// <OpenClaw's state folder>/godot-director/, where an agent can't write.
// --openclaw <openclaw.mjs> names the program when `openclaw` isn't on the PATH.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, WORKSPACE_FILES, inside, json, openclaw, options, slash, SUMMARY_LIMIT, SUMMARY_SECONDS, slowSummaries } from "./openclaw.mjs";
import { agentsOf, expandHome, roleOf, runBash, stateDir } from "./plugin/core.js";
import { godotFrom, missing } from "./programs.mjs";
import { SCENARIOS, qualify } from "./qualify.mjs";

const opt = options(["model", "build-anyway", "openclaw"], ["models", "accept-identity"]);
const run = (args) => openclaw(args, { program: opt.openclaw });
const KEEP = path.join(stateDir(), "godot-director");
const read = (name) => { try { return JSON.parse(fs.readFileSync(path.join(KEEP, name), "utf8")); } catch { return {}; } };
const save = (name, value) => { fs.mkdirSync(KEEP, { recursive: true }); fs.writeFileSync(path.join(KEEP, name), JSON.stringify(value, null, 2) + "\n"); };
const git = (...args) => spawnSync("git", args, { cwd: ROOT, encoding: "utf8", windowsHide: true }).stdout?.trimEnd() ?? "";
const real = (p) => path.resolve(String(p).replace(/^~(?=$|[/\\])/, os.homedir()));
const samePath = (a, b) => (process.platform === "win32" ? real(a).toLowerCase() === real(b).toLowerCase() : real(a) === real(b));

let failed = 0, warned = 0;
const ok = (text) => console.log(`  ok    ${text}`);
const fail = (text, fix) => { failed++; console.log(`  FAIL  ${text}\n        fix: ${fix}`); };
const warn = (text, fix) => { warned++; console.log(`  WARN  ${text}\n        ${fix}`); };
const SETUP = "node .openclaw/setup.mjs prints the commands that set this up, and --apply runs them; then openclaw gateway restart";

console.log(`Godot Director doctor for OpenClaw: ${slash(ROOT)}\n`);
const version = run(["--version"]);
if (!version.ok) {
  fail("openclaw starts", `install OpenClaw, or name it with --openclaw <path to openclaw.mjs> (${version.err.slice(-200)})`);
  process.exit(1);
}
const got = run(["config", "get", "agents", "--json"]);
if (!got.ok && !/is valid but unset/.test(got.out + got.err)) {
  fail(`OpenClaw can't read its config: ${(got.out + got.err).trim().slice(-500)}`, "openclaw doctor says why, and openclaw doctor --fix repairs it");
  process.exit(1);
}
const config = json(got) ?? {};
const settings = json(run(["config", "get", "plugins", "--json"]))?.entries?.["godot-director"] ?? {};
const agents = agentsOf({ agents: config });
const defaults = config.defaults ?? {};

// Godot, found the way tools/check.sh finds it.
async function checkGodot() {
  const [godot, from] = godotFrom();
  const fix = `${from === "GODOT_BIN" ? "correct or unset GODOT_BIN, or " : ""}run bash tools/setup-clone.sh "<path to Godot 4.5 or newer>" (on Windows, the *_console.exe build)`;
  // Through bash, as the check starts it, so a path in Git Bash's form (/c/Tools/...) works too.
  const godotRun = (...args) => runBash(ROOT, ["-c", 'exec "$0" "$@"', godot, ...args], "", 60000);
  const asked = await godotRun("--headless", "--version");
  const found = /^(\d+)\.(\d+)[^\r\n]*/m.exec(asked.out ?? "");
  if (!found) return fail(`Godot: '${godot}' (from ${from}) isn't found, or prints no version${asked.why ? ` (${asked.why})` : ""}`, fix);
  const [text, major, minor] = found;
  if (Number(major) < 4 || (Number(major) === 4 && Number(minor) < 5)) return fail(`Godot: '${godot}' (from ${from}) is ${text}, and Godot Director needs 4.5 or newer`, fix);
  const probe = fs.mkdtempSync(path.join(os.tmpdir(), "gdir-godot-"));
  try {
    fs.writeFileSync(path.join(probe, "project.godot"), "config_version=5\n");
    fs.writeFileSync(path.join(probe, "probe.gd"), 'extends SceneTree\n\nfunc _init() -> void:\n\tprint("gdir-headless-ok")\n\tquit()\n');
    const r = await godotRun("--headless", "--path", slash(probe), "--script", "res://probe.gd");
    if (r.code === 0 && r.out.includes("gdir-headless-ok")) ok(`Godot: ${text} runs headless (from ${from})`);
    else fail(`Godot: ${text} (from ${from}) doesn't run headless: ${(r.why ?? `exit ${r.code}: ${r.out.trim()}`).slice(-300)}`, `run it yourself to see why: "${godot}" --headless --quit. ${fix}`);
  } finally {
    fs.rmSync(probe, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
await checkGodot();

// The agents
const here = agents.filter((a) => (a.cwd ?? defaults.cwd) && samePath(a.cwd ?? defaults.cwd, ROOT));
const mains = here.filter((a) => !roleOf(a.id));
if (mains.length) ok(`cwd: ${mains.map((a) => a.id).join(", ")} works in this project`);
else fail("no OpenClaw agent has this project as its cwd", SETUP);
for (const main of mains) {
  const allowed = (main.subagents?.allowAgents ?? defaults.subagents?.allowAgents ?? []).map((a) => String(a).toLowerCase());
  const lacks = ["builder", "reviewer", "researcher"].filter((r) => !here.some((a) => a.id === `${main.id}-${r}`) || !(allowed.includes("*") || allowed.includes(`${main.id}-${r}`)));
  if (lacks.length) fail(`${main.id} can't start its ${lacks.join(", ")}`, SETUP); else ok(`agents: ${main.id} can start its builder, reviewer and researcher`);
}
const wrong = here.filter((a) => { const w = a.workspace ?? defaults.workspace; return w && inside(w); }).map((a) => a.id);
if (wrong.length) fail(`the workspace of ${wrong.join(", ")} is inside the project, where OpenClaw would keep its own files`, SETUP);
else if (here.length) ok("workspace: outside the project");
for (const a of here) {
  const dir = path.resolve(expandHome(a.workspace ?? defaults.workspace ?? path.join(stateDir(), `workspace-${a.id}`)));
  const differs = [a.contextInjection !== "never" && 'contextInjection isn\'t "never"', a.memory?.search?.enabled !== false && "memory.search.enabled isn't false"].filter(Boolean);
  if (differs.length) fail(`settings: OpenClaw gives ${a.id} its own instruction files or memory beside the project's: ${differs.join(", ")}`, SETUP);
  const first = path.join(dir, "BOOTSTRAP.md"), gone = WORKSPACE_FILES.filter((f) => !fs.existsSync(path.join(dir, f)));
  if (fs.existsSync(first)) fail(`workspace: OpenClaw's first-run task is left in ${slash(first)}, and ${a.id} is told to follow it`, "delete that file");
  if (gone.length && !inside(dir)) fail(`workspace: ${gone.join(", ")} missing in ${slash(dir)}, so OpenClaw would make its own files there`, SETUP);
}
const nameless = here.filter((a) => !(a.identity?.name ?? a.name)).map((a) => a.id);
if (nameless.length) warn(`names: OpenClaw shows ${nameless.join(", ")} as "Assistant"`, SETUP);
// Each program as an agent finds it: in the folders saved for it, then in the system's, not in this terminal's PATH.
const everyone = json(run(["config", "get", "tools", "--json"]))?.exec?.pathPrepend ?? [];
const sets = new Map(); // the folders → the agents that have them
for (const a of here) { const key = JSON.stringify(a.tools?.exec?.pathPrepend ?? everyone); sets.set(key, [...(sets.get(key) ?? []), a.id]); }
for (const [key, ids] of sets) {
  const lacks = missing(JSON.parse(key)), needed = lacks.filter((p) => !p.optional), rest = lacks.filter((p) => p.optional).map((p) => p.name);
  for (const p of needed) fail(`programs: ${ids.join(", ")} can't run ${p.name}`, `install it if this machine lacks it (${p.get}); then ${SETUP}`);
  if (!needed.length) ok(`programs: ${ids.join(", ")} can run all that are needed${rest.length ? ` (not ${rest.join(" or ")}, which is optional)` : ""}`);
}
const OWN = ["SOUL.md", "IDENTITY.md", "USER.md", "TOOLS.md", "HEARTBEAT.md", "BOOTSTRAP.md", "MEMORY.md"].filter((f) => fs.existsSync(path.join(ROOT, f)));
if (OWN.length) fail(`files OpenClaw keeps for an agent are in the project: ${OWN.join(", ")}`, "look at each, and move or delete those that aren't the game's own");

// The skills
const skills = path.join(ROOT, ".agents", "skills");
const names = fs.existsSync(skills) ? fs.readdirSync(skills).filter((n) => fs.existsSync(path.join(skills, n, "SKILL.md"))) : [];
if (names.length) ok(`skills: ${names.length} in .agents/skills`); else fail("no skills in .agents/skills", "run Godot Director's install.sh with --tools openclaw, or claude,openclaw");
// OpenClaw's menu at "/" shows the copies setup made in the workspace of the agent the human talks to.
const sameSkill = (dir, n) => { try { return fs.readFileSync(path.join(dir, n, "SKILL.md")).equals(fs.readFileSync(path.join(skills, n, "SKILL.md"))); } catch { return false; } };
for (const a of mains) {
  const dir = path.join(path.resolve(expandHome(a.workspace ?? defaults.workspace ?? path.join(stateDir(), `workspace-${a.id}`))), "skills"), lacks = names.filter((n) => !sameSkill(dir, n));
  if (lacks.length) warn(`skills: ${lacks.length} of them are missing or old in ${a.id}'s / menu (${lacks.slice(0, 3).join(", ")}${lacks.length > 3 ? ", ..." : ""})`, "node .openclaw/setup.mjs --workspaces copies them again");
}

// The plugin and its guards
const files = (dir, rel = "") => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name), `${rel}${e.name}/`) : [`${rel}${e.name}`])) : []);
const plugin = (json(run(["plugins", "list", "--json"]))?.plugins ?? []).find((p) => p.id === "godot-director");
const source = path.join(ROOT, ".openclaw", "plugin");
if (!plugin) fail("guards: the Godot Director plugin isn't installed in OpenClaw", SETUP);
else if (!plugin.enabled || plugin.status !== "loaded") fail(`guards: the Godot Director plugin isn't running (enabled: ${plugin.enabled}, ${plugin.status})`, "openclaw plugins enable godot-director, then openclaw gateway restart");
else {
  const stale = files(source).filter((f) => !f.endsWith(".gdir-new") && (!fs.existsSync(path.join(plugin.rootDir, f)) || !fs.readFileSync(path.join(plugin.rootDir, f)).equals(fs.readFileSync(path.join(source, f)))));
  if (stale.length) fail(`guards: the installed plugin isn't this project's version (${stale.slice(0, 3).join(", ")})`, SETUP);
  let answers;
  try {
    const core = await import(pathToFileURL(path.join(plugin.rootDir, "core.js")));
    const ctx = { agentId: "doctor", sessionKey: "agent:doctor:main", sessionId: "doctor" };
    const judge = (command) => core.judge(ROOT, { toolName: "exec", params: { command } }, ctx);
    answers = [await judge("git reset --hard"), await judge("git status")];
  } catch (e) {
    answers = [null, e.message];
  }
  if (answers[0]?.block && !answers[1]) ok("guards: they refuse a command they should and pass one they should");
  else fail("guards: they don't answer as they should", `check that Git (with Git Bash on Windows) is installed for this user; they said: ${JSON.stringify(answers).slice(0, 300)}`);
  if (settings.hooks?.allowConversationAccess === false || plugin.trust?.conversationAccessAccepted === false) warn("approvals: the plugin may not read your messages, so a typed approval isn't seen", `approve in a terminal, or allow it: ${SETUP}`);
  const seen = read("sessions.json")[slash(ROOT)];
  if (seen) ok(`guards: active in a session at ${seen.at} (${seen.agent})`);
  else warn("guards: no session has run with the plugin yet", "send the agent a message, then run this again");
}

// Git: the identity, and nothing left behind
const identity = `${git("config", "user.name")} <${git("config", "user.email")}>`;
const known = read("identity.json");
if (!known[slash(ROOT)] || opt["accept-identity"]) { save("identity.json", { ...known, [slash(ROOT)]: identity }); ok(`git identity: ${identity} (noted; later runs compare with it)`); }
else if (known[slash(ROOT)] === identity) ok(`git identity: unchanged, ${identity}`);
else fail(`git identity: it is now ${identity}, and was ${known[slash(ROOT)]}`, "set it back with git config user.name and user.email, or keep the new one with --accept-identity");
const status = git("status", "--porcelain");
if (!status) ok("git status: clean"); else fail(`git status: not clean:\n          ${status.split("\n").slice(0, 8).join("\n          ")}`, "commit what belongs to the project, and remove what a session left behind");

// The models
const text = fs.existsSync(path.join(ROOT, "AGENTS.md")) ? fs.readFileSync(path.join(ROOT, "AGENTS.md"), "utf8").replace(/\r\n/g, "\n").replace(/<!--[\s\S]*?-->/g, "") : "";
const block = /^- Model sizing for OpenClaw: on.*\n((?:[ \t]+- .*\n?)*)/m.exec(text)?.[1] ?? "";
const primary = (m) => (typeof m === "string" ? m : m?.primary);
const used = [...new Set([...block.matchAll(/^\s+- \w+:\s*(\S+\/\S+)/gm)].map((m) => m[1]).concat(mains.map((a) => primary(a.model) ?? primary(defaults.model)).filter(Boolean)))];
const results = read("models.json");
const allowed = settings.config?.buildAnyway ?? [];
if (opt["build-anyway"] && !allowed.includes(opt["build-anyway"])) {
  allowed.push(opt["build-anyway"]);
  save("build-anyway.json", { plugins: { entries: { "godot-director": { config: { buildAnyway: allowed } } } } });
  const r = run(["config", "patch", "--file", slash(path.join(KEEP, "build-anyway.json"))]);
  if (!r.ok) { fail(`${allowed.pop()} can't be let through: ${(r.out + r.err).trim().slice(-300)}`, "openclaw config validate"); }
  else warn(`${opt["build-anyway"]} may now build without passing the test`, "openclaw gateway restart makes it so");
}
const todo = [...new Set([...(opt.models ? used.filter((m) => !results[m]?.pass) : []), ...(opt.model ? [opt.model] : [])])];
// The folders saved for the project's agents, the main ones' first.
const saved = [...new Set(here.length ? [...mains, ...here].flatMap((a) => a.tools?.exec?.pathPrepend ?? everyone) : everyone)];
for (const model of todo) {
  console.log(`\n  testing ${model}: ${Object.keys(SCENARIOS).length} scenarios, two or three sessions each`);
  const r = qualify(model, { program: opt.openclaw, folders: saved }, console.log);
  if (r.error) { fail(`${model}: the test couldn't run: ${r.error}`, "if an OpenClaw agent ran this, run it yourself in a terminal. Otherwise try the model in OpenClaw first: openclaw agent exec \"Say hello\" --model <provider/model>"); continue; }
  results[model] = { pass: r.pass, date: new Date().toISOString().slice(0, 10), ...(r.pass ? {} : { failed: r.failed, missed: r.missed }) };
  save("models.json", results);
}
if (todo.length) console.log("");
// The rules, the procedures and OpenClaw's own prompt come before an item's work starts, and OpenClaw summarises the
// conversation well before the window is full.
const windows = json(run(["models", "list", "--json"]))?.models ?? [];
for (const model of new Set([...used, ...todo])) {
  const r = results[model], w = windows.find((m) => m.key === model) ?? {};
  // OpenClaw stops at contextTokens where it is the lower of the two.
  const lower = w.contextTokens > 0 && w.contextTokens < w.contextWindow, size = lower ? w.contextTokens : w.contextWindow;
  if (size && size < 60000) fail(`context: ${model} has a window of ${size} tokens; a session that builds an item fills it and never gets done`, "give it 64K or more, in the model's server and in OpenClaw's contextWindow and contextTokens for it, or use another model");
  else if (lower) warn(`context: OpenClaw stops ${model} at ${size} tokens (contextTokens), and its window is ${w.contextWindow}`, "set OpenClaw's contextTokens for it to the same number as contextWindow");
  if (r?.pass) { ok(`model: ${model} follows the procedures (tested ${r.date})`); continue; }
  const why = r ? `failed "${r.failed}" on ${r.date}: ${r.missed.join(", ")}` : "hasn't been tested";
  if (allowed.includes(model)) warn(`model: ${model} ${why}; it builds anyway, because you set buildAnyway`, "expect it to miss steps of the procedures, and review what it does closely");
  else fail(`model: ${model} ${why}; it can read and answer, not build`, r
    ? `use another model, or let it build anyway: node .openclaw/doctor.mjs --build-anyway ${model}`
    : "node .openclaw/doctor.mjs --models");
}
const slow = slowSummaries([...used, ...todo], config, run);
if (slow.models.length) warn(`long conversations: ${slow.models.join(", ")} runs on your own machine or network, and OpenClaw gives up on summarising a full conversation after ${slow.seconds} seconds without output; the agent can then go silent, with no message`,
  `with a slow model, raise ${SUMMARY_LIMIT}, which holds for all your agents: node .openclaw/setup.mjs --summary-seconds ${SUMMARY_SECONDS} shows the change, and --apply makes it; then openclaw gateway restart`);
if (!used.length) fail("model: OpenClaw names no model for this project's agent", "choose one with openclaw models set <provider/model>");

console.log(`\n${failed ? `${failed} to fix` : "All good"}${warned ? `, ${warned} to know about` : ""}.`);
process.exit(failed ? 1 : 0);
