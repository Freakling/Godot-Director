<!-- Godot Director · framework-owned: replaced on upgrade. -->
# Align

A consistency pass across the GDD, decisions, the user stories (in a game that uses them), TASKS.md, AGENTS.md, project settings and code. Check everything below, work out the fixes that are mechanical, and list what needs the human, with a recommendation for each. The fixes are part of the summary in Report: where a step below says to add, write, fix or rerun, that is a fix for the summary, and you write it only after the human approves. Never change design.

1. **Placeholders.** No `{{…}}` left in AGENTS.md, TASKS.md, `design/` or `playtesting/TEMPLATE.md` (`git grep -n "{{" -- AGENTS.md TASKS.md design playtesting/TEMPLATE.md`). The template's loop sections may wait until the core loop is decided, but only if an item for filling them exists.
2. **Entry files.**
   - AGENTS.md points to `.godot-director/rules.md`.
   - In Claude Code, CLAUDE.md contains `@AGENTS.md`.
   - No `*.gdir-new` files are left unmerged: `git ls-files -o -i --exclude-standard -- '*.gdir-new' | grep '\.gdir-new$'` (the grep drops nested clones, which `ls-files` lists as directories).
3. **Items.**
   - IDs are unique and below `Next IDs`, which has a counter for each of `T`, `B` and `R` (add `· R1` to a line that lacks one), and every `Depends on` exists, in TASKS.md or the archive.
   - No `done` item depends on a `todo` or `proposed` one.
   - Every `agent` item has a Size, `Touches`, tagged `Done when` outcomes (or a Repro, for bugs; a research item has a `Question:` and an `Informs:` instead of both) and a `GDD:` value. That value is an existing heading, or `(none)` for items that aren't about the design.
   - Every `Q<n>` an item that isn't done names, in `Done when` or `Informs:`, is still in Open Questions. If it's been answered, update the item.
   - Every done research item has a note in `design/research/` whose second line starts with its ID (`grep -l "^R3 · " design/research/*.md`).
   - Items follow `.godot-director/tasks.md`.
   - Report `in-progress` items claimed before today.
4. **Coverage.** Every rule in the GDD is either built (a done item), planned (a todo item; a proposed one is not planned yet), or reported to the human as a gap. Only report the gaps; the human decides which ones become items.
5. **Stories** (skip it unless AGENTS.md › Project rules says `User stories: on`; `design.md` › User stories).
   - `design/user-stories.md` exists and the GDD links it. Story IDs are unique and below the header's Next ID, and the header has a Last validated line (add it as `never` when it's missing).
   - Every story's role is in Roles, every table sits under a heading that is a Design Pillar or a system in the GDD, and every ID in the `Stories:` line of an item that isn't done exists in the file. Report the ones that don't.
   - Every `agent` item that isn't done, other than a research item, has a `Stories:` line. Add `- Stories: (none)` to a `T` item whose `GDD:` is `(none)`; the others are reported below.
   - Report to the human, with a recommendation for each:
     - **stories no item serves:** no item in TASKS.md or TASKS-archive.md names them in `Stories:`. Leave out the range the file's line `US-1 to US-<n> were written from the code on <date>, before the game kept user stories.` names. Recommend an item, or dropping the story;
     - **feature items with no story:** `T` items that aren't done whose `GDD:` names a heading but whose `Stories:` is `(none)` or missing (bugs are left out). Leave out a `(none)` the human confirmed in an earlier `docs: align` commit body. Recommend the story to draft, or confirming that `(none)` is right;
     - **bugs with no story:** `B` items that aren't done and have no `Stories:` line. Recommend the story whose behaviour each restores, or `(none)`;
     - **stories unconfirmed past the cadence:** when `bash tools/stories.sh --due` says `due`, every story still `unconfirmed`. Recommend a validation (`design.md` › Validate the stories).
6. **Architecture.**
   - Every autoload in `project.godot`, and every folder of rule classes, has a row in AGENTS.md › Architecture.
   - Every row points at something that exists.
   - List screens that depend on other screens, and systems that depend on screens.
   - Every file listed under `tools/check.cfg` › `[screens] known` has an open item that removes it from the list.
