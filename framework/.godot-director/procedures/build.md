<!-- Godot Director · framework-owned: replaced on upgrade. -->
# Build one item

Build one TASKS.md item that has already been claimed, and report back briefly. Until you've written the report, don't pick items, don't edit TASKS.md, AGENTS.md or `design/`, and don't commit. Whoever handed you the item does that; if that's you, carry on with `next-task.md` afterwards. You report record text and never write it: not the GDD, the decisions, a confirmed story or an item. Your `Found:` lines and the report carry it, and whoever handed you the item files it.

Shell commands follow `.godot-director/rules.md` › Shell commands. Write files with the file tools (Write or Edit in Claude Code), never with a shell heredoc or an `echo` or `printf` redirect of multi-line content, since a heredoc can hang the shell; write a multi-line script to a file and run it from there. Keep every shell call one short command that finishes well inside the tool's timeout; only the check, an autoplay run and an export run long, with an explicit long timeout.

1. **Read what the item needs.** You have the item's ID and full text, and on a rebuild also the previous report and the human's instructions. Read its `Touches`, the AGENTS.md › Architecture rows involved, the GDD sections under `GDD:` (`grep -n "^#" design/gdd.md` lists the headings), and the stories under `Stories:`, with user stories on and when it has that line (`grep -n "US-2 " design/user-stories.md`), which say who it's for and why. An item with `Prototype: proto/<name>` was tried there first: while that branch exists, read the prototype's diff for the item's paths (`git diff main...proto/<name> -- <path>`) as a reference for what was tried. Build to the item; never merge or cherry-pick the prototype. Follow references from there, reading by heading or line range.
2. **Open questions.** If `Done when` names a question still listed in GDD › Open Questions, build the rest and stand in for the answer:
   - a missing value becomes a `## PLACEHOLDER` default;
   - a missing behaviour stays as it is, behind a named constant or flag with a comment citing `Q<n>`.
3. **Stop and report `blocked` instead of guessing** when:
   - you hit a design call the GDD doesn't settle (give 2-4 options and a recommendation);
   - the item needs something it doesn't describe;
   - it would touch much more than its `Touches`.
4. **Build** by `.godot-director/rules.md` › Architecture defaults. Write a test for every `(test)` outcome, and a regression test for a bug when it can have one. Stay inside the item.
   - While you work, run one test file with `bash tools/check.sh --only tests/<file>.gd` (repeat `--only` for more). It runs just those tests, under the check's time limit, and is the only supported way: don't write a runner script or run Godot yourself. It doesn't replace step 7.
5. **Screens** (an item with `UI:`; skip it otherwise). The screen spec is the layout; follow `procedures/ui-design.md`.
   - Read the spec and `design/ui/captures/<id>.drawing.json` (never the raw `.excalidraw`: it embeds the screenshot). Without a drawing the spec alone is enough.
   - Build with Containers and anchors, never hard-coded positions. Give every element the spec names its unique node name (`%GearList`).
   - Add or update the screen's catalog entry (`tools/ui_screens.gd`), with the `overlays` a player sees over it.
   - Run `bash tools/ui_capture.sh <id> --verify`. Look at the capture and its `.lint.txt` (or `.elements.json`, if you can't view images), then read the table it prints.
   - Fix the deviations that are in scope; report the rest in the `Screen:` line.
   - If it exits 3, the `(check)` outcome about the capture stays unverified: say so plainly in the report, as for the check's exit 3.
6. **Autoplay** (skip it when the game has no `tools/autoplay_adapter.gd`). Play the game before reporting.
   - If the item touches the shell, a view, the turn loop or a save, add or update the step in `tools/autoplay_scenarios.gd` that walks the change (`procedures/autoplay.md` › Write a scenario), and the adapter's `list_actions()` for any new player action (`rules.md` › Every action is drivable).
   - Once the tests pass, play the scenarios the item names (such as the one behind an `(autoplay)` outcome) and `smoke` once, in one call: `bash tools/autoplay.sh <a> <b> ...` plays them side by side, each with its own run folder. Leave out `smoke` when `tools/check.cfg` › `[autoplay]` has `check_in_check=true` and `enforce` holds `smoke` (or `*`), since the check plays it. Then run `bash tools/log_review.sh <run folder>` for each run folder the call prints. Follow `procedures/autoplay.md` › Look, and read the element maps if you can't view images.
   - Fix the findings that are in scope. Report the rest, and the review's delta line, in the `Autoplay:` line.
   - A run that says `skipped:` (no PlayLog on the base, no main scene yet, or an adapter still the seed's) is reported as skipped with its reason; if the item is the one that adds the first playable scene, filling in the adapter is part of it. Exit 3 leaves the `(autoplay)` outcome unverified: say so plainly, as for the check's exit 3.
7. **Verify** with `bash tools/check.sh` (foreground, long timeout), until it exits 0.
   - After two failed attempts at the same problem, stop and report.
   - A failure in files the item doesn't touch, which was there before you started, isn't yours: report `failed: pre-existing` with its lines.
   - Exit 3 means the check couldn't run; report that.
8. **Stop background commands.** If the tool moved a command of yours to the background (it says so when the command outlives its timeout), stop it before you report: with the tool's own stop if it offers one, or else kill the process (`kill` or `taskkill` with its pid; `ps` lists it when the tool gives only a task ID). Never report while a background command of yours is still alive: until it ends, the caller sees you as running.
9. **Report** in at most about 20 lines. It's all the caller keeps, so no file dumps:
   ```
   Result: done | blocked: <question, options, recommendation> | failed: <last check lines> | failed: pre-existing: <lines>
   Files: <changed and new files, including new .uid files>
   Done when: <each outcome → the test that proves it | the command and its result | what a human should look at>
   Systems: <systems added, removed or re-scoped, with a one-line "owns" | none>
   API/saves: <public methods or save data changed | none>
   Screen: <for a `UI:` item: `hero_room verified at 3 sizes; 0 lint; 1 deviation: Gear list 6% left of the spec`, or `unverified: capture exit 3, <why>` | omit>
   Autoplay: <the scenarios run and their review's delta line, such as `smoke, trade_week: 0 new, 1 gone, 0 still present`, or `skipped: <reason>` | omit>
   Placeholders: <new ## PLACEHOLDER fields | none>
   For the human: <questions or decisions | none>
   Found: <work outside this item, one line each | none>
   Touches: <files changed that aren't listed, and listed files not needed | same>
   Background: <each command moved to the background, and how it was stopped | none>
   ```
