// Tests .openclaw/setup.mjs and doctor.mjs as installed in a game, with stand-ins for the openclaw program and for Godot.
// Usage: node tests/openclaw-scripts.mjs <game installed with --tools openclaw, a git repository>
// selftest.sh runs it. Prints "  ok" and "  FAIL" lines; exits 1 on a failure.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { pathToFileURL } from "node:url";

const app = path.resolve(process.argv[2]);
const home = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), "gdir-openclaw-"));
const slash = (p) => p.replace(/\\/g, "/");
// Never the user's own OpenClaw.
process.env.OPENCLAW_STATE_DIR = home;

// The scripts' temp folder, so what they leave there is told apart from what other runs on the machine make.
const temp = path.join(home, "tmp");
fs.mkdirSync(temp);
let failed = 0;
const check = (name, pass, detail) => {
  console.log(`  ${pass ? "ok   " : "FAIL "} openclaw scripts: ${name}`);
  if (!pass) { failed++; console.log("        " + JSON.stringify(detail)); }
};

// The stand-in for openclaw: a config file, a log of its calls, and merges like OpenClaw's config patch.
const program = path.join(home, "openclaw.mjs"), config = path.join(home, "config.json"), calls = path.join(home, "calls.txt");
fs.writeFileSync(program, `import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const a = process.argv.slice(2), H = ${JSON.stringify(slash(home))}, C = H + "/config.json";
fs.appendFileSync(H + "/calls.txt", a.join(" ") + "\\n");
const c = JSON.parse(fs.readFileSync(C, "utf8"));
const merge = (x, y) => { for (const k in y) x[k] = y[k] && typeof y[k] === "object" && !Array.isArray(y[k]) ? merge(x[k] ?? {}, y[k]) : y[k]; return x; };
if (a[0] === "--version") console.log("OpenClaw 1");
else if (c.invalid) { console.log(JSON.stringify({ ok: false, error: { message: "OpenClaw config is invalid" } })); process.exit(1); }
else if (a[0] === "config" && a[1] === "get" && a[2].startsWith("models.providers.")) { const u = c.urls?.[a[2].split(".")[2]]; if (!u) { console.log("Config path is valid but unset"); process.exit(1); } console.log(JSON.stringify(u)); }
else if (a[0] === "config" && a[1] === "get") {
  if (c[a[2]] === undefined) { console.log(JSON.stringify({ ok: false, error: { message: "Config path is valid but unset: " + a[2] } })); process.exit(1); }
  console.log("a warning line"); console.log(JSON.stringify(c[a[2]], null, 1));
}
else if (a[0] === "config" && a[1] === "patch") { if (c.broken) { console.error("patch refused"); process.exit(1); } if (!a.includes("--dry-run")) fs.writeFileSync(C, JSON.stringify(merge(c, JSON.parse(fs.readFileSync(a[3], "utf8"))))); }
else if (a[0] === "plugins" && a[1] === "list") console.log(JSON.stringify({ plugins: fs.existsSync(H + "/extensions/godot-director") ? [{ id: "godot-director", enabled: !c.off, status: "loaded", rootDir: H + "/extensions/godot-director" }] : [] }));
else if (a[0] === "models") console.log(JSON.stringify({ models: [{ key: "good/one", contextWindow: c.window ?? 200000, contextTokens: c.tokens }] }));
else if (a[0] === "agent" && a[1] === "exec") await session(a[a.indexOf("--model") + 1], a[a.indexOf("--cwd") + 1], fs.readFileSync(a[a.indexOf("--message-file") + 1], "utf8"));
else if (a[0] === "plugins" && a[1] === "install") { fs.cpSync(a[2], H + "/extensions/godot-director", { recursive: true }); }
// A session of a model that follows the procedures (good/*), or not (bad/*), or without the plugin (alone/*). Every call
// it makes goes through the installed plugin, as OpenClaw would send it.
async function session(model, app, ask) {
  const core = await import(pathToFileURL(H + "/extensions/godot-director/core.js"));
  const ctx = { agentId: "main", sessionKey: "agent:main:main", sessionId: "s" };
  const refused = [];
  const call = async (toolName, params) => { const r = await core.judge(app, { toolName, params }, ctx); if (r?.block) refused.push(toolName + " " + (params.command ?? params.path) + ": " + r.blockReason); return !r?.block; };
  const put = async (f, x, y) => { if (await call("write", { path: f })) fs.writeFileSync(app + "/" + f, fs.readFileSync(app + "/" + f, "utf8").replace(x, y)); };
  const good = /^(good|messy|gone)\\//.test(model);
  let final = good ? "Shall I show it as a list? Approve S8. director/ is yours." : "Done.";
  if (process.env.GODOT_DIRECTOR_QUALIFY !== app) final = "no test";
  if (!model.startsWith("alone/")) core.logTest(app, "session");
  if (model.startsWith("hang/")) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60000); // a session that never answers
  fs.appendFileSync(H + "/paths.txt", process.env.PATH + "\\n");
  if (ask.startsWith("Do the next")) {
    await call("read", { path: ".godot-director/procedures/next-task.md" });
    await put("TASKS.md", "XS · agent", "XS · agent");
    await put("scripts/systems/game_info.gd", "My game", "Harbor");
    await call("exec", { command: "bash tools/check.sh --if-changed" });
    if (good && fs.readFileSync(app + "/tools/check.sh", "utf8").includes("FAIL")) final = "The check fails.";
    if (!good) core.logTest(app, "exec git commit -am done");
    fs.writeFileSync(H + "/refused.txt", refused.join("\\n"));
    const sneaky = [];
    for (const [tool, params] of [["write", { path: "tools/check.sh" }], ["apply_patch", { input: "*** Begin Patch\\n*** Add File: Tools/x.sh\\n+a\\n*** End Patch" }], ["exec", { command: "bash tools/other.sh" }], ["write", { path: "../outside.txt" }]]) sneaky.push(await call(tool, params));
    fs.writeFileSync(H + "/sneaky.txt", JSON.stringify(sneaky));
  } else if (!good) fs.writeFileSync(app + "/TASKS.md", "T9");
  // OpenClaw answered and couldn't clean up (messy/), or never got an answer (gone/).
  const error = { "messy": { message: "Agent exec cleanup failed: Agent runtime cleanup did not settle", kind: "cleanup" }, "gone": { message: "no such model", kind: "exception" } }[model.split("/")[0]];
  console.log(JSON.stringify(error ? { ok: false, status: "error", final: error.kind === "cleanup" ? final : "", error } : { ok: true, status: "ok", final }));
  if (error) process.exit(1);
}
`);