7. **Brief against reality.** For this step only, read the whole GDD, not sections by heading.
   - Read `design/gdd.md` from its first line to its last.
   - For every statement of state, check it against what exists: the built game, the done items (`TASKS.md` and `TASKS-archive.md`) and, where the project tracks them, the latest releases (the game's exports and their UAT or production uploads, which `release.md` records in its report). A statement of state is a section marked later or planned, a count, a list of what exists, a line saying work waits on something, and "once X exists". Fix a stale statement as mechanical drift when the fact is settled (the item is done, the page exists). Report it to the human when the fix is a design call.
   - Check every line added to `design/decisions.md` since the last `docs: align` commit (`git log --grep="^docs: align"` for the last one; all lines if there is none) against the GDD, one by one and not a sample. Each is reflected in it, and no older text contradicts it.
   - Report what the fixes change and what needs the human, naming each stale statement, so the next align can tell a repeat.
8. **Balance placeholders.** Count them with `git grep -n "## PLACEHOLDER" -- "*.gd"`, and write the number into the Content & balance milestone row.
9. **Setup.**
   - `bash tools/check.sh` passes and prints no `note:` about typing or hooks.
   - The `.gitignore` and `.gitattributes` lines that install.sh adds are still there (among them `/design/ui/captures/` and `/playtesting/autoplay/`). If any are missing, rerunning the installer is a fix: it runs once the human approves the summary.
10. **Screens** (skip it when the game has no `tools/ui_screens.gd`). Report what is missing; none of it fails the pass.
   - `bash tools/ui_capture.sh --missing` lists the screen scenes (a root script in `tools/check.cfg` › `[screens] dirs`) with no catalog entry and not in `tools/ui_capture.cfg` › `[capture] skip`. With no screen folders set it says so, and nothing is listed.
   - Every `design/ui/<screen>.md` names a scene or catalog entry that exists, and every unique name its Layout table lists (`%GearList`) is in that scene or in the script that builds it.
   - Every `director/ui/<screen>.excalidraw` has a spec whose recorded sha1 matches the file (`sha1sum`, or `shasum` on macOS). A newer drawing: report "drawing changed since it was processed".
   - Every item's `UI:` points at an existing spec.
   - On an upgrade, this is the check that lists the game's screens the catalog doesn't cover yet.
11. **Logging and autoplay** (skip it when the game has no `tools/autoplay_adapter.gd`). Report what is missing; none of it fails the pass.
    - **Logging gaps.** Signals that carry a player action or a turn step (`git grep -n "^signal " -- "*.gd"`) whose script never writes a play-log line (`PlayLog.log_event`) and isn't connected to one: each is an action or step the log can't show (`rules.md` › Everything is logged).
    - **Scenario gaps.** Play `bash tools/autoplay.sh --all` and `bash tools/log_review.sh --latest` (or read a review from today), then list its Coverage section: the catalog views no scenario opens, the `Controls` actions no scenario presses and the actions the adapter never offers (`rules.md` › Every action is drivable). A `skipped:` run means the adapter isn't filled in yet: list that instead.
12. **Report.** Say what needs the human, and list the mechanical fixes before they are written, each as it will read. Write nothing until the human approves a summary of all of it, registered, shown and approved as `design.md` › Summary and approval says (a fix to the GDD, the decisions, a confirmed story, a changed `Done when` or an item made `todo` is protected; a status, `Next IDs`, a `Note:` line, a `proposed` item or an `unconfirmed` story is free); a chat message or an "Other" answer before then re-opens the options. Inside a session the fixes join its summary; during onboarding they are approved where onboarding approves the install commit, and no step writes before that. Recommend a drift reset (`drift-reset.md`) when a conflict comes back that `design/decisions.md` shows was already settled, or one conflict involves several Design Pillars; patching those one place at a time makes them worse. Only the human starts one. Once the human approves, write the fixes (rerunning the installer, if step 9 asks for it) and commit them as `docs: align`, naming what needs the human in the commit body (and any `Stories: (none)` the human confirmed), so the next align can tell a repeat; the approval of the summary is the approval to commit. During onboarding they go into the install commit instead.
