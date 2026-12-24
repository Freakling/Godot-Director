# {{PROJECT_NAME}}

{{ONE_PARAGRAPH_PITCH}}

Instructions for AI assistants working on this game. The workflow is Godot Director: its rules are in `.godot-director/rules.md`, which names the procedure for each kind of request. Read it before any work, unless your tool has already loaded it (Claude Code imports it: @.godot-director/rules.md).

## Project facts
- Godot {{GODOT_VERSION}} · GDScript · {{DIMENSION}} · {{PLATFORMS}}
- Rendering and window: {{RENDERING}}

## Layout
<!-- The real folders of this project. Setup fills this in; keep it current when folders move. -->
| Folder | Holds |
|---|---|
| `scripts/autoload/` | autoloads: current state, signals |
| `scripts/systems/` | game-rule classes (`RefCounted`) |
| `scripts/resources/` | Resource schemas for tunable data |
| `scripts/ui/` | screen scripts (display only; checked by tools/check.cfg) |
| `scenes/` | scenes |
| `data/` | `.tres` content: the values the human tunes |
| `tests/` | rule tests (`test_*.gd`) |
| `design/ui/` | screen specs (one per screen) and `captures/` (gitignored); the director's drawings are in `director/ui/` |

## Architecture
One row per system: what it owns and where its boundary is. Screens depend on systems, never the other way round.

| System | Owns | Where | Talks to |
|---|---|---|---|
<!-- | `RunState` (autoload) | the current run: day, gold, roster | `scripts/autoload/run_state.gd` | calls `Market`; emits `changed` for screens | -->

## Ownership
<!-- Filled in during onboarding. One row per work area where ownership matters.
Owner: agent | human | shared. For human-owned areas, the agent uses the placeholder described. -->
| Area | Owner | Placeholder |
|---|---|---|
<!-- | Art / sprites / textures | human | `ColorRect` under `Visual` node, labelled | -->
<!-- | Audio / music / SFX     | human | `AudioStreamPlayer`, no stream, named     | -->
<!-- | director/               | human | read-only for the agent                   | -->
<!-- | UI / screen layout      | director designs (director/ui/), agent builds | minimal functional screen, commented for redesign | -->

## Project rules
<!-- Only where this project differs from the Godot Director defaults, as agreed with the human.
Examples:
- Model sizing: on
  - XS: claude-haiku-4-5-20251001
  - S: claude-haiku-4-5-20251001
  - M: claude-sonnet-5-5
  - L: claude-opus-5-5
  - XL: claude-opus-5-5
- Model sizing for OpenClaw: on, with the same five entries as `provider/model`, such as openai/gpt-5.4
- No git remote: never push.
- Dev menu: in game (F12, debug builds only)
- User stories: on
-->