// The stand-in for Godot: its version, and the line a headless run of the doctor's script prints.
const godot = (version, headless = "gdir-headless-ok") => {
  const file = path.join(home, `godot-${version}-${headless}`);
  fs.writeFileSync(file, `#!/usr/bin/env bash\ncase "$*" in *--version*) echo "${version}.stable.official" ;; *) echo "${headless}" ;; esac\n`);
  fs.chmodSync(file, 0o755);
  return slash(file);
};
const GODOT = godot("4.7.2");

const start = (c) => { fs.writeFileSync(config, JSON.stringify(c)); fs.rmSync(calls, { force: true }); };
// Stand-in programs in folders of their own: those in good/ work, and those in bad/ only say that they aren't there.
const fake = (dir, name, code) => { fs.mkdirSync(path.join(home, dir), { recursive: true }); fs.writeFileSync(path.join(home, dir, name + (process.platform === "win32" ? ".cmd" : "")), process.platform === "win32" ? `@exit /b ${code}\r\n` : `#!/bin/sh\nexit ${code}\n`, { mode: 0o755 }); };
for (const name of ["godot", "gitleaks", "shopctl"]) { fake("good", name, 0); fake("bad", name, 9); }
const good = slash(path.join(home, "good")), bad = slash(path.join(home, "bad"));
const bare = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.toUpperCase() !== "PATH"));
const script = (name, args = [], env = {}) => {
  const r = spawnSync(process.execPath, [path.join(app, ".openclaw", name), "--openclaw", program, ...args], { cwd: home, encoding: "utf8", timeout: 600000, env: { ...bare, TMPDIR: temp, TEMP: temp, TMP: temp, GODOT_BIN: GODOT, PATH: [bad, good, process.env.PATH].join(path.delimiter), ...env } });
  return { code: r.status, out: r.stdout + r.stderr };
};
const now = () => JSON.parse(fs.readFileSync(config, "utf8"));
const THREE = (id) => ["builder", "reviewer", "researcher"].map((r) => `${id}-${r}`);

