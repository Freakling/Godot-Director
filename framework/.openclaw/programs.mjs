// Godot Director for OpenClaw: the programs the workflow needs, Godot among them, and where they are. setup.mjs saves
// their folders for the project's agents, and doctor.mjs tries each as an agent finds it. framework-owned: replaced on upgrade.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT, inside, slash } from "./openclaw.mjs";
import { findBash } from "./plugin/core.js";

const WINDOWS = process.platform === "win32";
const WINDIR = process.env.SystemRoot ?? "C:\\Windows";

// The Godot that tools/check.sh runs, and where it is named: GODOT_BIN, else tools/godot_bin.local, else godot on the PATH.
export function godotFrom() {
  if (process.env.GODOT_BIN) return [process.env.GODOT_BIN, "GODOT_BIN"];
  let saved = "";
  try { saved = fs.readFileSync(path.join(ROOT, "tools", "godot_bin.local"), "latin1").replace(/[\0\xfe\xff]/g, "").replace(/^\xef\xbb\xbf/, "").split("\n")[0].trimEnd(); } catch { /* none saved */ }
  return saved ? [saved, "tools/godot_bin.local"] : ["godot", "the PATH"];
}

// names: any of them will do. args: what it is run with to see that it works. get: how to install it. optional: the
// workflow does without it. at: a path that is configured, so no folder has to be found for it.
export function programs() {
  const git = WINDOWS ? "winget install Git.Git" : "your package manager, or https://git-scm.com";
  const [godot, from] = godotFrom();
  return [
    { name: "godot", ...(/[\\/]/.test(godot) ? { at: godot } : { names: [godot] }), from, args: ["--headless", "--version"],
      get: 'https://godotengine.org/download, then bash tools/setup-clone.sh "<path to Godot 4.5 or newer>"' },
    { name: "git", args: ["--version"], get: git },
    { name: "bash", args: ["--version"], get: git },
    { name: "grep and the other Unix tools", names: ["grep"], args: ["--version"], get: git },
    { name: "node", args: ["--version"], get: "https://nodejs.org" },
    { name: "gitleaks", args: ["version"], get: `${{ win32: "winget install gitleaks", darwin: "brew install gitleaks" }[process.platform] ?? "https://github.com/gitleaks/gitleaks/releases"}, for the check's scan for secrets`, optional: true },
    { name: "gh", args: ["--version"], get: "https://cli.github.com, for work with GitHub", optional: true },
    // Windows has a python that only opens the Microsoft Store, so it is run to know.
    { name: "python", names: ["python", "python3"], args: ["-c", "print(1)"], get: "https://www.python.org, for scripts an agent writes", optional: true },
  ];
}

const same = (a, b) => { const [x, y] = [a, b].map((p) => path.resolve(p)); return WINDOWS ? x.toLowerCase() === y.toLowerCase() : x === y; };
const isSystem = (dir) => (WINDOWS ? !path.relative(WINDIR, dir).startsWith("..") && !path.isAbsolute(path.relative(WINDIR, dir)) : ["/usr/bin", "/bin", "/usr/sbin", "/sbin"].includes(path.resolve(dir)));

// The files these names stand for in these folders, in the order a shell finds them.
function files(names, folders) {
  const endings = WINDOWS ? [".com", ".exe", ".bat", ".cmd"] : [""];
  return names.flatMap((n) => folders.flatMap((dir) => endings.map((e) => path.join(dir, n + e)))).filter((f) => {
    // Windows can't follow the links in WindowsApps, where a real Python can be too, so there the link itself will do.
    try { fs.accessSync(f, fs.constants.X_OK); return !(WINDOWS ? fs.lstatSync(f) : fs.statSync(f)).isDirectory(); } catch { return false; }
  });
}

const RUN = { cwd: ROOT, stdio: "ignore", timeout: 60000, windowsHide: true };
const ran = (r) => r.status === 0 || r.error?.code === "ETIMEDOUT"; // one that is only slow to start is there

function works(file, args, folders) {
  // Windows' own bash is WSL's, which sees other paths and programs.
  if (WINDOWS && /[\\/]bash\.exe$/i.test(file) && (isSystem(path.dirname(file)) || /[\\/]WindowsApps[\\/]/i.test(file))) return false;
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.toUpperCase() !== "PATH"));
  const opts = { ...RUN, env: { ...env, PATH: folders.join(path.delimiter) } };
  return ran(/\.(bat|cmd)$/i.test(file) ? spawnSync(`"${file}" ${args.join(" ")}`, { ...opts, shell: true }) : spawnSync(file, args, opts));
}

// A configured path is run through bash, as the check runs it, so a path in Git Bash's form (/c/Tools/...) works too.
function worksAt(at, args) {
  try { return ran(spawnSync(findBash(), ["-c", 'exec "$0" "$@"', at, ...args], RUN)); } catch { return false; }
}

// Looks for the programs in this terminal's PATH, whose folders OpenClaw may not have in its own. keep: the folders these agents
// already have. Gives each program with its file (or none), and all folders to save: those kept, and that of each program
// found by name, outside the system's.
export function findPrograms(keep = [], also = []) {
  let gits = []; // bash and the Unix tools, which Git for Windows leaves out of the PATH
  if (WINDOWS) try { const bin = path.dirname(findBash()); gits = [bin, path.join(bin, "..", "usr", "bin")]; } catch { /* listed as missing */ }
  // fnm gives each terminal a folder of its own, a link that is soon gone.
  const real = (dir) => { try { return /fnm_multishells/.test(dir) ? fs.realpathSync(dir) : dir; } catch { return dir; } };
  const search = [...keep, ...gits, ...(process.env.PATH ?? "").split(path.delimiter).filter((d) => path.isAbsolute(d)).map(real)];
  const outside = search.filter((d) => !inside(d)); // a folder of the project is one the agents write to
  const found = [...programs(), ...also.map((name) => ({ name, args: null, get: "its own site" }))].map((p) => {
    if (p.at) return { ...p, file: worksAt(p.at, p.args) ? p.at : undefined };
    return { ...p, file: files(p.names ?? [p.name], outside).find((f) => !p.args || works(f, p.args, search)) };
  });
  const own = [...gits, ...found.filter((p) => p.file && !p.at).map((p) => path.dirname(p.file))];
  const folders = [...keep];
  for (const dir of own) if (!isSystem(dir) && !folders.some((f) => same(f, dir))) folders.push(slash(dir));
  return { found, folders };
}

// The PATH of a program the system starts by itself, which is the least OpenClaw has: the machine's PATH on Windows.
function systemPath() {
  if (!WINDOWS) return ["/usr/bin", "/bin", "/usr/sbin", "/sbin"];
  const key = "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment";
  const out = spawnSync(path.join(WINDIR, "System32", "reg.exe"), ["query", key, "/v", "Path"], { encoding: "utf8", windowsHide: true }).stdout ?? "";
  const value = /REG_(?:EXPAND_)?SZ\s+(.*)/.exec(out)?.[1].trim() ?? `${WINDIR}\\System32;${WINDIR}`;
  return value.replace(/%(\w+)%/g, (all, n) => process.env[n] ?? all).split(";").filter(Boolean);
}

// The programs that don't run for an agent with these folders. An agent gets the first file of that name, so only that one
// counts. A configured path needs no folder, and doctor.mjs runs it by itself (its Godot check).
export function missing(folders) {
  const all = [...folders, ...systemPath()];
  return programs().filter((p) => !p.at && !(p.names ?? [p.name]).some((n) => { const [first] = files([n], all); return first && works(first, p.args, all); }));
}
