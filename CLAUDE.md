> **Installing Godot Director into a game?** Ignore this file and follow `ONBOARDING.md`. This file is
> only for working on Godot Director itself.

# Godot Director (the framework itself)

This repository is Godot Director, the workflow that gets installed into Godot games. It is not a game.

- **Templates, not instructions.** `framework/` and `project/` are templates. The rules, procedures, skills, agents and settings in them are the product being edited here: they're instructions for games, not for this repository, so don't follow them while working on the framework. Claude Code shows `framework/.claude/skills` as nested skills; ignore them here.
- **What's where.**
  - `framework/` holds files installed into games and replaced on upgrade. That's the tool-neutral core (`.godot-director/`, `tools/`, `.githooks/`, `playtesting/README.md`) plus the adapters for Claude Code (`.claude/`) and OpenClaw (`.openclaw/`). The skills, the guard scripts and the role instructions live only in `framework/.claude/`; the installer copies them for a game that uses OpenClaw (`.agents/skills`, `.openclaw/plugin/guards`, `.openclaw/plugin/roles`). `tests/openclaw-plugin.mjs` tests the OpenClaw plugin, and `selftest.sh` runs it.
  - `project/` holds seeds, copied once and then owned by the game.
  - `skills/godot-director/` is the installer skill: `npx skills add Freakling/Godot-Director` installs it for the assistant you choose in the prompt (and lists it on skills.sh), and `.claude-plugin/` makes the same skill a Claude Code plugin. Its name avoids "claude", which Anthropic reserves in skill names. Its only job is fetching Godot Director and running `ONBOARDING.md`; keep it self-contained, because the skills CLI copies only the skill's own folder.
  - `examples/market-day` is a small game that uses the workflow; the self-test runs against it.
  - `TASKS.md` at the root is this framework's own work queue (item format: `framework/.godot-director/tasks.md`); `project/TASKS.md` is the template for games, not this queue.
- **One place per rule.** Rules live in `framework/.godot-director/rules.md`. Each procedure lives in `framework/.godot-director/procedures/`, and the adapters only point at it. Install, migration and upgrade are in `ONBOARDING.md`. If you find a rule copied into a second file, delete the copy and link to the original.
- **Tool-neutral core.** Nothing in `.godot-director/`, `tools/` or `.githooks/` may depend on one assistant. Tool-specific behaviour belongs in that tool's adapter folder.
- **After any change:**
  1. Run `bash selftest.sh <path to Godot 4.5+>`. It must pass.
  2. Add the change to `CHANGELOG.md`, with "Upgrade steps" if games' own files need changing.
  3. For a release, bump `VERSION` and every file that carries the version together: `.claude-plugin/plugin.json` (`version`), `.claude-plugin/marketplace.json` (the plugin's `ref`, `v<version>`) and `skills/godot-director/SKILL.md` (`metadata.version` and the `--branch v<version>` of the clone); also the design document template links (`raw.githubusercontent.com/.../v<version>/project/design/director-gdd.md`) in `README.md`, `project/design/director-gdd.md` and the example's copy; the self-test checks that they match. Once the release pull request is merged, tag the merge commit `v<version>` and push the tag, since the skill and the plugin install that tag. The GitHub release notes must open with a **"How to install"** section covering all three install paths (skill, Claude Code plugin, manual) and the upgrade path for each; new users land there first. Describe assistant support with the canonical wording: "Designed to work with any AI coding assistant that reads `AGENTS.md`. Built and tested on Claude Code, and on OpenClaw on Windows; other assistants are untested." The changelog entry follows it.
  4. If the change affects what a game's files look like, update `examples/market-day` too.
- **Scripts** must run in Git Bash on Windows, in macOS bash 3.2 with BSD tools, and on Linux. Use `/usr/bin/find`, `/usr/bin/sort` and `/usr/bin/tar` instead of the Windows programs with the same names. Avoid GNU-only flags and `declare -A`. Keep process starts few, because they're slow on Windows. Keep files LF (see `.gitattributes`).
- **GDScript** here must compile on Godot 4.5+ (the minimum, for the engine Logger) with `untyped_declaration=2`.
- **No en or em dashes.** Use hyphens (`-`) for ranges, colons or semicolons to join clauses, and commas or parentheses for parenthetical asides. This applies to all text files, including release notes and changelog entries.