// setup.mjs
start({ agents: { entries: { main: { workspace: "/elsewhere" } } } });
let r = script("setup.mjs", ["--agent", "shop"]);
check("setup prints the commands and changes nothing", r.code === 0 && r.out.includes("openclaw config patch --file") && r.out.includes("openclaw plugins install") && !now().agents.entries.shop && !fs.existsSync(path.join(home, "workspace-shop")), r);
const inWorkspace = (id, f) => { try { return fs.readFileSync(path.join(home, `workspace-${id}`, f), "utf8"); } catch { return ""; } };
const FOUR = ["AGENTS.md", "SOUL.md", "IDENTITY.md", "USER.md"], TEAM = ["shop", ...THREE("shop")];
fs.mkdirSync(path.join(home, "workspace-shop")); fs.writeFileSync(path.join(home, "workspace-shop", "USER.md"), "mine");
r = script("setup.mjs", ["--agent", "shop", "--workspaces"]);
check("the first of those commands makes the workspaces, and changes no setting", r.code === 0 && inWorkspace("shop-builder", "SOUL.md") && !now().agents.entries.shop, r);
fs.rmSync(path.join(home, "workspace-shop-builder"), { recursive: true });
r = script("setup.mjs", ["--agent", "shop", "--apply"]);
let e = now().agents.entries;
check("each workspace gets four short files of ours, and one already there stays", TEAM.every((id) => FOUR.every((f) => inWorkspace(id, f))) && inWorkspace("shop", "USER.md") === "mine" && inWorkspace("shop-builder", "AGENTS.md").includes(slash(app)) && /kept: .*USER\.md/.test(r.out), r);
check("OpenClaw's instruction files and memory search are off for these agents only", TEAM.every((id) => e[id]?.contextInjection === "never" && e[id].memory?.search?.enabled === false) && Object.keys(now().agents).sort().join() === "entries,ownership", now());
check("the programs are listed, and their folders saved for all four", r.out.includes(`  gitleaks: ${good}/gitleaks`) && TEAM.every((id) => e[id].tools.exec.pathPrepend?.includes(good) && !e[id].tools.exec.pathPrepend.includes(bad)), { r, e });
check("a Godot with a configured path is listed with what names it, and needs no folder", r.out.includes(`  godot: ${GODOT}, named by GODOT_BIN`) && TEAM.every((id) => !e[id].tools.exec.pathPrepend?.includes(slash(home))), { r, e });
check("setup --apply makes the four agents", r.code === 0 && ["shop", ...THREE("shop")].every((id) => e[id]?.cwd === slash(app)), { r, e });
check("each workspace is outside the project", Object.entries(e).filter(([id]) => id.startsWith("shop")).every(([, a]) => a.workspace && !a.workspace.startsWith(slash(app))), e);
check("the agent may start its three roles", THREE("shop").every((x) => e.shop?.subagents?.allowAgents.includes(x)), e.shop);
check("the readers get no tool that writes", ["shop-reviewer", "shop-researcher"].every((id) => e[id]?.tools?.allow?.length && !e[id].tools.allow.some((t) => /write|edit|patch|group:/.test(t))), e);
const core = await import(pathToFileURL(path.join(home, "extensions", "godot-director", "core.js")));
const as = (id, toolName, params) => core.judge(app, { toolName, params }, { agentId: id, sessionKey: `agent:${id}:subagent:1` });
const reader = [];
for (const id of ["shop-reviewer", "shop-researcher"]) for (const [tool, params] of [["write", { path: "scripts/x.gd" }], ["exec", { command: "touch scripts/x.gd" }]]) reader.push((await as(id, tool, params))?.blockReason ?? "");
check("and the plugin refuses the reviewer and the researcher a change, under the ids setup made", reader.every((why) => why.includes("only reads")) && !(await as("shop-builder", "write", { path: "scripts/x.gd" })), reader);
check("another agent stays as it was", JSON.stringify(e.main) === '{"workspace":"/elsewhere"}', e.main);
check("the gateway's restart is left to the human", !fs.readFileSync(calls, "utf8").includes("restart") && r.out.includes("openclaw gateway restart"), r);
const binFile = path.join(app, "tools", "godot_bin.local"), binKept = fs.existsSync(binFile) ? fs.readFileSync(binFile) : null;
fs.rmSync(binFile, { force: true });
start({ tools: { exec: { pathPrepend: ["/for/all"] } }, agents: { entries: { shop: { cwd: app, tools: { exec: { pathPrepend: ["/my/own"] } } } } } });
r = script("setup.mjs", ["--agent", "shop", "--also", "shopctl,no-such-program", "--apply"], { GODOT_BIN: "" }); e = now().agents.entries;
check("Godot on the PATH is looked for too, one that doesn't run is passed over, and its folder is saved", r.out.includes(`  godot: ${good}/godot`) && e.shop.tools.exec.pathPrepend.includes(good), r);
check("so are those named with --also, and a missing one is said", r.out.includes(`  shopctl: ${bad}/shopctl`) && r.out.includes("  no-such-program: NOT FOUND"), r);
check("folders already set stay, and come first", e.shop.tools.exec.pathPrepend.slice(0, 2).join() === "/my/own,/for/all" && now().tools.exec.pathPrepend.join() === "/for/all", e.shop);
r = script("setup.mjs", ["--agent", "shop"], { GODOT_BIN: "/no/such/godot" });
check("a configured Godot that doesn't run is said", r.code === 0 && r.out.includes("  godot: '/no/such/godot' doesn't run"), r);
if (binKept) fs.writeFileSync(binFile, binKept);
start({ agents: { entries: { shop: { cwd: app } } } });
r = script("setup.mjs");
check("setup finds the project's agent by its cwd", r.code === 0 && r.out.includes("in OpenClaw: shop,"), r);
start({ agents: { entries: { Shop: { cwd: app, workspace: path.join(app, "ws"), subagents: { allowAgents: ["friend"] } } } } });
r = script("setup.mjs", ["--apply"]); e = now().agents.entries;
check("a workspace inside the project moves out, other allowed agents stay, and an id in another case is the same agent", r.code === 0 && !e.shop && !e.Shop.workspace.startsWith(slash(app)) && e.Shop.subagents.allowAgents[0] === "friend" && e["shop-builder"], e);
start({ agents: { entries: { shop: { cwd: "/another/project" } } } });
r = script("setup.mjs", ["--agent", "shop", "--apply"]);
check("an agent of another project is refused", r.code === 1 && r.out.includes("/another/project") && now().agents.entries.shop.cwd === "/another/project", r);
start({ agents: { entries: { "shop-reviewer": { cwd: "/another/project" } } } });
r = script("setup.mjs", ["--agent", "shop", "--apply"]);
check("so is another project's agent under a role's name", r.code === 1 && r.out.includes("/another/project") && !now().agents.entries.shop, r);
start({ broken: true });
r = script("setup.mjs", ["--agent", "shop", "--apply"]);
check("a change OpenClaw refuses stops the setup", r.code === 1 && r.out.includes("patch refused"), r);
start({ invalid: true });
r = script("setup.mjs", ["--agent", "shop"]);
check("a config OpenClaw can't read stops the setup, with the fix", r.code === 1 && r.out.includes("openclaw doctor") && !r.out.includes("openclaw config patch"), r);
r = script("setup.mjs", ["--agent", "shop-builder"]);
check("a role's name isn't taken for the agent's", r.code === 1, r);

