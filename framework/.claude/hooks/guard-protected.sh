#!/usr/bin/env bash
# Godot Director protected-space guard · Claude Code PreToolUse hook on Edit, Write, MultiEdit and NotebookEdit.
# Blocks any write to director/ (the human's personal workspace), whether Claude Code sends a
# relative path or an absolute one. Relative paths resolve against the project root
# ($CLAUDE_PROJECT_DIR, else the current directory); paths outside the root pass. The path is read by record-paths.sh,
# as the record watch reads it: \\?\ prefixes go, and on Windows a segment's trailing dots and spaces go; on Windows and
# macOS (and a Windows drive under WSL) the match ignores case. On Windows a path with a stream (a : after the drive) or
# an 8.3 short name (~1) is refused, whatever it names. The input is read as far as the path (64 KB at first).
# It also blocks .git, the folder or a worktree's file, in this repository or another: the commit hooks in it are the commit
# gate, and its config can turn them off. .git/info/exclude passes (ONBOARDING.md writes it).
# In a prototype (PROTOTYPE.md at the root) it also blocks the gates, which are main's: .githooks/, .claude/,
# tools/prototype.sh, tools/setup-clone.sh, .gitleaksignore and .gitleaks.toml.
# The records (.godot-director/rules.md › The human decides): a write under .godot-director/state/records/ (the approvals), in
# this checkout or another, is always blocked, and a write to the GDD or the decisions is blocked from a subagent (its
# input has an agent_id), and otherwise unless an approval of the human's no commit has used yet has lines for that file
# (bash tools/records.sh open <path>). The GDD and the decisions are the [records] gdd and decisions paths of the
# working copy's tools/check.cfg (design/gdd.md and design/decisions.md by default), and, while tools/check.cfg
# differs from the last commit, also the last commit's, which the record watch saves
# (.godot-director/state/records/claude/head-check.cfg): the commit gate reads the last commit's, so moving a path in an
# uncommitted tools/check.cfg doesn't unguard the file it named. The defaults are guarded always, so a tools/check.cfg
# changed where the watch didn't see it can't unguard a project that uses them.
# Without record-paths.sh beside it, which reads the paths, it refuses every write but one that puts that file back.
# It starts no other processes, except one records.sh run for a write to the GDD or the decisions, and one cat for an
# input longer than 64 KB (to read on to the path, or drain the rest).
# framework-owned: replaced on upgrade.

set -f   # no globbing of the path

case "${BASH_SOURCE[0]}" in */*) here="${BASH_SOURCE[0]%/*}" ;; *) here=. ;; esac
re='"(file_path|notebook_path)"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)"'
if [ -f "$here/record-paths.sh" ]; then
  . "$here/record-paths.sh"
  rp_need="$re"; rp_read   # the first 64 KB, where the path and agent_id are; on only while the path isn't there
else
  IFS= read -r -d '' input || true
  [[ $input =~ $re ]] || exit 0
  path="${BASH_REMATCH[2]//\\\\//}"
  case "/$path" in
    */../*) ;;
    */.claude/hooks/record-paths.sh) exit 0 ;;   # putting it back
  esac
  echo "Godot Director: blocked: record-paths.sh is missing beside this hook, so it can't tell which files are director/, the records or .git. Put the file back first: 'git checkout HEAD -- .claude/hooks/record-paths.sh' (or upgrade Godot Director, which installs it again)." >&2
  exit 2
fi

[[ $input =~ $re ]] || exit 0
path="${BASH_REMATCH[2]}"
rp_target "$path"

[ "$rp_nocase" -eq 1 ] && shopt -s nocasematch

# On Windows a stream (decisions.md::$DATA) or an 8.3 short name (DECISI~1.MD) can name a record file the plain path
# doesn't show, so such a path is refused whatever it names.
if ! rp_plain; then
  echo "Godot Director: blocked: on Windows, write a path in its plain form: one with a stream (a : after the drive) or a short name (~1) can name a file the guard can't see." >&2
  exit 2
fi

