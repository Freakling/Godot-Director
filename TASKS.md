# Tasks

This is Godot Director's own work queue, for developing the framework itself. It is fed by [Director-Driven Development](https://github.com/Freakling/Director-Driven-Development)'s orchestrator through pull requests. `project/TASKS.md` is a different file: the template shipped to adopters, which never receives these items.

Item format: `framework/.godot-director/tasks.md`. Queue order is priority; reorder by moving items.

**Next IDs:** T68 · B46 · R1

## Queue

### B45 · Twelve checks of the self-test never run · done · XS · agent · med
- Touches: selftest.sh, TASKS.md
- Repro: run `bash selftest.sh` and read its output → expected: every check runs and is counted / actual: twelve checks of the approvals print "expect_line: command not found" or the same for expect_no_line, and aren't counted, and the run still ends with 0 failed
- GDD: (none)
- Source: Director-Driven-Development B127

### T67 · The setup check warns when a slow local model has too little time to summarise a long conversation · done · S · agent
- Depends on: -
- Touches: framework/.openclaw/openclaw.mjs, framework/.openclaw/doctor.mjs, framework/.openclaw/setup.mjs, tests/openclaw-scripts.mjs, ONBOARDING.md, CHANGELOG.md, TASKS.md
- Done when: when a model the project's agents use is served on the user's own computer or network and OpenClaw's time limit for summarising is at its default or lower, the doctor warns that a long conversation can stop without a message, and names the setting and a higher value (test) · onboarding offers to raise it, shows the change first and makes it only on the user's yes (test) · a model in the cloud, or a limit already raised, gives no warning (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T417

### T66 · A short guide to writing a scenario · done · S · agent
- Depends on: T63
- Touches: framework/.godot-director/procedures/autoplay.md, framework/.godot-director/procedures/build.md, framework/.godot-director/rules.md, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: `procedures/autoplay.md` has one section on writing a scenario: which kind to pick, a small example of each kind of step, how to play until something happens, and how a project adds an action of its own (check) · it says to run a short scenario and read its log instead of working out numbers by hand (check) · `build.md` names the section where a builder adds a scenario (check) · its examples come from no real project (check) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T416

### T65 · Autoplay shows Godot's own error when a project file doesn't compile · done · XS · agent
- Depends on: -
- Touches: framework/tools/autoplay.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: when the scenarios, the adapter or the invariants file doesn't compile, the output shows Godot's error with its file and line under the `FAIL` line (test) · the selftest passes with Godot (check)
- GDD: (none)
- Source: Director-Driven-Development T415

### T64 · Autoplay and the screen capture run without a sound device · done · XS · agent
- Depends on: -
- Touches: framework/tools/autoplay.sh, framework/tools/ui_capture.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: both start Godot with its silent audio driver, so a computer without a working sound device gives no error and a run plays no sound out loud (test) · the selftest passes with Godot (check)
- GDD: (none)
- Source: Director-Driven-Development T414

### T63 · A scenario can wait, hold a key and play until something happens · done · L · agent
- Depends on: -
- Touches: framework/tools/autoplay.gd, framework/tools/autoplay_catalog.gd, framework/tools/log_review.gd, project/tools/autoplay_scenarios.gd, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: a scripted scenario can wait for a stretch of game time, hold an input action for a stretch of game time, pass over a step whose action isn't offered at that moment, and repeat a step or a group of steps until a condition on the state holds, at most a number of times the scenario gives (test) · when that number is reached first, the run ends with a finding that names the step, the number of tries and the state (test) · a moment with no action offered is a `no-actions` finding only when it lasts longer than a threshold the project can set, and until then the run waits, in every kind of scenario (test) · a replay repeats the waits, holds and repeats at the same steps (test) · a scenario written before this plays as it did (test) · a mistake in one of the new fields is named when the scenarios are listed (test) · the selftest passes with Godot (check)
- GDD: (none)
- Source: Director-Driven-Development T413

### B44 · An approval typed in OpenClaw's own chat page is never recorded · done · S · agent · high
- Touches: framework/.openclaw/plugin/core.js, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: in OpenClaw's own chat page, have the project's agent register a record summary and type `ok S<n>` → expected: the approval is recorded, as `design.md` says / actual: the summary stays registered and nobody is told why, because the plugin asks for a sender and OpenClaw names none for its own chat page, only the device it has checked
- GDD: (none)
- Source: Director-Driven-Development B126

### B43 · A builder in OpenClaw can be cut off by a time limit · done · XS · agent · med
- Touches: framework/.godot-director/procedures/next-task.md, framework/.openclaw/plugin/core.js, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: in OpenClaw, let the project's agent start a builder for an item whose commands wait for the human's answer → expected: the builder works until it reports / actual: neither the procedure nor the plugin names a time limit, so the agent picks one, the waiting counts, and the builder is stopped with half-written files and no report
- GDD: (none)
- Source: Director-Driven-Development B125

### B42 · In OpenClaw on Windows, the agents are taught commands that OpenClaw refuses · done · S · agent · high
- Touches: framework/.openclaw/plugin/core.js, framework/.claude/hooks/guard-git.sh, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: on Windows, let the project's agent in OpenClaw commit with `git commit -m 'fix: the change (T5)'`, or run `cd <the project>; ls tests; ls tools` → expected: the agent is told forms that OpenClaw accepts, and a refusal names a command that works / actual: the plugin teaches single quotes, which OpenClaw refuses around round brackets, its hint names both commands joined with `;`, and the guard suggests a heredoc. OpenClaw refuses all three, and the agent tries one form after another until its context is full
- GDD: (none)
- Source: Director-Driven-Development B124

### B41 · The project's skills aren't in the menu OpenClaw opens at `/` · done · S · agent · med
- Touches: framework/.openclaw/setup.mjs, framework/.openclaw/doctor.mjs, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: after onboarding, open a chat with the project's agent in OpenClaw and type `/des` → expected: `/design` and the project's other skills are offered, for this agent only / actual: only OpenClaw's own are, because the menu lists the skills of the agent's workspace, and the project's are in `.agents/skills`
- GDD: (none)
- Source: Director-Driven-Development B123

### B40 · The model test always fails when an OpenClaw agent starts it · done · S · agent · high
- Touches: framework/.openclaw/qualify.mjs, framework/.openclaw/doctor.mjs, ONBOARDING.md, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: on Windows, let an OpenClaw agent run `node .openclaw/doctor.mjs --models` → expected: each session that answered is judged, also when OpenClaw can't clean up after it, and when none can be judged the doctor says to run the test in a terminal / actual: "the test couldn't run: Agent exec cleanup failed: Agent runtime cleanup did not settle", though the model had answered
- GDD: (none)
- Source: Director-Driven-Development B122

### B39 · Onboarding doesn't check git's name and email before the first commit · done · XS · agent · low
- Touches: ONBOARDING.md, CHANGELOG.md, TASKS.md
- Repro: run onboarding as a user without a git name and email, such as OpenClaw's own Windows account → expected: onboarding asks for them before it proposes the install commit / actual: the approved commit fails with "Author identity unknown", and the human is asked after they said yes
- GDD: (none)
- Source: Director-Driven-Development B121

### B38 · The OpenClaw setup doesn't give the four agents the model the human chose · done · S · agent · med
- Touches: framework/.openclaw/setup.mjs, ONBOARDING.md, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: follow onboarding's OpenClaw section and choose a model that isn't OpenClaw's default → expected: setup sets it on the four agents / actual: only the Model sizing block in AGENTS.md is written, and the agents keep OpenClaw's default model
- GDD: (none)
- Source: Director-Driven-Development B120

### B37 · Onboarding turns the human's general OpenClaw agent into the project's agent · done · XS · agent · med
- Touches: framework/.openclaw/setup.mjs, ONBOARDING.md, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: run onboarding from OpenClaw's `main` agent, which the human also uses for other things → expected: it proposes a new id, such as the project's name, and no other agent changes / actual: it proposes `main`, and setup would tie that agent to the project's folder and turn off its memory search
- GDD: (none)
- Source: Director-Driven-Development B119

### B36 · The four OpenClaw agents have no display name, so OpenClaw shows them all as "Assistant" · done · S · agent · med
- Touches: framework/.openclaw/setup.mjs, framework/.openclaw/doctor.mjs, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: run `node .openclaw/setup.mjs --agent shop --apply` and open OpenClaw's agent menu → expected: the first has the project's name and the other three also their role, such as "Shop Builder", and a name the human gave stays / actual: four agents called "Assistant", because setup sets no `identity.name`
- GDD: (none)
- Source: Director-Driven-Development B118

### B35 · The OpenClaw doctor doesn't see a `contextTokens` limit below the model's context window · done · S · agent · med
- Touches: framework/.openclaw/doctor.mjs, ONBOARDING.md, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: in OpenClaw, give a model `contextWindow` 102400 and `contextTokens` 49152, and run the doctor → expected: it says that OpenClaw stops at the lower number / actual: it compares only `contextWindow`, and the conversation is summarised far too early
- GDD: (none)
- Source: Director-Driven-Development B117

### B34 · A few rare commands still get past the command guard · done · S · agent · low
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the guard `cd nowhere; rm -rf .` in the project's folder, `f() (rm notes.md); cd director; f`, or a force push as the text of an alias or piped into `xargs -0 bash -c` or `coproc bash` → expected: refused / actual: they pass; `gh api repos/a/b/merges` with a base and a head, and the GraphQL `mergeBranch` → expected: asked / actual: they pass
- GDD: (none)
- Source: Director-Driven-Development B113

### B33 · The command guard refuses a plain push in a repository with many branches · done · S · agent · med
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: in a repository with 2000 branches, give the guard `git push origin topic a b c d` → expected: it passes, in well under a second / actual: after 6 to 8 seconds it's refused as too long to read in time
- GDD: (none)
- Source: Director-Driven-Development B116

### B32 · Onboarding tells an OpenClaw agent to run a setup command its own guard refuses · done · XS · agent · low
- Touches: ONBOARDING.md, CHANGELOG.md, TASKS.md
- Repro: in a project whose OpenClaw plugin is installed, upgrade from an OpenClaw agent and follow ONBOARDING.md to the Apply step → expected: the agent asks the human to run `node .openclaw/setup.mjs --agent <id> --apply` / actual: the step told the agent to run it, and the plugin refuses it
- GDD: (none)
- Source: Director-Driven-Development B114

### B31 · The doctor's model test crashes when Windows still holds its temporary folder · done · S · agent · med
- Touches: framework/.openclaw/openclaw.mjs, framework/.openclaw/qualify.mjs, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: on Windows, run `node .openclaw/doctor.mjs --model <model>` and let a session hang until the time limit → expected: it counts as a missed try and the test goes on / actual: the test stopped with `EPERM, Permission denied` and gave no result
- GDD: (none)
- Source: Director-Driven-Development B115

### B30 · The prototype procedure doesn't say how to open a prototype's session in OpenClaw · done · S · agent · low
- Touches: framework/.godot-director/procedures/prototype.md, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: in OpenClaw, ask for `/prototype quick-add` and follow Start, step 4 → expected: the steps to talk to an agent in the new folder / actual: it named Claude Code only, and the plugin refuses a session started in another folder
- GDD: (none)
- Source: Director-Driven-Development B95

### B29 · The doctor's model test runs without the programs setup saved · done · XS · agent · low
- Touches: framework/.openclaw/doctor.mjs, framework/.openclaw/qualify.mjs, tests/openclaw-scripts.mjs, CHANGELOG.md, TASKS.md
- Repro: in a terminal without Git's bash on its PATH, run `node .openclaw/doctor.mjs --models` → expected: the test agents find the programs setup saved for the project's agents / actual: they had only the terminal's PATH, so a model could fail for want of bash
- GDD: (none)
- Source: Director-Driven-Development B106

### B28 · After an approval, the notice says no approval covers lines while they are being written · done · S · agent · low
- Touches: framework/.claude/hooks/record-watch.sh, framework/tools/records.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: approve a summary, then write only some of its lines → expected: the notice says the approval is in place and which approved lines are still missing / actual: it said that no approval of the human's covers them
- GDD: (none)
- Source: Director-Driven-Development B109

### T62 · Merging a pull request asks first · done · S · agent
- Touches: framework/.claude/hooks/guard-git.sh, framework/.godot-director/rules.md, README.md, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: `gh pr merge`, and the same through `gh api`, ask the human first, as a push to main does (test) · reading a pull request doesn't ask (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T382

### B27 · A push that names many branches can be refused as too long on a busy machine · done · S · agent · low
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: with the machine busy, give the guard a `git push` with nine words → expected: judged as quickly as a push with two / actual: it started git twice per word in each of three readings, which can pass the guard's 6 seconds
- GDD: (none)
- Source: Director-Driven-Development B102

### B26 · A commit message that puts a reader's name before a secret file's is refused · done · S · agent · low
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the guard `git commit -m` with a message that says "more" and then names an env file → expected: it passes, since a message reads nothing / actual: refused as a read
- GDD: (none)
- Source: Director-Driven-Development B105

### B25 · Rarer ways to run printed text or a moved folder get past the command guard · done · S · agent · low
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the guard `bash <(echo '...')`, `echo '...' > >(bash)`, `echo '...' | bash -c 'bash'` or `f() { echo '...'; }; f | bash` with a force push as the text, or `f() { rm notes.md; }; cd director; f` → expected: refused / actual: they passed
- GDD: (none)
- Source: Director-Driven-Development B107

### B24 · After a cd to a folder that doesn't exist, the command guard loses track of the folder · done · S · agent · low
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: with no `director/art`, give the guard `cd director; cd art; rm a.md` → expected: refused, since the shell is still in `director/` / actual: it passed
- GDD: (none)
- Source: Director-Driven-Development B110

### B23 · In OpenClaw on Windows, nothing tells the agent how to write the Approved line in PowerShell · done · S · agent · med
- Touches: framework/.openclaw/plugin/core.js, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: in OpenClaw on Windows, commit approved lines with the `Approved:` line quoted as in Bash → expected: the commit goes through / actual: PowerShell split the line at its inner quotes and git failed with a pathspec error
- GDD: (none)
- Source: Director-Driven-Development B108

### B22 · In OpenClaw, agents get stuck on `cd <folder> && bash tools/check.sh` · done · S · agent · med
- Touches: framework/.openclaw/plugin/core.js, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: an OpenClaw agent in its project's folder runs `cd <that folder> && bash tools/check.sh` → expected: it is told that it is already in the folder and to run `bash tools/check.sh` alone / actual: OpenClaw answered "approval cannot safely bind this command", also when the human would have said yes
- GDD: (none)
- Source: Director-Driven-Development B111

### B21 · In OpenClaw on Windows, running a script by its path looks like a pass · done · S · agent · med
- Touches: framework/.openclaw/plugin/core.js, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: on Windows, an OpenClaw agent runs `tools\check.sh` by its path, with no `bash` in front → expected: the call is refused, with `bash tools/check.sh` as the command to use / actual: it printed nothing and ended cleanly, which the model reported as a pass
- GDD: (none)
- Source: Director-Driven-Development B112

### B20 · A command piped into a shell, and a cd in a function or a case, get past the command guard · done · M · agent · med
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: give the command guard `echo 'git push --force' | bash`, `f() { cd director; rm notes.md; }; f`, `case x in x) cd director; rm notes.md;; esac`, `sudo -u x git rebase main`, or the PowerShell command `(cd director); Remove-Item notes.md` → expected: refused / actual: they passed
- GDD: (none)
- Source: Director-Driven-Development B101

### B19 · A shell command or the Read tool can read a game's key files · done · S · agent · high
- Touches: framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, selftest.sh, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: give the command guard `cat certs/server.pem` or `Get-Content deploy.key` → expected: refused / actual: they passed, and `settings.json` didn't deny the Read tool `*.pem` or `*.key`
- GDD: (none)
- Source: Director-Driven-Development B104

### T61 · In OpenClaw: a workspace for temporary files, no memory, and programs the agents can find · done · M · agent
- Touches: framework/.openclaw/setup.mjs, framework/.openclaw/doctor.mjs, framework/.openclaw/openclaw.mjs, framework/.openclaw/programs.mjs, framework/.openclaw/plugin, ONBOARDING.md, README.md, PRIVACY.md, tests/openclaw-plugin.mjs, tests/openclaw-scripts.mjs, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: an agent is told that its workspace is for temporary files only and that nothing about the game is remembered outside the project, its OpenClaw instruction files and memory search are off, and setup lists and saves the folders of the programs it needs, Godot among them, which the doctor checks (test) · a real run in OpenClaw passes in a throwaway game (check) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T386

### B18 · A shell command can read a game's env files · done · S · agent · high
- Touches: framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, selftest.sh, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: give the command guard `cat .env.local` or `Get-Content .env` → expected: refused, with `.env.example` still readable / actual: they passed, and `settings.json` didn't deny the Read tool those files either
- GDD: (none)
- Source: Director-Driven-Development B103

### B17 · A long script outlasts the command guard and runs unjudged · done · M · agent · high
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the command guard a 17 KB `bash <<'E'` body with many `$(...)` that ends in `git push --force` → expected: refused within the hook's 10 seconds / actual: the answer took 18 seconds, and a hook that times out blocks nothing
- GDD: (none)
- Source: Director-Driven-Development B100

### B16 · A `<<E` in a commit message hides the commands after it from the command guard · done · S · agent · high
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the command guard `git commit -m 'see <<E'`, then the line `git push --force`, then the line `E` → expected: refused / actual: it passed as a heredoc's text
- GDD: (none)
- Source: Director-Driven-Development B99

### B15 · A cd inside parentheses moves the commands after them in the command guard · done · S · agent · med
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the command guard `(cd src && ls); rm director/notes.md` → expected: refused / actual: it passed; and `(cd director && ls); rm src/a` → expected: passes / actual: refused
- GDD: (none)
- Source: Director-Driven-Development B98

### B14 · The command guard misses a wrapper inside a heredoc a shell runs · done · M · agent · high
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the command guard `bash <<'E'` with `bash -c 'git push --force'` as its body, `bash <<< 'git push --force'` or `cd -- director && rm notes.md` → expected: refused / actual: they passed
- GDD: (none)
- Source: Director-Driven-Development B96

### T60 · The assistant can't read the file with Godot's export passwords · done · S · agent
- Touches: framework/.claude/settings.json, framework/.claude/hooks/guard-git.sh, framework/.openclaw/plugin/core.js, selftest.sh, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Done when: reading `.godot/export_credentials.cfg` is refused in Claude Code and OpenClaw, and an export still works (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T383

### B13 · In OpenClaw, a path that ends in `</arg_value>>` passes the file guards · done · S · agent · high
- Touches: framework/.openclaw/plugin/core.js, framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, README.md, tests/openclaw-plugin.mjs, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: in OpenClaw, have a session write `design/gdd.md</arg_value>>` or read `.env</arg_value>>` → expected: refused, as without the ending / actual: OpenClaw dropped the ending after the plugin had judged the path, so the write and the read went through. An approval request also cut a long command without saying so, and `git -c` asked in Claude Code only
- GDD: (none)
- Source: Director-Driven-Development B94

### B12 · The guard of director/ and .git misses a cd before bash -c, and some heredocs a shell runs · done · S · agent · low
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the command guard `cd director && bash -c 'rm notes.md'`, or `bash <<'EOF'` with `rm -rf director`, or with `cd director` and `touch new` on two lines → expected: refused / actual: they passed, and so did the `cd .git` forms; a heredoc with `rm director/notes.md` was refused already
- GDD: (none)
- Source: Director-Driven-Development B91

### B11 · Ways past the approval gate that the review of SaaSAllTheThings' copy found · done · M · agent · med
- Touches: framework/tools/records.sh, framework/.githooks/commit-msg, framework/.claude/hooks/guard-protected.sh, framework/.claude/hooks/guard-git.sh, framework/.claude/hooks/record-watch.sh, ONBOARDING.md, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: (1) remove TASKS.md once its items are done or proposed, commit, and add it back with new `todo` items; (2) change a `proposed` item's outcome on a branch while main makes it `todo`, and merge without a conflict; (3) write `.godot-director/state/records/S1.approval` in another worktree with the file tool; (4) `cd .godot-director/state && cp x records/S1.approval`; (5) `if git fetch; then git cherry-pick abc123; fi`; (6) `bash <<'E'` with `bash tools/rec*.sh approve S1` as its body; (7) remove record-paths.sh and edit the decisions; (8) on Windows, change the line endings of the decisions to CRLF beside another record file → expected: 1 to 7 refused, 8 free / actual: 1 to 7 passed, and 8 was refused for lines that hadn't changed
- GDD: (none)
- Source: Director-Driven-Development B92

### B10 · An upgrade adds a second heading to .gitignore and .gitattributes · done · XS · agent · low
- Touches: install.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: upgrade a game whose `.gitignore` has the `# Godot Director` lines to a version that adds one → expected: the line goes under the existing heading / actual: a second heading was added
- GDD: (none)
- Source: Director-Driven-Development B87

### B9 · Onboarding makes director/ in a way the guards refuse once they are loaded · done · S · agent · low
- Touches: install.sh, ONBOARDING.md, selftest.sh, tests/openclaw-plugin.mjs, CHANGELOG.md, TASKS.md
- Repro: run onboarding in a game whose hooks are already loaded and that has no `director/` → expected: the folder and its README are made / actual: the command guard and the file guard refuse both
- GDD: (none)
- Source: Director-Driven-Development B85

### B8 · A write inside a substitution gets past the guards of director/ and .git · done · M · agent · med
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: give the guard `echo $(rm director/notes.md)` or `echo $(cp x .git/config)` → expected: refused, as without the substitution / actual: it passed
- GDD: (none)
- Source: Director-Driven-Development B89

### T59 · One onboarding for Claude Code and OpenClaw · done · M · agent
- Touches: ONBOARDING.md, README.md, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: onboarding detects the assistants, has the user confirm them, and ends when the doctor finds nothing to fix (check) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T370

### T58 · The builder, the reviewer and the researcher as OpenClaw agents, a doctor and a model test · done · M · agent
- Touches: framework/.openclaw/setup.mjs (new), framework/.openclaw/doctor.mjs (new), framework/.openclaw/qualify.mjs (new), framework/.openclaw/openclaw.mjs (new), framework/.openclaw/plugin/core.js, framework/.godot-director/rules.md, framework/.godot-director/procedures/design.md, framework/.godot-director/procedures/next-task.md, framework/.godot-director/procedures/refresh-model-sizing.md, project/AGENTS.md, tests/openclaw-scripts.mjs (new), selftest.sh, CHANGELOG.md, TASKS.md
- Done when: setup makes the builder, the reviewer and the researcher as OpenClaw agents, and the last two can't write (test) · the doctor names each problem with its fix, Godot itself included, and tests a model on this framework's own procedures; a model that fails can't change files unless the user overrides it (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T369

### T57 · The installer takes the assistants to install for, and OpenClaw gets a plugin for the rules, guards and approvals · done · L · agent
- Touches: install.sh, framework/.openclaw/plugin/ (new), tests/openclaw-plugin.mjs (new), selftest.sh, CHANGELOG.md, TASKS.md
- Done when: `install.sh --tools` takes `claude`, `openclaw`, both or `none`, an upgrade keeps the choice, and the OpenClaw skills, guards and roles are copies of their one source (test) · in a Godot Director project the plugin gives a session `AGENTS.md`, the rules and the skill triggers, runs the same guard scripts, a guard that can't run blocking the call, and records a typed approval of the owner's only (test) · it leaves other projects alone, those of App Director and SaaSAllTheThings included (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T368

### T56 · Actions that publish ask first, and shell commands stay out of `director/` · done · M · agent
- Touches: framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, framework/.godot-director/rules.md, README.md, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: a push to main, a tag, a GitHub release and a change of git's settings each ask the director first, and reading them or pushing another branch doesn't (test) · a shell command that writes, moves or deletes in `director/` is blocked, also for a project in Windows' temp folder, and reading there passes (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T367

### T55 · `proposed` items, and the procedures write records through the approved summary · done · M · agent
- Touches: framework/.godot-director/rules.md, framework/.godot-director/tasks.md, framework/.godot-director/procedures/, framework/.claude/agents/, ONBOARDING.md, README.md, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: an item the assistant files by itself is `proposed` and no procedure picks it, with the bugs rule and its setting (check) · every procedure that writes records from a conversation registers a summary, shows its lines and waits for the approval (check) · the CHANGELOG has the upgrade steps and the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T366

### T54 · A commit gate for records and the director's approval · done · L · agent
- Touches: framework/tools/records.sh (new), framework/.githooks/pre-commit, framework/.githooks/commit-msg (new), framework/.claude/hooks/record-approval.sh (new), framework/.claude/hooks/record-watch.sh (new), framework/.claude/hooks/record-paths.sh (new), framework/.claude/hooks/guard-protected.sh, framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, framework/tools/setup-clone.sh, project/tools/check.cfg, examples/market-day/.gitignore, examples/market-day/tools/check.cfg, install.sh, selftest.sh, README.md, ONBOARDING.md, CHANGELOG.md, TASKS.md
- Done when: a commit that changes the GDD, the decisions, a confirmed user story where the game keeps them, or an item's status or outcomes is refused unless the director approved a summary with exactly those lines (test) · only a message that is nothing but an approval word, or the question dialog's Approve option, records an approval, and any other message withdraws one that isn't committed yet (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T365

### B7 · Staging a new file changes the check's fingerprint and the import fingerprint · done · S · agent · med
- Touches: framework/tools/check.sh, framework/tools/autoplay.sh, framework/tools/ui_capture.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: in a game with a committed `scripts/a.gd` and a new, untracked `scripts/b.gd`, run `bash tools/check.sh --fingerprint`, then `git add scripts/b.gd` and run it again → expected: the same hash, since no file's content changed / actual: a different hash, because `fingerprint()` hashes the paths in the order `git ls-files -c -o --exclude-standard` prints them, untracked files first, so `--if-changed` misses and the pre-commit hook runs the whole check again; `import_fingerprint()` orders its list the same way, so staging a new asset or script runs the import pass again
- Found in: Director-Driven-Development B69 (the review of App-Director's fast check tier)
- GDD: (none)
- Source: Director-Driven-Development B69

### B6 · A check failure doesn't always say why · done · M · agent · med
- Touches: framework/tools/check.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Repro: a parallel run where a test group's Godot exits non-zero after its tests finished, and another group's `GDIR-IGNORE` allows that group's error line away → expected: a line naming the group and its status / actual: `check: FAIL (full logs in .godot/godot-director/)` and nothing else; and `--if-changed`, the pre-commit hook and the Stop hook repeating a failure print only "nothing changed since the last failing run", so the agent reruns the tests to learn the reason
- Found in: Director-Driven-Development B68 (The Guildkeeper)
- Done when: every path that sets `failed=1` or `hard_fail=1` prints a line naming what failed or adds to `errors` (test) · a failing run saves its reason lines beside `last-fail`, capped at about 20, and a repeat prints them after the FAIL line, in `--if-changed`, the pre-commit hook and the Stop hook (test) · a leak line at exit, such as `ERROR: 1 RID allocations of type ... were leaked at exit`, counts as an error and stays in the saved reason (test) · the existing wording and exit codes are unchanged (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development B68

### T53 · The release workflow template pins every action by commit · done · S · agent
- Touches: framework/.godot-director/templates/release-workflow.yml, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: every `uses:` in the template is a full commit SHA with its version in a trailing comment, each SHA read from the action's own repository (check) · the selftest fails on a template with an unpinned action and passes on this one (check)
- GDD: (none)
- Source: Director-Driven-Development T318

### T52 · The guard reads a quoted or backslash path to git or a shell as it reads the bare name · done · M · agent
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: `"C:\Program Files\Git\bin\git.exe" -c core.pager=calc log` and `--upload-pack` with a quoted git path, and `"C:\Program Files\Git\bin\bash.exe" -c "git push --force"` and `C:\Git\bin\bash.exe -c ...`, are blocked as the bare names are, with their cases (test) · the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T294

### T51 · The guard blocks a Python with nothing to run · done · M · agent
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: the guard blocks `python3 -`, `python`, `py -3` and the like with no script, no `-c`, no `-m` and nothing fed to it, bare, behind a path, a quote or a wrapper, in a chain, with a time limit or a redirect (test) · `python3 - < x.py`, a pipe into it, a script file, `--version` and `command -v python3` pass (test)
- GDD: (none)
- Source: Director-Driven-Development B66

### T50 · Autoplay and the layout lint reach controls drawn in a SubViewport · done · M · agent
- Touches: framework/tools/ui_lint.gd, framework/tools/autoplay.gd, framework/tools/autoplay_adapter_base.gd, framework/.godot-director/procedures/autoplay.md, selftest.sh, CHANGELOG.md, TASKS.md
- Done when: a game can give a SubViewport a provider, `set_meta(&"godot_director_screen_rect", callable)`, a `Callable` from a `Rect2` in the SubViewport's canvas to the `Rect2` where it shows on screen (an empty `Rect2()` while the page isn't shown), and `UiLint` then lists the SubViewport's controls as elements at their screen rects, so `_press()` clicks them as any other `ui` action, with the same disabled and reached checks, and a click the game doesn't forward into the SubViewport is a `drive` finding that names the provider; the lint's rules read each such control in its own SubViewport's canvas and leave its focus to the game (test) · a SubViewport with no provider is skipped as before, so a game with flat UI sees no change (test) · UI in a 2D SubViewportContainer is covered by the same provider, and a SubViewportContainer with none stays skipped, so no upgrade brings a game new lint findings (test) · `autoplay.md` says how a game adds a provider (check) · the entry sits under 4.10.0, with upgrade steps, and `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T311

### T49 · A session reports processes that outlived the shell that started them · done · M · agent
- Touches: framework/.claude/hooks/orphan-report.sh (new), framework/.claude/settings.json, PRIVACY.md, README.md, selftest.sh, CHANGELOG.md
- Done when: a new SessionStart hook, `orphan-report.sh`, added to the `startup|resume` entry in `settings.json` next to the release check with a timeout of 10, reads the process list (on Windows, where `uname -s` is `MINGW*`, `MSYS*` or `CYGWIN*`, from `powershell.exe -NoProfile -NonInteractive -Command` with `Get-CimInstance Win32_Process`, the age computed from `CreationDate` and a process with none skipped, under `timeout 8` when `timeout` exists; elsewhere from `ps -A -o pid=,ppid=,etime=,comm=`, with `etime`'s `[[dd-]hh:]mm:ss` read into seconds and `comm` reduced to its base name) and lists the processes named python, python3, python3.<n>, pythonw, py, node, bash, sh, godot* or chrome-headless-shell (any case, `.exe` dropped; `chrome-headless`, the name Linux cuts it to, too) that are an hour old or more and whose parent is gone (a ppid of 0 or 1, no row with that pid, or a parent row younger than the process): the oldest ten and how many more, as one line of JSON with `systemMessage` and `additionalContext` ("Tell the human this once, in your first reply, and don't stop them unless the human asks."), ages as `<n> h` up to 48 hours and then `<n> d`, names reduced to `[A-Za-z0-9._-]`, and nothing otherwise; every path ends in exit 0, `GODOT_DIRECTOR_ORPHAN_REPORT=0` exits at once, a missing or failing process tool prints nothing, it stops, signals and writes nothing, and it uses bash 3.2 and BSD tools (check) · `selftest.sh` runs a lane against stand-in `uname`, `powershell.exe` and `ps`, with stand-in `kill`, `taskkill`, `pkill` and `killall` that no case calls: for the Windows and the `ps` shape an hour-old `python3.13` with a dead parent is listed, one with a live parent or 59 minutes old is not, one whose parent row is younger is, unlisted names (`notepad`, `sshd`) are not, eleven orphans print ten and `and 1 more` oldest first, a name with odd characters can't break the JSON, `[[dd-]hh:]mm:ss` reads right in all three shapes, and the off switch and a failed or missing process tool are silent with exit 0; `tools/check.sh` never runs it (check) · the installer installs the hook (check) · `PRIVACY.md` says the hook reads the names, ids and ages of the processes and names `GODOT_DIRECTOR_ORPHAN_REPORT=0`, and the README names the hook (check) · the entry sits under 4.10.0, with upgrade steps, and `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T310

### T48 · A session says when the project is behind the latest release · done · M · agent
- Touches: framework/.claude/hooks/release-check.sh (new), framework/.claude/settings.json, PRIVACY.md, README.md, selftest.sh, CHANGELOG.md
- Done when: a new SessionStart hook, `release-check.sh`, wired in `settings.json` with matcher `startup|resume` and a timeout of 10, reads the installed version from the first line of `.godot-director/manifest` (without any ` + unreleased ...` tail) and the latest from `.godot/godot-director/latest-release`, refreshed at most once a day (missing or a day old) with `git ls-remote --tags --refs` for `refs/tags/v*` under `timeout 5` when `timeout` exists, keeping the highest `v<major>.<minor>.<patch>` by numeric fields and ignoring other tags; a failed lookup keeps the old value and touches the file, so an offline machine pays for one try a day; when the latest is above the installed version it prints one line of JSON with `systemMessage` and `additionalContext` (the text, and "Tell the human this once, in your first reply."), otherwise nothing; every path ends in exit 0, `GODOT_DIRECTOR_RELEASE_CHECK=0`, a missing manifest or no version line exits at once, and the hook uses bash 3.2 and BSD tools (check) · `selftest.sh` runs a lane against a stand-in git that records its calls: behind warns with the JSON, 1.9.0 against 1.14.0 warns and the reverse doesn't, equal and newer are silent, ` + unreleased (abc)` and a CRLF manifest read as their version, a fresh cache doesn't call git, a day-old cache calls it once, a failed git prints nothing and isn't asked again that day, other tags are ignored, the off switch and a missing manifest are silent, and `tools/check.sh` never runs it; the installer installs the hook and git ignores its cache (check) · `PRIVACY.md` says it sends nothing apart from the release check and has a Release check paragraph naming `GODOT_DIRECTOR_RELEASE_CHECK=0`, and the README names the hook and its privacy line (check) · the entry sits under 4.10.0, with upgrade steps, and `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T308

### T47 · The guard blocks any Python that reads its script from a heredoc · done · M · agent
- Touches: framework/.claude/hooks/guard-git.sh, framework/.godot-director/rules.md, selftest.sh, CHANGELOG.md
- Done when: `guard-git.sh` blocks `python`, `python3`, `python3.13`, `pythonw` and `py` (with or without `.exe`, bare or behind a path or a wrapper, quoted or not) reading their script from a heredoc, a here-string or a piped heredoc, in the Bash and PowerShell tools, whatever the body, in place of the empty-body check, so a quoted multi-line string after the header no longer hides it (check) · a time limit above it doesn't exempt it (check) · a script file fed data from a heredoc, `-c`, `-m`, `--version` and a message, a quoted `echo` or `grep`, or a `cat` body that names the form still pass (check) · the refusal says why and names the forms that work (check) · `rules.md` › Commands that may run long names the rule in place of the empty heredoc probe (check) · the entry sits under 4.10.0, and `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T309

### T46 · Subagents write no shell heredocs, and the background commands they leave are stopped · done · M · agent
- Touches: framework/.godot-director/rules.md, framework/.godot-director/procedures/build.md, research.md, review.md and next-task.md, framework/.claude/agents/builder.md, researcher.md and reviewer.md, CHANGELOG.md
- Done when: `rules.md` › Doing the work has a Shell commands bullet: files are written with the file tools, never with a shell heredoc or an `echo` or `printf` redirect of multi-line content; a multi-line script goes in a file first; every shell call is one short command, and the only long runs are the check, an autoplay run and an export, each with an explicit long timeout or in the background; a command moved to the background is stopped before a report or the end of a turn (check) · `build.md` says it before step 1, has a step 8 before Report that stops a command moved to the background and never reports while one is alive, and a `Background:` line in the report (check) · `research.md` › Core procedure and `review.md` say it in one sentence each (check) · `next-task.md` › 3. Build stops what a subagent left in the background before it deletes `.godot/godot-director/building` and moves on, tool-neutral, with TaskStop named in its In Claude Code bullet, and the Review and Research items steps point to it (check) · `builder.md`, `researcher.md` and `reviewer.md` each carry one line with the rule, and their tools lists are unchanged (check) · the entry sits under 4.10.0, and `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T306

### T45 · The Stop hook runs the check only for the session that changed the code · done · M · agent
- Touches: framework/.claude/hooks/stop-check.sh, framework/.claude/hooks/session-touched.sh (new), framework/.claude/settings.json, framework/.godot-director/rules.md, README.md, selftest.sh, CHANGELOG.md
- Done when: the Stop hook runs the project check only when this session itself wrote or edited a code, scene or data file (`.gd`, `.tscn`, `.scn`, `.tres`, `.res`, `.gdshader`, `.gdshaderinc`, `project.godot`, the hook's present list) since its last passing check: a new hook, `session-touched.sh`, on Edit, Write, MultiEdit and NotebookEdit records the paths the tool touched in `.godot/godot-director/sessions/<session_id>.touched` (the hook input's `session_id`), and for Bash and PowerShell a PreToolUse snapshot of `git status --porcelain --untracked-files=all` and the same hook after the command record the source files that are new in the list or modified since (one `find -newer` for all of them); a session that touched only docs (design/, TASKS.md, `*.md`, assets such as `.png`) never triggers the check; the builder marker, the fingerprint (the same failure isn't reported twice), `GODOT_DIRECTOR_STOP_CHECK=0`, the prototype exit and the exit 0 when tools/check.sh is missing keep working; no or a malformed `session_id` behaves as before; the session's record is removed when the check passes, and records older than a day are ignored and deleted (check) · in a design session that edits only Markdown while another session has uncommitted code, scenes or data in the same folder, the Stop hook exits at once without running the check, tested with scripted hook input; a session that edits a `.gd` file still gets the check and is blocked once on failure; a Bash command that creates a `.gd` file is recorded; a passing check removes the record; a record older than a day is ignored; no session_id behaves as before; settings.json wires the hook; both hooks use no bash 4 form or GNU-only flag; the installer installs the hook and git ignores the records; `selftest.sh` passes (check) · the entry sits under the Unreleased heading, with upgrade steps
- GDD: (none)
- Source: Director-Driven-Development T295

### T44 · A quoted path with a space, or a backslash path, can't hide git from the guard · done · S · agent
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md
- Done when: the guard blocks `"C:\Program Files\Git\bin\git.exe" push --force`, `& 'C:\Program Files\Git\bin\git.exe' push --force` and `C:\Git\bin\git.exe push --force` in the Bash and PowerShell tools, as it blocks the bare name, with their cases in `selftest.sh` (check) · `& 'C:\Program Files\Git\bin\git.exe' status`, `"C:\Program Files\Git\bin\git.exe" log -1`, a commit message naming the path, `echo "C:\Program Files\Git"` and `c\at README.md` still pass, and a quoted Godot path under `timeout 120` still passes while the same run without a timeout is blocked (check) · `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T293

### T43 · The variable command name rule skips a global option's value · done · XS · agent
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md
- Done when: `cname_judge` skips the value of each global option that `var_segment` skips (`-C`, `-c`, `--git-dir`, `--work-tree`, `--namespace`, `--config-env`, `--attr-source`, `--super-prefix`) before it looks for the git subcommand (check) · `G=$(cat tools/godot_bin.local); "$G" --work-tree . restore .` and `G=$(cat tools/godot_bin.local); "$G" --git-dir .git branch -D x` are blocked, and `G=$(cat tools/godot_bin.local); timeout 120 "$G" --headless --script tests/run.gd` still passes, with their cases in `selftest.sh` (check) · `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T289

### T42 · The selftest runs in under fifteen minutes · done · M · agent
- Touches: selftest.sh
- Done when: `bash selftest.sh <path to Godot>` finishes in under fifteen minutes on a machine with nothing else running, with the same cases and the same output lines in the same order, so that only the time changes (check) · the sections run side by side as lanes, each in its own copy of the installed example, its own scratch folder and its own `user://` folder, and their output is printed in the sections' order (check) · the guard cases run from a pool of workers, and the guard's time on a long file body is measured before the lanes start (check) · `SELFTEST_LANES=1` runs the lanes one by one, `SELFTEST_ONLY` runs the lanes it names and `SELFTEST_TIMES=1` prints when each lane started and ended (check) · `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T291

### T41 · The docs call it the guard, since it reads PowerShell too · done · XS · agent
- Touches: framework/.godot-director/rules.md, framework/.claude/agents/builder.md, README.md, selftest.sh, CHANGELOG.md
- Done when: `rules.md`, the builder agent and README.md say "the guard" where they said "the Bash guard", since the guard reads the PowerShell tool's commands as well (check) · the comment on the one-file run in `selftest.sh` says the same (check) · `selftest.sh` passes (check)
- GDD: (none)
- Source: Director-Driven-Development T287

### T40 · Record only after the director approves a summary · done · M · agent
- Touches: framework/.godot-director/rules.md, framework/.godot-director/procedures/design.md, framework/.godot-director/procedures/research.md, framework/.godot-director/procedures/next-task.md, framework/.godot-director/procedures/drift-reset.md, framework/.godot-director/procedures/ui-design.md, framework/.godot-director/procedures/playtest.md, framework/.godot-director/procedures/function-check.md, framework/.godot-director/procedures/export.md, framework/.godot-director/procedures/release.md, framework/.godot-director/procedures/align.md, ONBOARDING.md, README.md, framework/playtesting/README.md, framework/.claude/skills/design/SKILL.md, examples/scenarios.md, selftest.sh, CHANGELOG.md
- Done when: `rules.md` › The human decides has the rule that nothing is written without the director's explicit approval, right after the design-call bullet (check) · `design.md` holds each answer in the conversation instead of recording a part, has a Summary and approval section between For each question and Record each decision in one change, and Finish writes and commits what the approved summary lists; the research note and its `R<n>` item, the stories validation, the prototype harvest and turning user stories on or off (the switch, the stories file, the GDD link and the items' `Stories:` lines) wait for the summary (check) · `research.md` (a standalone `/research` too), `next-task.md` › Report `blocked`, `drift-reset.md` (one summary with the decisions, the GDD diff and the rebuild plan, then one commit; the postmortem's checks and items get their own), `ui-design.md`, `playtest.md` (bugs no longer filed straight away), `function-check.md`, `align.md` (the mechanical fixes are part of the summary) and `ONBOARDING.md` (the interview's records are drafts until a Summary and approval subsection) carry the pointer to it (check) · `export.md` › Set up exports and `release.md` › Set up release put a summary and its approval between the last round and "Write it down", with the open question and the item a skipped step leaves (check) · the design skill's description names the approval, and the README, `playtesting/README.md` and `examples/scenarios.md` describe the new behaviour (check) · `selftest.sh` checks the rule, the section and each pointer, and passes (check)
- GDD: (none)
- Source: Director-Driven-Development T282

### T39 · The guard and the deny rules reach the PowerShell tool, and a continuation, a tab or a PowerShell read can't hide from it · done · L · agent
- Touches: framework/.claude/settings.json, framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md
- Done when: `framework/.claude/settings.json` runs `guard-git.sh` for a `PowerShell` matcher next to the `Bash` and `Monitor` ones, and every Bash deny and ask rule has a `PowerShell(...)` twin, with no PowerShell allow rule; the guard closes the gaps Director-Driven-Development closed in its B25, B27 to B40, B42 to B52, B55 and B60 (a line continuation, a tab, PowerShell's readers and backtick, comments, command substitutions, variables, shell wrappers, wait loops, heredoc bodies, git configuration and program flags, git push --mirror and --delete, a quoted or capitalised name, Invoke-Expression), with the read fixes in its credential-store check, including the readings of a continued command (as written, as joined, and joined from each line after a comment), and reads Godot Director's own rules (the whole-tree restore and checkout, branch and worktree rules, and a direct Godot run without a time limit) the same way; Godot Director's existing guard cases still pass, and every new case is in the selftest, run in parallel batches; the hook uses no bash 4 form (case conversion, a negative substring offset, a quoted replacement string) and starts no other process; the selftest passes (check)
- GDD: (none)
- Source: Director-Driven-Development T278

### T38 · A prototype routine, apart from real building · done · M · agent
- Touches: framework/.godot-director/procedures/prototype.md (new), framework/.claude/skills/prototype/SKILL.md (new), framework/tools/prototype.sh (new), framework/.githooks/pre-push (new), framework/.godot-director/rules.md, framework/.godot-director/tasks.md, framework/.godot-director/procedures/design.md, framework/.godot-director/procedures/build.md, framework/.githooks/pre-commit, framework/tools/setup-clone.sh, framework/.claude/hooks/stop-check.sh, framework/.claude/hooks/guard-git.sh, framework/.claude/hooks/guard-protected.sh, framework/.claude/settings.json, examples/market-day/.gitignore, README.md, ONBOARDING.md, selftest.sh, CHANGELOG.md
- Done when: a tool-neutral `prototype.md` procedure and a `/prototype` skill: `/prototype <name>` creates a git worktree beside the game on a new `proto/<name>` branch from the local `main` (no upstream; when `origin/main`, as last fetched, is ahead, it creates nothing and offers `git pull --ff-only`, which the director approves, or starting from main as it is), copies the saved Godot path, runs `bash tools/setup-clone.sh` there, writes and commits its `PROTOTYPE.md` (what we're trying, how it felt, what to keep), and starts or tells the director how to open a session in that folder; it refuses an invalid name and one whose branch or folder exists (check) · a prototype is a linked worktree on a `proto/` branch with `PROTOTYPE.md` at its root (`bash tools/prototype.sh here`); its session reads In a prototype session first, the loop in `rules.md` is off there (no items, records, builder or reviews), commits need no approval, the game can run (the director plays it, `bash tools/autoplay.sh` plays it, `bash tools/check.sh --only tests/<file>.gd` runs one test file) and `/ui-design` captures before and after are offered where the game has screens, the pre-commit hook skips the check but keeps the staged secrets scan and blocks a commit while `.gitleaksignore` or `.gitleaks.toml` differs from main's or a staged line has a `gitleaks:allow` comment, the Stop hook skips the check, the guard stays on and the Edit and Write guard refuses `.githooks/`, `.claude/`, `tools/prototype.sh`, `tools/setup-clone.sh`, `.gitleaksignore` and `.gitleaks.toml` there (`prototype.sh harvest` and `list` name any that differs from main's), a pre-push hook refuses a `proto/` branch or any commit only a `proto/` branch has, and nothing is merged; gitleaks, optional everywhere else, is required here: `start` refuses without it and unless main has the hooks committed and this clone's pre-commit and pre-push hooks (in `.git/hooks`, or in `core.hooksPath` when it isn't `.githooks`) run `.githooks/pre-commit` and `.githooks/pre-push`, whoever wrote them, saying exactly what to add (a stdin-safe line for pre-push), and the pre-commit hook blocks a prototype's commit while gitleaks is missing; setup-clone installs the hooks even when it finds no Godot, leaves a foreign hook that already runs ours and prints the line to add to one that doesn't (check) · `/prototype harvest <name>` in the main session reads the prototype's diff against main and its notes and runs the design procedure on them, proposing GDD changes, decisions, items and, in a game that uses them, user stories, each naming the prototype (`Prototype: proto/<name>`), built from main like any item with the builder reading the prototype's diff as a reference, and files nothing without the director; it then offers to remove the worktree, never forced (the guard blocks `git worktree remove --force` in any form, brace expansion and `$IFS` included), and, since the guard keeps branch deletion and overwrites with the director, the director runs `git branch -D` themselves; `/prototype list` shows the prototypes; the guard also reads a git command on a tab-indented later line, a tab between the words and a flag before a line break, and a quoted or split `-n` or `--no-verify` as the flag; `rules.md`, the item format, the README and ONBOARDING describe it; `selftest.sh` checks the procedure, the skill, the hooks, the guard and the script on throwaway repositories, one in a folder with a space, and passes (check)
- GDD: (none)
- Source: Director-Driven-Development T266

### T37 · User stories, if onboarding turns them on · done · L · agent
- Touches: framework/.godot-director/templates/user-stories.md (new), framework/tools/stories.sh (new), framework/.godot-director/tasks.md, framework/.godot-director/rules.md, framework/.godot-director/procedures/design.md, framework/.godot-director/procedures/next-task.md, framework/.godot-director/procedures/build.md, framework/.godot-director/procedures/playtest.md, framework/.godot-director/procedures/function-check.md, framework/.godot-director/procedures/align.md, framework/.godot-director/procedures/ui-design.md, framework/.godot-director/procedures/drift-reset.md, framework/.claude/skills/design/SKILL.md, framework/.claude/skills/align/SKILL.md, framework/.claude/settings.json, framework/playtesting/README.md, project/AGENTS.md, project/tools/check.cfg, examples/market-day/design/user-stories.md (new), examples/market-day/AGENTS.md, examples/market-day/design/gdd.md, examples/market-day/TASKS.md, examples/market-day/.gitignore, ONBOARDING.md, README.md, selftest.sh, CHANGELOG.md
- Done when: onboarding asks once whether the game uses user stories, says what they are for, and records the answer in AGENTS.md › Project rules as `- User stories: on` or `off` (check) · with them on, `design/user-stories.md` comes from a framework-owned template with a worked example (a header with the next story ID and the date and commit the stories were last validated, the value in one paragraph per role, the roles, and a table per Design Pillar or system with the ID, the story "As a player I ..., so ..." and the date the director confirmed it, or `unconfirmed`), the GDD links it, the item format gains `Stories:`, the design procedure drafts the stories a design needs, a feature item with no story gets one drafted before it is built, the director validates on a cadence (`bash tools/stories.sh --due`, `[stories] every`, 10 by default) and in each playtest and function check ("still right?"), align lists stories no item serves, feature items with no story and stories unconfirmed past the cadence, and a game already underway gets its stories written from the code, unconfirmed (check) · with them off, no file is seeded, no item needs `Stories:`, `--due` says they are off and nothing asks; `selftest.sh` checks both settings and passes (check)
- GDD: (none)
- Source: Director-Driven-Development T263

### B3 · Log review dirties the committed signatures file on every run · done · S · agent · high
- Touches: framework/tools/log_review.gd, framework/tools/log_review.sh, framework/.godot-director/procedures/autoplay.md, project/playtesting/signatures.tsv, examples/market-day/playtesting/signatures.tsv, README.md, selftest.sh, CHANGELOG.md
- Repro: on a clean tree, run autoplay and `bash tools/log_review.sh` on a run whose findings are all in `playtesting/signatures.tsv` → expected: `git status` stays clean / actual: the file's `last_seen_build` column is rewritten, so builders restore it with `git checkout --` (about 40 prompts in one session)
- Found in: ad hoc (The Guildkeeper, on 4.5.0 / 6a4473d)
- GDD: (none)

### B4 · The settings template asks before a single-file restore or checkout · done · XS · agent · med
- Touches: framework/.claude/settings.json, framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md
- Repro: `git checkout -- <one file>` or `git restore --staged <file>` in a game → expected: runs, since the guard blocks the destructive forms / actual: a permission prompt every time, which a game can't allow locally because an allow rule can't override an ask rule
- Found in: ad hoc (The Guildkeeper)
- GDD: (none)

### B5 · The guard reads a heredoc body as git commit -n · done · S · agent · med
- Touches: framework/.claude/hooks/guard-git.sh, selftest.sh, CHANGELOG.md
- Repro: a Python heredoc whose text has "commit" and later ` -len (x)` → expected: allowed / actual: refused as `git commit -n`, because the flag tests blank quoted strings but not heredoc bodies
- Found in: ad hoc (The Guildkeeper)
- GDD: (none)

### T36 · One test file runs with `bash tools/check.sh --only` · done · S · agent
- Touches: framework/tools/check.sh, framework/tools/check.gd, framework/.claude/hooks/guard-git.sh, framework/.claude/agents/builder.md, framework/.godot-director/procedures/build.md, framework/.godot-director/rules.md, README.md, selftest.sh, CHANGELOG.md
- Done when: `bash tools/check.sh --only tests/<file>.gd` (repeatable) runs just those tests under the check's time limit, with exit codes 0, 1 and 3, and records nothing for `--if-changed` (check) · the build procedure, the rules, the builder agent and the guard's refusal of a direct Godot run name it (check) · `selftest.sh` covers a pass, several files, a failing and a broken test, and the refusals (check)
- GDD: (none)

### T35 · The check and the pre-commit hook scan for secrets when gitleaks is installed · done · M · agent
- Touches: framework/tools/check.sh, framework/.githooks/pre-commit, project/.gitleaks.toml (new), project/tools/check.cfg (+[gitleaks] min-version), examples/market-day/.gitleaks.toml (new), ONBOARDING.md, README.md, selftest.sh, CHANGELOG.md
- Done when: with gitleaks installed, a credential in a game (a store upload key, an API token in a script or a config file) fails the check, which lists it as file:line with the value redacted, and is blocked by the pre-commit hook on every commit, whatever is staged (check) · without gitleaks both print a note that names the install and go on, and a gitleaks that is installed but too old or can't scan makes the check exit 3 (check) · `selftest.sh` proves the check and the hook with a secret assembled at run time, with a stand-in gitleaks and, when it is installed, the real one (check)
- GDD: (none)
- Source: Director-Driven-Development T247

### T34 · The guard and the Read rules keep the agent out of the gh, git credential and SSH stores · done · S · agent
- Touches: framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, selftest.sh, CHANGELOG.md
- Done when: the settings template denies the Read tool `~/.ssh/**`, `~/.git-credentials`, `~/.config/git/credentials`, `~/.config/gh/**` and `~/AppData/Roaming/GitHub CLI/**` (check) · the guard hook blocks shell reads of those stores (`cat`, `head`, `tail`, `less`, `more` and `strings`, however the path is written) and the commands that print a stored credential (`gh auth token`, `gh auth status -t`, `git credential fill` or `get`), for every Bash command, not only git ones (check) · `selftest.sh` covers each block and each pass case through the guard, and checks the five Read rules (check)
- GDD: (none)
- Source: Director-Driven-Development T241

### T33 · The guard blocks the git flags that write or read any file · done · M · agent
- Touches: framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, selftest.sh, CHANGELOG.md
- Done when: the guard hook blocks the git flags that write a file (`--output`), read a file outside the repository (`--no-index`, `commit -F` and `--file`, a `git diff` of a path outside it) or run a configured command (`--ext-diff`), and passes the plain forms the procedures use (`git commit -F -`, `git commit -m "..."`) (check) · the settings template denies `Bash(git *--output*)`, `Bash(git *--no-index*)`, `Bash(git *--ext-diff*)` and `Bash(git commit *--file*)` (check) · `selftest.sh` feeds the hook each case, and fails when the template allows a wildcard git rule (`git diff *`, `git log *`, `git show *`, `git stash *`, `git commit *`) without all four deny rules (check)
- GDD: (none)
- Source: Director-Driven-Development T234

### T32 · The check names a Godot process that exits without an error line · done · S · agent
- Touches: framework/tools/check.sh, selftest.sh, CHANGELOG.md
- Done when: when the import pass, the load pass, a test group or the layout lint exits non-zero (a crash such as a segmentation fault included) and its log has no error line the scan reports, the check prints one line naming that process, its exit status and its log before the FAIL, instead of a FAIL with no reason; the selftest covers a load pass and a test group that exit non-zero with a clean log (test)
- GDD: (none)
- Source: Director-Driven-Development T218
- Found in T190: the load pass's Godot process crashed after its report once in 12 runs on The Guildkeeper, and the check failed with no error line.

### T31 · The check plays its autoplay scenarios beside the tests · done · M · agent
- Touches: framework/tools/check.sh, framework/tools/autoplay.sh, project/tools/check.cfg, selftest.sh, CHANGELOG.md
- Done when: with `[autoplay] check_in_check` on, a parallel run starts the autoplay scenarios (smoke and those `enforce` names) as soon as the import and load pass are clean, in their own process beside the test jobs (one fewer test job, so the CPU count isn't exceeded), and their result joins the report with exit codes unchanged; a serial run plays them after the tests as before (test) · measured on The Guildkeeper's scratch copy before and after (check)
- GDD: (none)
- Source: Director-Driven-Development T190
- Measured on The Guildkeeper (12 CPUs, 394 test files, smoke enforced, alternating runs): 161, 166 and 170 s with the scenarios after the tests (12 test processes plus the load pass, then autoplay alone for about 22 s); 141 and 142 s beside them (11 test processes plus the load pass, autoplay from about 112 s to 134 s). A third run beside them ended FAIL at 142 s when the load pass's Godot process crashed (a segmentation fault) after its report, so autoplay was not played.

### T30 · A sweep of autoplay scenarios plays side by side, and the builder doesn't play smoke twice · done · M · agent
- Touches: framework/tools/autoplay.sh, framework/.godot-director/procedures/build.md, framework/.godot-director/procedures/autoplay.md, selftest.sh, CHANGELOG.md
- Done when: `bash tools/autoplay.sh <scenario> <scenario> ...` (and `--all`) runs the scenarios in separate Godot processes at the same time under the one lock and one import check, each with its own user dir, log and run folder, capped at the CPU count, and reports each scenario's result with exit codes unchanged; one scenario behaves as today (test) · `build.md` has the builder play the scenarios the item names once, after the tests pass, in one call, and leave out `smoke` when `tools/check.cfg` › `[autoplay]` has the check play it (check) · measured on The Guildkeeper's scratch copy: a sweep of quest_job, quest_hold, quest_controls and smoke (check)
- GDD: (none)
- Source: Director-Driven-Development T197
- Measured on The Guildkeeper (12 CPUs, windowed runs): the sweep of quest_job, quest_hold, quest_controls and smoke took 462 s as four calls and 124 s as one call.

### T29 · The check can balance its jobs by last run's timings and split a slow test file by test method, opt-in · done · L · agent
- Touches: framework/tools/check.sh, framework/tools/check.gd, project/tools/check.cfg, framework/.godot-director/rules.md, README.md, selftest.sh, CHANGELOG.md
- Done when: the parallel run deals test files longest first by each file's time from the last run (kept in .godot/godot-director/test-times.tsv, unknown files first), sized from its whole-run time so the split count stays stable, opt-in by `[tests] balance` (file order stays the default), each to the job with the least total; a file whose last time is over `[tests] split_over` seconds (default 0, off) runs as shards of its test methods across the jobs, each shard in its own process, its results merged as one; a file with `# gdir: no-split` in its first ten lines runs whole, and `split_over = 0` turns splitting off (test) · on The Guildkeeper's scratch copy the full run's wall time and its slowest job are recorded before and after (check)
- GDD: (none)
- Source: Director-Driven-Development T189
- Measured on The Guildkeeper (254 test files, 12 jobs): 376 s with file order; 411 s and 284 s with balanced dealing and splitting, before the opt-in decision. The second balanced run also failed on engine errors from tests that depend on run order, and with the heavy files started together each ran slower. So file order stays the default and balancing is opt-in, to be measured per machine.

### T28 · The check skips the import pass when no imported file changed · done · S · agent
- Touches: framework/tools/check.sh, framework/tools/autoplay.sh, framework/tools/ui_capture.sh, selftest.sh, CHANGELOG.md
- Done when: the check, autoplay and capture skip the import pass, saying so in one line, when the fingerprint matches the one stored after the last pass that exited 0 and .godot/imported exists; the fingerprint covers the files Godot imports (everything but scripts, scenes, resources read directly, .cfg, .md, .uid and .godot/, plus project.godot), the path and class_name, extends and @icon lines of every script (so a body-only edit skips), and the scene and shader paths; a changed or new asset, a new or changed class declaration, a fresh clone or `check.sh --import` runs it; the shared lines agree across the three scripts, and the selftest covers the skip, the forced pass and a new asset (test) · CHANGELOG carries the entry (check)
- GDD: (none)
- Source: Director-Driven-Development T191

### T27 · The Bash guard blocks hangs: empty Python heredocs, unbounded waits and Godot runs without a time limit · done · M · agent
- Touches: framework/.claude/hooks/guard-git.sh, framework/.claude/settings.json, framework/.godot-director/rules.md, selftest.sh, CHANGELOG.md
- Done when: the guard, also run for Monitor, blocks an empty Python heredoc, an until or while loop with sleep without `timeout` of 280 seconds or less, a loop reading a background command's output without its end marker, a direct Godot run without such a `timeout`, and a sleep over 280 seconds, and passes the forms that work (check) · `rules.md` says to give long commands a time limit, run long checks in the background and never probe with an empty heredoc (check) · a CHANGELOG entry under Unreleased (check)
- GDD: (none)
- Source: Director-Driven-Development T163

### T26 · A grey box can be dragged to re-arrange a screen · done · M · agent
- Touches: framework/tools/ui_drawing.gd, framework/.godot-director/procedures/ui-design.md, project/design/ui/README.md, examples/market-day/design/ui/README.md, tests/ui-drawing, selftest.sh, CHANGELOG.md
- Done when: the starter's grey boxes are unlocked; the reader reads one moved or resized by more than 2 px as a `keep` box named after its element, with `from` and `n`, and skips untouched, hidden and deleted ones (test) · the README says to drag the grey box (check)
- GDD: (none)
- Source: Director-Driven-Development T180

### T25 · The screen-design README is organised by feature · done · M · agent
- Touches: project/design/ui/README.md, examples/market-day/design/ui/README.md, CHANGELOG.md
- Done when: `design/ui/README.md` has one section per feature (workflow, what a capture gives you, boxes, colours, containment arrows and notes, patch or replace, re-arranging, other states and sizes, processing and verifying, Excalidraw, files), says only what the tools do, and the example's copy is identical (check)
- GDD: (none)
- Source: Director-Driven-Development T177

### T24 · Every subagent launch passes its model explicitly · done · S · agent
- Touches: framework/.godot-director/procedures/next-task.md, framework/.godot-director/rules.md, selftest.sh, CHANGELOG.md
- Done when: next-task.md sets the model explicitly on every subagent launch (the builder, the reviewer, the researcher and an escalated retry), from the sizing mapping for the item's size, and passes the session model where the mapping has no entry or model sizing is off, so no launch inherits the session's model; rules.md states the rule (test) · the selftest checks that wording (test) · following AGENTS.md › Project rules for framework work; VERSION untouched (check)
- GDD: (none)
- Source: Director-Driven-Development T150

### T23 · The check times every test file and runs the suite in parallel · done · L · agent
- Touches: framework/tools/check.gd, framework/tools/check.sh, project/tools/check.cfg, README.md, framework/.godot-director/rules.md, selftest.sh, CHANGELOG.md
- Done when: every run logs each test file's time and ends with a slowest-files summary; `--jobs N` (default from the CPU count, settable in check.cfg) splits the test files across N headless Godot processes, each in file order with its own log and its own timeout, and merges the results into one report with exit codes 0/1/3 unchanged; `--if-changed` and `--fingerprint` keep working; a run that hits the timeout says so and exits 3; new check.cfg keys have defaults and an upgrade keeps existing settings; the docs say tests must isolate their autoload and user:// state and recommend one git worktree per parallel building session; CHANGELOG carries the upgrade notes (check) · the selftest covers the times and summary, the split, the timeout path and the cfg defaults (test) · following AGENTS.md › Project rules for framework work; VERSION untouched (check)
- GDD: (none)
- Source: Director-Driven-Development T157

### T22 · The README starts with writing your own game design document · done · S · agent
- Touches: README.md, project/design/director-gdd.md, examples/market-day/design/director-gdd.md, selftest.sh, CHANGELOG.md
- Done when: the README's how-to-use section opens with a Start here step before Install, linking the template at the raw `v<version>` URL (check) · the template's header carries the same link (check) · the selftest checks both links against VERSION (test) · following AGENTS.md › Project rules for framework work; VERSION untouched (check)
- GDD: (none)
- Source: Director-Driven-Development T154

### T21 · An install from a non-release source marks itself unreleased · done · S · agent
- Touches: install.sh, selftest.sh, CHANGELOG.md
- Done when: the manifest records the source commit, and an install from a source whose CHANGELOG.md has entries under Unreleased records `<version> + unreleased (<commit>)` and says so in its closing lines (test) · an install from a release records the plain version (test) · an upgrade from an unreleased install reads the old version without the suffix (test) · `bash selftest.sh <Godot 4.5+>` passes (check) · following AGENTS.md › Project rules for framework work; VERSION untouched (check)
- GDD: (none)
- Source: Director-Driven-Development T136

### T20 · Autoplay's no-focus invariant looks under the adapter's focus roots · done · M · agent
- Touches: framework/tools/autoplay_adapter_base.gd, framework/tools/autoplay.gd, framework/tools/autoplay_catalog.gd, project/tools/autoplay_adapter.gd, project/tools/autoplay_scenarios.gd, examples/market-day/tools/autoplay_adapter.gd, framework/.godot-director/procedures/autoplay.md, framework/.godot-director/rules.md, README.md, selftest.sh, CHANGELOG.md
- Done when: `focus_roots()` on the adapter base returns the view node by default, the no-focus invariant accepts a focus owner under any root, counts a SubViewport root's own focus owner, finds focusable controls under any root, skips the check on an empty list, and names the roots in its finding; `_pick` with every weight 0 picks nothing and smoke carries on to the progress action; the seeds and the example carry the hook and the weight-0 note; the procedure, rules.md and README describe it; the selftest covers the five cases in the spec with the existing no-focus case still passing (check) · following AGENTS.md › Project rules for framework work; VERSION untouched (check)
- GDD: (none)
- Source: Director-Driven-Development T138

### T19 · /autoplay and the workflow hooks · done · M · agent
- Touches: framework/.godot-director/procedures/autoplay.md (new), framework/.claude/skills/autoplay/SKILL.md (new), framework/.godot-director/rules.md, tasks.md, procedures/next-task.md, build.md, review.md, function-check.md, playtest.md, align.md, framework/playtesting/README.md, framework/tools/check.sh, autoplay.sh, autoplay.gd, autoplay_adapter_base.gd, play_log_base.gd, project/tools/check.cfg, project/tools/autoplay_adapter.gd, examples/market-day/tools/check.cfg, framework/.claude/settings.json, install.sh, README.md, ONBOARDING.md, tests/play-log/selftest_play_log.gd, selftest.sh, CHANGELOG.md
- Done when: the procedure and skill run, review and replay as spec section 3.4 says, every named procedure uses autoplay as the spec says, the check runs smoke headless under `[autoplay] check_in_check` with `enforce` (on for new projects, off on upgrade, missing keys read as off), a new project gets everything wired so that `bash tools/autoplay.sh smoke` exits 0 in a fresh project made by the skill (a clean skip that names what to wire) and an upgrade gets the seeds plus a TASKS item (spec section 5), and the docs say what is framework-owned and what is project-owned and how an assistant without image viewing reviews from element maps (spec section 6) (check) · the play log names the current view when a run starts without a view change, so a run's log and review always carry its first view (check) · the whole feature is one open pull request, each stage one commit, with the selftest passing (check)
- GDD: (none)
- Source: Director-Driven-Development T131

### T18 · The dev menu base and its onboarding step · done · M · agent
- Touches: framework/tools/dev_menu_base.gd (new), project/tools/dev_menu.gd (new), framework/.godot-director/rules.md, ONBOARDING.md, README.md, project/AGENTS.md, examples/market-day/tools/dev_menu.gd (new), examples/market-day/tests/test_dev_menu.gd (new), examples/market-day/scripts/autoload/run_state.gd, examples/market-day/project.godot, examples/market-day/AGENTS.md, examples/market-day/.gitignore, examples/market-day/.gitattributes, tests/dev-menu/selftest_dev_menu.gd (new), install.sh, selftest.sh, CHANGELOG.md
- Done when: a framework-owned dev menu base (one tab per system through public APIs and debug hooks, an inspector for hidden values, a Log tab from the play log's tail, debug builds only) ships with a project seed, and onboarding asks whether the director wants a dev menu in the game and how to enable it (a setting, in game, or a command-line flag at start), recording the answer in the project's rules (check)
- GDD: (none)
- Source: Director-Driven-Development T130

### T17 · Log review with stable signatures · done · M · agent
- Touches: framework/tools/log_review.sh (new), framework/tools/log_review.gd (new), project/playtesting/signatures.tsv (new), examples/market-day/playtesting/signatures.tsv (new), examples/market-day/.gitignore, examples/market-day/.gitattributes, tests/log-review/signature-cases.tsv (new), install.sh, selftest.sh, CHANGELOG.md
- Done when: `bash tools/log_review.sh [<run>|--latest|--player]` writes review.md and findings.json with the timeline, the findings by signature (the normalisation from the spec, with a fixture carrying signatures.py's cases), coverage and the delta against the previous run, and `--check sig-xxxx` confirms a fix from signatures.tsv (check)
- GDD: (none)
- Source: Director-Driven-Development T129

### T16 · Autoplay drives the real game · done · L · agent
- Touches: framework/tools/autoplay.sh (new), framework/tools/autoplay.gd (new), framework/tools/autoplay_adapter_base.gd (new), framework/tools/autoplay_catalog.gd (new), framework/tools/ui_lint.gd, framework/tools/ui_capture.gd, project/tools/autoplay_adapter.gd (new), project/tools/autoplay_scenarios.gd (new), project/tools/autoplay_invariants.gd (new), install.sh, examples/market-day/tools/autoplay_adapter.gd (new), examples/market-day/tools/autoplay_scenarios.gd (new), examples/market-day/tools/autoplay_invariants.gd (new), examples/market-day/.gitignore, examples/market-day/.gitattributes, selftest.sh, CHANGELOG.md
- Done when: `bash tools/autoplay.sh <scenario|--all>` launches the real game through the main scene with the autoplay meta, drives it through the adapter by real input and API calls from scripted and strategy scenarios, requires a smoke scenario, writes screenshots and element maps at the spec's moments into `playtesting/autoplay/<run>/`, checks the framework invariants and the project's, writes a replayable repro on every failure, replays with `--replay`, and is deterministic from a seed (check) · the three planted bugs (a script error in a view's button handler, a progress block that never clears, a view with no default focus) are found with a signature-ready line, step, screenshot and repro, and `--replay` reproduces each at the same step (check)
- GDD: (none)
- Source: Director-Driven-Development T128

### T15 · The play log base and the logging rules · done · L · agent
- Touches: framework/tools/play_log_base.gd (new), project/tools/play_log.gd (new), framework/.godot-director/rules.md, framework/tools/check.sh, framework/tools/check.gd, framework/tools/setup-clone.sh, framework/tools/ui_capture.sh, framework/.godot-director/procedures/ui-design.md, framework/.godot-director/templates/release-workflow.yml, install.sh, examples/market-day/project.godot, examples/market-day/AGENTS.md, examples/market-day/.gitignore, examples/market-day/.gitattributes, examples/market-day/tools/play_log.gd (new), examples/market-day/scripts/autoload/run_state.gd, examples/market-day/scripts/ui/shop_screen.gd, examples/market-day/tests/test_play_log.gd (new), tests/play-log/selftest_play_log.gd (new), skills/godot-director/SKILL.md, README.md, ONBOARDING.md, PRIVACY.md, CLAUDE.md, selftest.sh, CHANGELOG.md
- Done when: the play log base writes the per-run text log and its JSONL twin with stable event ids, the session header, startup buffering, flush per line, the engine Logger, the tail, `start_capture()` for tests and scrubbing, writes nothing under the check, and has the project hooks `_session_extras()`, `_build_snapshot()`, `log_snapshot()` and `progress_block_reason()` (check) · `rules.md` has the logging, drivability, agent-visible state, seeded randomness and privacy rules (check) · the minimum Godot is 4.5 everywhere it's stated and checked, and the selftest proves the check fails on a compile error in a view that only loads when it opens (check)
- GDD: (none)
- Source: Director-Driven-Development T127

### T13 · The human-written GDD · done · S · agent
- Touches: project/design/director-gdd.md (new), examples/market-day/design/director-gdd.md (new), ONBOARDING.md, README.md, selftest.sh, CHANGELOG.md
- Done when: every project has the director's GDD template as a seed (`design/director-gdd.md`) for the human to fill in, and the example carries it too (check) · onboarding offers it before the design interview, as an alternative or an addition to the chat interview, with a word on why it helps, and reads a filled one first for a new or an existing game to build the initial assessment and the design records, marking what it took `(from your document)` and what it inferred `(inferred, please confirm)` (check) · the README mentions it (check) · the selftest fails when the seed, the example copy or onboarding's wiring is missing, and checks a new game and an upgrade receive the seed (check)
- GDD: (none)
- Source: Director-Driven-Development T88

### T12 · align checks the GDD against reality · done · S · agent
- Touches: framework/.godot-director/procedures/align.md, CHANGELOG.md
- Done when: align's item 6 is "Brief against reality", in place of the Decisions spot-check: it reads the whole GDD, checks every statement of state against the built game, the done items and the latest releases, and checks every decision line since the last `docs: align` commit one by one (check)
- GDD: (none)
- Source: Director-Driven-Development T94

## Queue

### T14 · The repository's own queue has a research counter · done · XS · agent
- Touches: TASKS.md
- Done when: `Next IDs` carries the `R` counter that `align.md` asks for, `· R1` (check)
- GDD: (none)
- Source: Director-Driven-Development T119

### T10 · The repository ignores OS metadata files · done · XS · agent
- Touches: .gitignore, CHANGELOG.md
- Done when: `.gitignore` lists `.DS_Store`, `Thumbs.db`, `desktop.ini` and `__MACOSX/` (check)
- GDD: (none)
- Source: Director-Driven-Development T100

### B2 · The protected-space guard blocks absolute paths · done · S · agent · high
- Touches: framework/.claude/hooks/guard-protected.sh, selftest.sh
- Repro: with the project at `<root>`, Claude Code writes to `<root>/director/x` (absolute), or `C:\\...\\director\\x` on Windows → expected: the hook blocks it / actual: the hook allows it, because it matched `director/*` only against the path as written
- Found in: Director-Driven-Development T85
- GDD: (none)

### T11 · /ui-design says how to open and save the starter drawing · done · S · agent
- Touches: framework/.godot-director/procedures/ui-design.md, project/design/ui/README.md, examples/market-day/design/ui/README.md, CHANGELOG.md
- Done when: the capture step gives the one message (nothing to install, excalidraw.com with no account, open, save to `director/ui/<screen>.excalidraw` with the browser difference, privacy, "tell me when it's saved") (check) · the drawing guide seed and the example's copy have the same "Using Excalidraw" section, and the two files are identical (check) · the CHANGELOG entry says existing projects keep their own guide and gets the message on the next capture (check)
- GDD: (none)
- Source: Director-Driven-Development T103 (product/anchors/ui-design.md)

### T9 · /ui-design: verify and the workflow hooks · done · M · agent
- Depends on: T8
- Touches: framework/tools/ui_verify.gd (new), framework/tools/ui_overlay.gd, framework/tools/ui_drawing.gd, framework/tools/ui_capture.gd, framework/tools/ui_capture.sh, framework/tools/ui_catalog.gd, framework/tools/check.sh, framework/.godot-director/procedures/ui-design.md, framework/.godot-director/procedures/build.md, framework/.godot-director/procedures/review.md, framework/.godot-director/procedures/function-check.md, framework/.godot-director/procedures/align.md, framework/.godot-director/rules.md, framework/.claude/skills/ui-design/SKILL.md, project/tools/ui_capture.cfg, project/AGENTS.md, examples/market-day/tools/ui_capture.cfg, examples/market-day/AGENTS.md, examples/market-day/.gitignore, install.sh, README.md, ONBOARDING.md, selftest.sh, CHANGELOG.md
- Done when: `/ui-design verify` captures a screen, lists its deviations from the spec in a table and writes compare images, and on a fixture built as its spec says reports none, while moving one node 10% reports exactly that element (test) · the build, review, function check and align procedures use the screen spec, and align lists screens missing from the catalog without failing (check) · `check.sh` with `check_in_check=true` and a screen under `enforce` fails on a lint finding and passes otherwise, and with the defaults the check is unchanged (test) · a project upgraded from v3.10.0 gets the stubs, the `.gitignore` line and the manifest entries, keeps its own AGENTS.md and check.cfg, and ends with the lint off (test) · a catalog entry's `overlays` put a HUD an autoload draws into the capture (test) · every step of the procedure has a text path for a tool that can't view images (check)
- GDD: (none)
- Source: Director-Driven-Development T83

### T8 · /ui-design: drawings and screen specs · done · M · agent
- Depends on: T7
- Touches: framework/tools/ui_drawing.gd (new), framework/tools/ui_capture.gd, framework/.godot-director/procedures/ui-design.md, framework/.godot-director/procedures/design.md, framework/.godot-director/tasks.md, framework/.godot-director/rules.md, framework/.claude/skills/ui-design/SKILL.md, project/design/ui/README.md (new), examples/market-day/design/ui/README.md (new), ONBOARDING.md, tests/ui-drawing/ (new), selftest.sh, CHANGELOG.md
- Done when: `capture` writes a starter drawing, a valid Excalidraw file with the screenshot locked in a frame named after the screen, which saved unchanged and read back gives no boxes and nothing unparsed (test) · the reader gives exactly the expected `drawing.json` for a fixture drawing (a green box with bound text and `click:`, a blue box over an existing element, a red X, an arrowed comment, a nested box, a note outside the frame, a freehand squiggle), and the same percentages when the background image is moved and scaled 50% (test) · `/ui-design process` reads a drawing through `drawing.json`, confirms its reading, settles open points and records the screen spec, decisions and items with the `UI:` field (check)
- GDD: (none)
- Source: Director-Driven-Development T82

### T7 · /ui-design: screen capture, catalog and lint · done · L · agent
- Touches: framework/tools/ui_capture.sh (new), framework/tools/ui_capture.gd (new), framework/tools/ui_catalog.gd (new), framework/tools/ui_lint.gd (new), framework/tools/ui_overlay.gd (new), project/tools/ui_screens.gd (new), project/tools/ui_capture.cfg (new), framework/.godot-director/procedures/ui-design.md (new), framework/.claude/skills/ui-design/SKILL.md (new), framework/.godot-director/rules.md, framework/.claude/settings.json, install.sh, examples/market-day/tools/ui_screens.gd (new), examples/market-day/tools/ui_capture.cfg (new), examples/market-day/.gitignore, examples/market-day/.gitattributes, examples/market-day/scripts/ui/shop_screen.gd, selftest.sh, CHANGELOG.md
- Done when: `/ui-design list` prints the catalog and `capture` writes a PNG, element map, map image and lint file per catalog screen, state and size, exit 0, with nothing in `user://`, at any size whatever the monitor (check) · the lint catches each of its seven rules on a fixture screen built to break it and reports nothing on a clean one (test) · a screen whose setup errors fails with exit 1 while the others are captured, and capture exits 3 when it can't run (test) · the selftest checks the wiring and the install (test)
- GDD: (none)
- Source: Director-Driven-Development T81

### T6 · CI export and CD release · done · M · agent
- Touches: framework/.godot-director/procedures/release.md (new), framework/.claude/skills/release/SKILL.md (new), framework/.godot-director/templates/release-workflow.yml (new), framework/tools/release.sh (new), framework/.godot-director/rules.md, ONBOARDING.md, README.md, examples/scenarios.md, examples/market-day/.gitignore, framework/tools/release.sh (new), selftest.sh, CHANGELOG.md
- Done when: a GitHub Actions workflow template exports every preset on every change, uploads to UAT from main, and runs an optional production job behind a protected Environment (check) · `/release` runs the director's own upload command per export preset to UAT, and to production only when asked with the check passing (check) · `tools/release.sh` runs the commands `release.cfg` names, after checking the named secrets are set, and the selftest proves it without network, export templates or credentials (test) · onboarding asks for the commands and the secret names, and a skipped step adds a GDD open question and a gated setup item (check)
- GDD: (none)
- Source: Director-Driven-Development T31

### T5 · Export onboarding and /export · done · M · agent
- Touches: framework/.godot-director/procedures/export.md (new), framework/.claude/skills/export/SKILL.md (new), framework/.godot-director/rules.md, framework/.godot-director/tasks.md, framework/.godot-director/procedures/next-task.md, ONBOARDING.md, README.md, install.sh, examples/market-day/.gitignore, examples/scenarios.md, selftest.sh, CHANGELOG.md
- Done when: onboarding asks for the target platforms and where exports run (this machine, a build container, or a hosted service such as GitHub Actions), and a skipped step adds a GDD open question and a setup item that depends on it (check) · `/export` exports the presets headless into the gitignored `builds/` folder after checking the export templates (check) · the selftest checks the wiring and needs no export templates (test)
- GDD: (none)
- Source: Director-Driven-Development T19

### T4 · The manual install clones the latest release · done · XS · agent
- Touches: README.md, CHANGELOG.md
- Done when: the manual install option in README.md clones the release tag `v<version>` (or takes that release's source zip) instead of `main`, with the tag left as a placeholder found on the Releases page (check) · the manual upgrade wording still holds (check)
- GDD: (none)
- Source: Director-Driven-Development T65

### T3 · The install paths get the latest release · done · M · agent
- Touches: skills/godot-director/SKILL.md, .claude-plugin/marketplace.json, CLAUDE.md, README.md, selftest.sh, CHANGELOG.md
- Done when: the installer skill clones the release tag `v<version>` and the marketplace's plugin entry pins `v<version>`, and the skill's `metadata.version` agrees with `VERSION` (check) · `CLAUDE.md` › After any change lists every file that carries the version and says each release is tagged `v<version>` (check) · the selftest fails when the skill's version, the tag it clones or the marketplace's `ref` disagrees with `VERSION` (test)
- GDD: (none)
- Source: Director-Driven-Development T39

### B1 · The upgrade-file check ignores nested clones · done · S · agent · med
- Touches: framework/.githooks/pre-commit, framework/.godot-director/procedures/align.md, ONBOARDING.md, selftest.sh
- Repro: clone a repository into an ignored folder (such as `work/`), with no upgrade file present, then commit → expected: the commit goes ahead / actual: "unmerged Godot Director upgrade files (*.gdir-new) exist", listing the clone's folder, because `git ls-files` lists a nested repository in an ignored folder as a directory
- Found in: Director-Driven-Development B2
- GDD: (none)

### T1 · One commit model: a single task pauses for approval, a run commits without pausing · done · M · agent
- Touches: framework/.godot-director/procedures/next-task.md, framework/.godot-director/rules.md, framework/.claude/settings.json, framework/.claude/skills/next-task/SKILL.md, README.md, examples/scenarios.md, CHANGELOG.md
- Done when: `next-task.md` step 7 pauses for approval unless the human asked for a run ("grab tasks until you're blocked", "work through the queue", "the next N tasks"), and Several items also stops when the human declines a commit (check) · `git commit` is in `permissions.allow` and not in `permissions.ask` of `.claude/settings.json`, while `git push` still asks (check) · `rules.md`, the skill description, the README and the scenarios agree (check)
- GDD: (none)
- Source: Director-Driven-Development T35 (the shared commit model)

### T2 · The research assistant · done · M · agent
- Touches: framework/.godot-director/procedures/research.md (new), framework/.godot-director/research-domain.md (new), framework/.claude/agents/researcher.md (new), framework/.claude/skills/research/SKILL.md (new), framework/.claude/settings.json, framework/.godot-director/tasks.md, framework/.godot-director/rules.md, framework/.godot-director/procedures/next-task.md, framework/.godot-director/procedures/design.md, framework/.godot-director/procedures/align.md, project/TASKS.md (+R counter), project/design/research/README.md (new), examples/market-day/TASKS.md, examples/market-day/design/research/README.md (new), examples/scenarios.md, README.md, ONBOARDING.md, selftest.sh, CHANGELOG.md
- Done when: `research.md`, `research-domain.md`, the `researcher` subagent and the `/research` skill exist, and `rules.md`, `next-task.md`, `design.md`, `tasks.md`, the README and ONBOARDING.md name or use them (check) · the `researcher` has `Read, Grep, Glob, WebSearch, WebFetch` and no edit, write or shell tool, and `settings.json` allows web search and fetch (check) · `project/TASKS.md` carries an `R` counter on its `Next IDs` line, and the installer ships the procedure, the domain file, the note folder and the Claude adapter files, with `--tools none` too (check) · a commit with only a research note doesn't run the project check (check)
- GDD: (none)
- Source: Director-Driven-Development T42 (product/anchors/research.md)

## Notes