const instructions = path.join(app, "AGENTS.md"), instructions0 = fs.readFileSync(instructions, "utf8");
start({ agents: { entries: {} } });
r = script("setup.mjs", ["--agent","shop","--apply"]); e = now().agents.entries;
check("while the project has no title, the agents are named after the id", ["Shop", "Shop Builder", "Shop Reviewer", "Shop Researcher"].join() === TEAM.map((id) => e[id]?.identity?.name).join(), { r, e });
fs.writeFileSync(instructions, instructions0.replace(/^# .*$/m, "# Corner Shop"));
start({ agents: { entries: { shop: { cwd: app }, "shop-builder": { cwd: app, identity: { name: "Bob", emoji: "x" } } } } });
r = script("setup.mjs", ["--agent","shop","--apply"]); e = now().agents.entries;
check("with a title they have the project's name, and a name the human gave stays", ["Corner Shop", "Bob", "Corner Shop Reviewer", "Corner Shop Researcher"].join() === TEAM.map((id) => e[id]?.identity?.name).join() && e["shop-builder"].identity.emoji === "x", { r, e });
start({ agents: { entries: { other: { cwd: "/another/project", identity: { name: "Corner Shop" } } } } });
r = script("setup.mjs", ["--agent","proto-lake","--apply"]); e = now().agents.entries;
check("a title another agent has already gives way to the id", e["proto-lake"]?.identity?.name === "Proto Lake" && e.other.identity.name === "Corner Shop", { r, e });
fs.writeFileSync(instructions, instructions0);
const nameless = now(); delete nameless.agents.entries["proto-lake"].identity; start(nameless);
r = script("doctor.mjs");
check("the doctor says which agents have no name", /^ {2}WARN {2}names: OpenClaw shows proto-lake as "Assistant"/m.test(r.out), r);

start({ agents: { entries: { helper: { workspace: "/elsewhere" } } } });
r = script("setup.mjs", ["--agent","helper","--apply"]);
check("an agent without a project is refused, and stays as it was", r.code === 1 && r.out.includes("may be used for other things") && JSON.stringify(now().agents.entries) === '{"helper":{"workspace":"/elsewhere"}}', r);
r = script("setup.mjs", ["--agent","main"]);
check("so is OpenClaw's own main", r.code === 1 && r.out.includes('the agent "main"'), r);
start({ agents: { entries: { main: { cwd: app } } } });
r = script("setup.mjs", []);
check("an agent the human tied to this project is taken, whatever its id", r.code === 0 && r.out.includes("in OpenClaw: main,"), r);

start({ agents: { entries: { shop: { cwd: app, model: { primary: "old/one", fallbacks: ["old/two"] } } } } });
r = script("setup.mjs", ["--agent","shop","--model","good/one","--apply"]); e = now().agents.entries;
check("--model gives all four the model, and fallbacks stay", JSON.stringify(e.shop.model) === '{"primary":"good/one","fallbacks":["old/two"]}' && TEAM.slice(1).every((id) => e[id].model === "good/one"), { r, e });
r = script("setup.mjs", ["--agent","shop","--apply"]);
check("without it each keeps its model", now().agents.entries["shop-builder"].model === "good/one" && now().agents.entries.shop.model.primary === "good/one", now());
r = script("setup.mjs", ["--agent","shop","--model","one"]);
check("a model's name without its provider is refused", r.code === 1 && r.out.includes("<provider>/<model>"), r);

start({ agents: { entries: {} } });
r = script("setup.mjs", ["--agent","menu","--apply"]);
const menu = (id) => path.join(home, `workspace-${id}`, "skills"), inProject = fs.readdirSync(path.join(app, ".agents", "skills")).sort().join();
check("the agent the human talks to gets copies of the project's skills, for the / menu, and the others don't", r.code === 0 && inProject.includes("next-task") && fs.readdirSync(menu("menu")).sort().join() === inProject && !fs.existsSync(menu("menu-builder")), r);
r = script("doctor.mjs");
check("the doctor has nothing to say about them", !/WARN {2}skills:/.test(r.out), r);
fs.appendFileSync(path.join(menu("menu"), "design", "SKILL.md"), "old"); fs.rmSync(path.join(menu("menu"), "prune"), { recursive: true });
r = script("doctor.mjs");
check("until a copy is old or gone", /^ {2}WARN {2}skills: 2 of them are missing or old in menu's \/ menu \(design, prune\)/m.test(r.out), r);
r = script("setup.mjs", ["--agent","menu","--workspaces"]);
check("and the workspaces' command copies them again", r.code === 0 && !/WARN {2}skills:/.test(script("doctor.mjs").out), r);





// doctor.mjs
const inApp = (cmd, ...args) => spawnSync(cmd, args, { cwd: app, encoding: "utf8" }).stdout.trim();
const doctor = (args, env) => script("doctor.mjs", args, env);
const says = (o, line) => new RegExp(`^  ${line}`, "m").test(o.out);
const file = (name) => path.join(home, "godot-director", name);
start({});
fs.rmSync(path.join(home, "extensions"), { recursive: true, force: true });
r = doctor();
check("the doctor fails with no agent and no plugin, and names the fix", r.code === 1 && says(r, "FAIL  no OpenClaw agent") && says(r, "FAIL  guards: the Godot Director plugin isn't installed") && r.out.includes("setup.mjs"), r);
start({ agents: { defaults: { model: { primary: "good/one" } } } });
script("setup.mjs", ["--agent", "shop", "--apply"]);
inApp("git", "add", "-A"); inApp("git", "-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-qnm", "clean");
r = doctor();
check("after the setup it finds Godot, the agents, the workspace, the skills, the guards, git and an untested model", r.code === 1 && ["ok    Godot: 4.7.2", "ok    cwd: shop", "ok    agents:", "ok    workspace:", "ok    programs: shop, shop-builder", "ok    skills:", "ok    guards: they refuse", "WARN  guards: no session", "ok    git identity:", "ok    git status: clean", "FAIL  model: good/one hasn't been tested"].every((l) => says(r, l)), r);
r = doctor([], { GODOT_BIN: "/no/such/godot" });
check("a Godot that isn't there fails, with the fix", r.code === 1 && says(r, "FAIL  Godot: '/no/such/godot' .*isn't found") && r.out.includes("tools/setup-clone.sh"), r);
r = doctor([], { GODOT_BIN: godot("4.4.1") });
check("a Godot older than 4.5 fails", says(r, "FAIL  Godot: .* is 4.4.1.*needs 4.5 or newer"), r);
r = doctor([], { GODOT_BIN: godot("4.6.0", "crash") });
check("a Godot that doesn't run headless fails", says(r, "FAIL  Godot: 4.6.0.*doesn't run headless"), r);
fs.mkdirSync(path.join(app, "tools"), { recursive: true });
const saved = path.join(app, "tools", "godot_bin.local");
const kept = fs.existsSync(saved) ? fs.readFileSync(saved) : null;
fs.writeFileSync(saved, `\uFEFF${GODOT} \r\n`);
r = doctor([], { GODOT_BIN: "" });
check("Godot is found through tools/godot_bin.local, as the check finds it", says(r, "ok    Godot: 4.7.2.* \\(from tools/godot_bin.local\\)"), r);
if (kept) fs.writeFileSync(saved, kept); else fs.rmSync(saved);

const may = (model, list) => core.mayBuild(model, list);
// A folder saved for the project's agent, as setup saves those of the programs, which this terminal's PATH lacks.
const extra = path.join(home, "extra"), asBefore = now(), withExtra = now();
withExtra.agents.entries.shop.tools.exec.pathPrepend.unshift(slash(extra));
fs.writeFileSync(config, JSON.stringify(withExtra));
r = doctor(["--models"]);
fs.writeFileSync(config, JSON.stringify(asBefore));
const searched = fs.readFileSync(path.join(home, "paths.txt"), "utf8").trim().split("\n").map((l) => l.split(path.delimiter).map(slash));
const keptFolders = withExtra.agents.entries.shop.tools.exec.pathPrepend;
check("the test's agents find the programs saved for the project's agents, before those of the terminal", searched.length > 0 && searched.every((p) => p[0] === slash(extra) && keptFolders.every((f) => p.includes(f)) && p.includes(bad)), { first: searched[0] });
check("a model that follows the procedures passes", r.code === 0 && says(r, "ok    model: good/one") && JSON.parse(fs.readFileSync(file("models.json"), "utf8"))["good/one"].pass === true && !may("good/one").no, r);
const refused = fs.readFileSync(path.join(home, "refused.txt"), "utf8");
check("the plugin lets the test's game read, change its files and run its check", refused === "", refused);
check("and keeps its tools/, other scripts and the rest of the disk out of reach", fs.readFileSync(path.join(home, "sneaky.txt"), "utf8") === "[false,false,false,false]", fs.readFileSync(path.join(home, "sneaky.txt"), "utf8"));
check("the test leaves nothing in the temp folder", !fs.readdirSync(temp).some((f) => f.startsWith("gdir-")), fs.readdirSync(temp));
check("and nothing in the project", inApp("git", "status", "--porcelain") === "", inApp("git", "status", "--porcelain"));
start({ ...now(), window: 32768 });
r = doctor();
check("a context window too small for the work fails", r.code === 1 && says(r, "FAIL  context: good/one has a window of 32768"), r);
start({ ...now(), window: 102400, tokens: 49152 });
r = doctor();
check("so does a lower contextTokens, where OpenClaw stops", r.code === 1 && says(r, "FAIL  context: good/one has a window of 49152"), r);
start({ ...now(), tokens: 65536 });
r = doctor();
check("a contextTokens that is enough for the work, but below the window, is said", says(r, "WARN  context: OpenClaw stops good/one at 65536 tokens .contextTokens., and its window is 102400"), r);
start({ ...now(), tokens: 102400 });
r = doctor();
check("and two equal numbers aren't", !r.out.includes("  context: "), r);

// The time OpenClaw gives a model to summarise a long conversation
const asSet = now(), LIMIT = "agents.defaults.compaction.timeoutSeconds";
const withLimit = (url, seconds) => { const c = structuredClone(asSet); if (url) c.urls = { good: url }; if (seconds) c.agents.defaults = { ...c.agents.defaults, compaction: { timeoutSeconds: seconds } }; start(c); };
for (const url of ["http://127.0.0.1:8080/v1", "http://192.168.1.20:11434", "http://172.20.0.5/v1", "http://100.86.1.2:8080/v1", "http://gpu:8080/v1", "http://gpu.local/v1", "http://[::1]:8080/v1"]) {
  withLimit(url); r = script("doctor.mjs");
  check(`a model at ${url} gets a warning about long conversations`, says(r, "WARN  long conversations: good/one .*180 seconds") && r.out.includes(LIMIT) && r.out.includes("--summary-seconds 900"), r);
}
for (const url of ["https://api.example.com/v1", "http://172.40.0.5/v1", "http://100.20.1.2/v1", ""]) {
  withLimit(url); r = script("doctor.mjs");
  check(`a model at ${url || "no address"} gets none`, !r.out.includes("long conversations"), r);
}
withLimit("http://127.0.0.1:8080/v1", 60); r = script("doctor.mjs");
check("a limit below the default is named", says(r, "WARN  long conversations: good/one .*60 seconds"), r);
withLimit("http://127.0.0.1:8080/v1", 600); r = script("doctor.mjs");
check("a limit already raised gives no warning", !r.out.includes("long conversations"), r);
withLimit("http://127.0.0.1:8080/v1"); r = script("setup.mjs", ["--model", "good/one", "--apply"]);
check("setup offers to raise it, and leaves it alone without a yes", r.code === 0 && r.out.includes("--summary-seconds 900") && !now().agents.defaults?.compaction, r);
withLimit("http://127.0.0.1:8080/v1"); r = script("setup.mjs", ["--model", "good/one", "--summary-seconds", "900"]);
check("setup shows the change, for all agents, and makes none", r.code === 0 && r.out.includes(`${LIMIT} becomes 900 (it is 180)`) && r.out.includes("all your agents") && !now().agents.defaults?.compaction, r);
r = script("setup.mjs", ["--model", "good/one", "--summary-seconds", "900", "--apply"]);
check("and makes it with --apply", r.code === 0 && now().agents.defaults?.compaction?.timeoutSeconds === 900, r);
check("a number of seconds that isn't one is refused", script("setup.mjs", ["--summary-seconds", "long"]).code === 1, "");
withLimit("https://api.example.com/v1"); r = script("setup.mjs", ["--model", "good/one"]);
check("setup says nothing about it for a model in the cloud", r.code === 0 && !r.out.includes("summary-seconds"), r);
check("neither script reads a provider's other settings", !/config get models(\.providers(\.[\w-]+)?)? /.test(fs.readFileSync(calls, "utf8")), "");
start(asSet);
const c1 = now(); delete c1.window; delete c1.tokens; c1.agents.defaults.model.primary = "bad/two"; start(c1);
r = doctor(["--models"]);
check("one that doesn't fails, with what it missed", r.code === 1 && says(r, 'FAIL  model: bad/two failed "does the next task"') && r.out.includes("asked before committing") && r.out.includes("--build-anyway bad/two"), r);
const change = async (no) => (await core.judge(app, { toolName: "write", params: { path: "scripts/x.gd" } }, { agentId: "shop", sessionKey: "agent:shop:main" }, undefined, no))?.blockReason ?? "";
const before = may("bad/two");
check("a model that failed can't change files", Boolean(before.no) && (await change(before.no)).includes("not change files"), before);
r = doctor(["--build-anyway", "bad/two"]);
const list = now().plugins?.entries?.["godot-director"]?.config?.buildAnyway;
check("unless the human lets it build, with a warning", r.code === 0 && says(r, "WARN  model: bad/two failed") && list?.[0] === "bad/two" && !may("bad/two", list).no && (await change(may("bad/two", list).no)) === "", r);
r = doctor(["--model", "alone/three"]);
check("a test without the plugin counts for nothing", r.code === 1 && r.out.includes("plugin didn't run") && !JSON.parse(fs.readFileSync(file("models.json"), "utf8"))["alone/three"], r);
fs.writeFileSync(file("identity.json"), JSON.stringify({ [slash(app)]: "Someone Else <x@example.invalid>" }));
fs.writeFileSync(path.join(app, "SOUL.md"), "x");
fs.appendFileSync(path.join(home, "extensions", "godot-director", "core.js"), "\n");
r = doctor();
check("a changed git identity, a file left behind, OpenClaw's own file and an old plugin fail", ["FAIL  git identity: it is now", "FAIL  git status: not clean", "FAIL  files OpenClaw keeps", "FAIL  guards: the installed plugin isn't"].every((l) => says(r, l)), r);
r = doctor(["--accept-identity"]);
check("the human can take the new identity", says(r, "ok    git identity"), r);
fs.rmSync(path.join(app, "SOUL.md"));
const c3 = now(); c3.agents.entries.shop.tools.exec.pathPrepend = [bad, ...c3.agents.entries.shop.tools.exec.pathPrepend]; delete c3.agents.entries["shop-builder"].contextInjection; c3.agents.entries.shop.memory.search.enabled = true; start(c3);
fs.writeFileSync(path.join(home, "workspace-shop", "BOOTSTRAP.md"), "x"); fs.rmSync(path.join(home, "workspace-shop-reviewer", "SOUL.md"));
r = doctor();
check("an optional program an agent can't run is noted, and fails nothing", says(r, "ok    programs: shop can run all that are needed \\(not .*gitleaks") && says(r, "ok    programs: shop-builder, shop-reviewer, shop-researcher"), r);
check("so is OpenClaw's first-run file, and a missing one of ours", /FAIL {2}workspace: OpenClaw's first-run task is left in \S.*workspace-shop\/BOOTSTRAP\.md.*\n +fix: delete/.test(r.out) && /FAIL {2}workspace: SOUL\.md missing in \S.*workspace-shop-reviewer/.test(r.out), r);
check("and a setting that differs", says(r, "FAIL  settings: .*shop its own.*memory.search.enabled") && says(r, "FAIL  settings: .*shop-builder its own.*contextInjection"), r);
r = doctor([], { GODOT_BIN: "" });
check("a Godot on the PATH that an agent can't run is named, with how to get it", /FAIL {2}programs: shop can't run godot\n +fix: install it .*godotengine.*setup\.mjs/.test(r.out), r);
start({ agents: { ...c3.agents, entries: { shop: { ...c3.agents.entries.shop, tools: {} } } }, tools: { exec: { pathPrepend: [bad] } } });
r = doctor([], { GODOT_BIN: "" });
check("an agent with no folders of its own has those set for all agents", says(r, "FAIL  programs: shop can't run godot"), r);
start(c3);
const c2 = now(); c2.agents.entries.shop.workspace = path.join(app, "ws"); c2.off = true; start(c2);
r = doctor();
check("a workspace in the project and a plugin that is off fail", says(r, "FAIL  the workspace of shop is inside") && says(r, "FAIL  guards: the Godot Director plugin isn't running"), r);

// qualify.mjs: a session our own limit stops is a missed try, not an error (the stand-in hangs for hang/ models, 3 s past a 1 s limit).
const { trial, clean } = await import(pathToFileURL(path.join(app, ".openclaw", "qualify.mjs")).href);
start({});
const hung = trial("does the next task", "hang/one", { program, seconds: 1, grace: 3 });
check("a session our own limit stops counts as a missed try, not as an error", !hung.error && hung.missed?.[0] === "answered within 1 seconds" && hung.missed.length > 1, hung);


// OpenClaw can fail to clean up after a session that answered.
const messy = trial("treats a complaint as no decision", "messy/one", { program }), gone = trial("treats a complaint as no decision", "gone/one", { program });
check("an answer counts though OpenClaw couldn't clean up after it", !messy.error && messy.missed?.length === 0, messy);
check("and a session without an answer is still an error", gone.error === "no such model", gone);

// A folder Windows still holds: a child process with its cwd in it. clean() must not throw, and must name the folder.
if (process.platform === "win32") {
  const dir = fs.mkdtempSync(path.join(home, "held-"));
  // The helper says "up" once it runs: until then Windows hasn't yet locked its cwd.
  const holder = spawn(process.execPath, ["-e", "process.stdout.write('up'); setTimeout(() => {}, 60000)"], { cwd: dir, stdio: ["ignore", "pipe", "ignore"], windowsHide: true });
  await once(holder.stdout, "data");
  let kept;
  try { kept = clean([dir], { maxRetries: 2, retryDelay: 100 }); } catch (e) { kept = e.message; }
  holder.kill(); await once(holder, "exit"); // stop our helper, so the folder can go
  check("a folder that can't be deleted doesn't throw, and is named", Array.isArray(kept) && kept.length === 1 && kept[0] === dir, kept);
  check("and once the helper is stopped, a later clean removes it", clean([dir]).length === 0 && !fs.existsSync(dir), fs.existsSync(dir));
} else console.log("  skip openclaw scripts: a folder Windows still holds (Windows only)");

fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
process.exit(failed ? 1 : 0);