case "$resolved" in
  "$root/director"|"$root/director/"*)
    echo "Godot Director: blocked: director/ is the human's personal workspace. Read files there for context; never write to them." >&2
    exit 2
    ;;
esac

case "$resolved/" in
  */.git/info/exclude/) ;;
  */.[Gg][Ii][Tt]/*|*/.[Gg][Ii][Tt]:*|*/[Gg][Ii][Tt]~[0-9]*)
    echo "Godot Director: blocked: .git holds the commit hooks and git's settings, so no tool writes there. 'bash tools/setup-clone.sh' installs the hooks; for anything else, ask the human." >&2
    exit 2
    ;;
esac

# In a prototype (PROTOTYPE.md at the project root; a builtin test, so no process starts) the commit hooks,
# the guard and the settings, tools/prototype.sh, tools/setup-clone.sh and the gitleaks allowlist and rules
# are the only gates on its commits, so a session there can't edit them: that is the human's, in the main
# session (.godot-director/procedures/prototype.md). prototype.sh harvest and list name any that differ from main's.
if [[ -f $root/PROTOTYPE.md ]]; then
  case "$resolved" in
    "$root/.githooks"|"$root/.githooks/"*|"$root/.claude"|"$root/.claude/"*|"$root/tools/prototype.sh"|"$root/tools/setup-clone.sh"|"$root/.gitleaksignore"|"$root/.gitleaks.toml")
      echo "Godot Director: blocked: in a prototype the hooks (.githooks/), the guard and settings (.claude/), tools/prototype.sh, tools/setup-clone.sh, .gitleaksignore and .gitleaks.toml are its only gates, so only the human changes them, in the main session." >&2
      exit 2
      ;;
  esac
fi

# The records: the approvals are the human's, so their state is never written by a tool.
case "$resolved/" in   # in any checkout: another worktree's approvals are the human's too
  */.[Gg][Oo][Dd][Oo][Tt]-[Dd][Ii][Rr][Ee][Cc][Tt][Oo][Rr]/[Ss][Tt][Aa][Tt][Ee]/[Rr][Ee][Cc][Oo][Rr][Dd][Ss]/*|*/[Gg][Oo][Dd][Oo][Tt]-~[0-9]*/[Ss][Tt][Aa][Tt][Ee]/[Rr][Ee][Cc][Oo][Rr][Dd][Ss]/*)
    echo "Godot Director: blocked: .godot-director/state/records/ holds the human's approvals, and no tool writes there. 'bash tools/records.sh status' says what it holds." >&2
    exit 2
    ;;
esac
# The GDD and the decisions: the working copy's paths, and the last commit's while the record watch has saved them.
rp_cfg "$root/tools/check.cfg" w_
h_gdd="$w_gdd"; h_decisions="$w_decisions"
[ -f "$root/.godot-director/state/records/claude/head-check.cfg" ] && rp_cfg "$root/.godot-director/state/records/claude/head-check.cfg" h_
case "$resolved" in
  "$root/$h_gdd") rec="$h_gdd" ;;
  "$root/$h_decisions") rec="$h_decisions" ;;
  "$root/$w_gdd") rec="$w_gdd" ;;
  "$root/$w_decisions") rec="$w_decisions" ;;
  "$root/design/gdd.md") rec=design/gdd.md ;;          # the defaults, always: a tools/check.cfg changed where the
  "$root/design/decisions.md") rec=design/decisions.md ;;  # record watch didn't see it can't unguard them
  *) exit 0 ;;
esac
agent_re='"agent_id"[[:space:]]*:[[:space:]]*"'
if [[ $input =~ $agent_re ]]; then
  echo "Godot Director: blocked: a subagent never writes $rec. Report the text you'd write to the session that started you; the human approves it there." >&2
  exit 2
fi
[ -f "$root/tools/records.sh" ] || exit 0
bash "$root/tools/records.sh" open "$rec" >/dev/null 2>&1 && exit 0
echo "Godot Director: blocked: no approval of the human's covers a change to $rec. Register the lines as a summary with 'bash tools/records.sh summary <file>', show the human its lines word for word with its id, and write them once they approve it (.godot-director/rules.md › The human decides)." >&2
exit 2
