extends RefCounted
## Base of the autoplay scenarios · framework-owned: replaced on upgrade.
##
## The project's scenarios, res://tools/autoplay_scenarios.gd, extend this file and list how the game
## is played by `bash tools/autoplay.sh <scenario>`. Override scenarios(); set the thresholds below in
## _init() when the game needs others. Don't edit this file in a project.
##
## A scenario is a Dictionary:
##   id      String, required: lower-case letters, digits and _ (run folders start with it)
##   title   String: what it plays, for the list
##   kind    "smoke", "scripted" or "strategy", required. Exactly one smoke scenario is required.
##   seed    int: the seed when --seed isn't given (default: default_seed)
## smoke: starts a run, opens every view the catalog (tools/ui_screens.gd) lists through the real
## shell (the actions whose `opens` names it, backing out with a `back` action or ui_cancel), then
## plays `turns` turns: up to `actions_per_turn` random actions, then the progress action.
##   turns             int, default smoke_turns
##   actions_per_turn  int, default 2
##   skip_views        Array of catalog ids smoke doesn't open (a game over screen, say)
##   steps             int: the most actions it takes (default 200)
## scripted: an ordered list of actions, with an expect after each.
##   actions  Array of steps. A step is one of:
##              {"do": action id}      performs the action
##              {"wait": seconds}      lets that much game time pass with no input
##              {"steps": [step, ...]} plays a group of steps, which may hold groups
##            and may also have:
##              "repeat": n            how many times (default 1)
##              "until": condition, "at_most": n
##                                     instead of repeat: again until the condition holds, which is
##                                     checked before the first try and after each one. When it
##                                     doesn't hold after n tries, the run ends with a finding
##              "expect": condition    checked after the step (after the last repeat)
##            and with "do" only:
##              "hold": seconds        keeps the key or button of an `input` action down that long
##              "optional": true       passes over the step, and its expect, when the action isn't
##                                     offered at that moment
##            A condition is a Dictionary of keys the adapter's state() must have with these values
##            ("view" is the current view's catalog id), or a Callable(state: Dictionary) -> bool.
##            After an action that keeps everybody busy (nothing is offered), a condition that doesn't
##            hold yet is judged when something is offered again. A step or group that ends with an
##            optional action or a wait is judged at once. A try in which everything is passed over
##            counts, and lasts one frame, so put a wait in a group of optional steps.
##            Seconds are game time, at the 60 frames a second autoplay runs at, so a slow computer
##            waits the same number of frames. A game in real time, as an example: gather wood
##            whenever that's possible, half a second apart, until there is enough, in at most 60 tries:
##              {"steps": [{"do": "gather", "optional": true}, {"wait": 0.5}],
##                  "until": func(state: Dictionary) -> bool: return int(state["wood"]) >= 10, "at_most": 60}
##            While nothing at all is offered, a "do" that isn't optional waits (no_action_seconds,
##            below); when other actions are offered but not this one, that's a finding.
##            Each action and each wait is a step of the run, with a number. A step passed over isn't.
## strategy: picks among the legal actions for `steps` actions or until the run is over.
##   strategy  "random" (weighted), "greedy" (the highest `score`) or "end_turn" (the progress
##             action whenever it's offered and nothing blocks it, else a random one)
##   steps     int, default default_steps
##   weights   Dictionary of action id to weight, for random and end_turn (default: the action's
##             own `weight`, else 1.0); 0 means never; when every candidate is at 0 the step
##             picks nothing (smoke then plays the progress action, a strategy ends)
##   score     Callable(action: Dictionary, state: Dictionary) -> float, required for greedy; ties
##             go to the action listed first
## --steps N caps every scenario at N steps.

const KEYS: PackedStringArray = ["id", "title", "kind", "seed", "turns", "actions_per_turn", "skip_views",
	"steps", "actions", "strategy", "weights", "score"]
const KINDS: PackedStringArray = ["smoke", "scripted", "strategy"]
const STRATEGIES: PackedStringArray = ["random", "greedy", "end_turn"]
const STEP_KEYS: PackedStringArray = ["do", "wait", "steps", "repeat", "until", "at_most", "expect", "hold", "optional"]
## The step keys beside which an unknown key is an error. A step with only do, repeat and expect may
## carry other keys (a note, say), as scenarios have always been allowed to, unless one looks like a
## misspelling of these.
const STRICT_KEYS: PackedStringArray = ["wait", "steps", "until", "at_most", "hold", "optional"]

## The seed a scenario plays with when neither --seed nor its own `seed` gives one.
var default_seed: int = 1
## The actions a strategy scenario takes when it doesn't say.
var default_steps: int = 50
## The turns smoke plays when it doesn't say.
var smoke_turns: int = 3
## Frames to wait after each action before the invariants are checked.
var settle_frames: int = 3
## Then, while a Tween that ends is still running, up to this many more frames (5 seconds at the
## 60 frames a second autoplay runs at), so an animation ends the same way on every run.
var tween_frames: int = 300
## Progress blocked across this many actions, with nothing offered that unblocks it, is a softlock.
var softlock_actions: int = 10
## Nothing offered for this long, in seconds of game time, while the run isn't over, is a finding;
## until then the run waits. Ten seconds outlasts most moments in which a player can only watch (an
## animation, everybody busy), and is about when a player starts to think the game has stopped. Set
## it higher for a game with longer ones; 0 makes it a finding at once.
var no_action_seconds: float = 10.0
## An action (with its settle frames, without a hold) slower than this, in seconds, is a finding.
var step_seconds: float = 5.0
## A step that hasn't finished after this many seconds stops the run.
var stuck_seconds: float = 60.0
## The orphan-node count growing at every one of this many turns in a row is a finding.
var orphan_turns: int = 3


## Every scenario. Override this.
func scenarios() -> Array[Dictionary]:
	return []


## The scenarios, checked: [entries, errors]. An entry with an error is left out; a missing smoke
## scenario is an error.
func checked_scenarios() -> Array:
	var entries: Array[Dictionary] = []
	var errors: PackedStringArray = PackedStringArray()
	var seen: Dictionary = {}
	var id_format: RegEx = RegEx.create_from_string("^[a-z0-9_]+$")
	var smokes: int = 0
	var index: int = 0
	for raw: Dictionary in scenarios():
		index += 1
		var id: String = str(raw.get("id", ""))
		var where: String = "tools/autoplay_scenarios.gd: scenario %d%s" % [index, "" if id.is_empty() else " (%s)" % id]
		var problems: PackedStringArray = PackedStringArray()
		for key: Variant in raw:
			if not KEYS.has(str(key)):
				problems.append("unknown key '%s' (known: %s)" % [key, ", ".join(KEYS)])
		if id.is_empty() or id_format.search(id) == null:
			problems.append("id must be lower-case letters, digits and _")
		elif seen.has(id):
			problems.append("duplicate id, also scenario %d" % int(seen[id]))
		var kind: String = str(raw.get("kind", ""))
		if not KINDS.has(kind):
			problems.append("kind must be one of %s" % ", ".join(KINDS))
		for key: String in ["seed", "turns", "actions_per_turn", "steps"]:
			if raw.has(key) and not (raw[key] is int and int(raw[key]) >= 0):
				problems.append("%s must be a whole number, 0 or more" % key)
		if raw.has("skip_views") and not (raw["skip_views"] is Array):
			problems.append("skip_views must be an Array of catalog ids")
		if raw.has("weights") and not (raw["weights"] is Dictionary):
			problems.append("weights must be a Dictionary of action id to weight")
		if kind == "scripted":
			if not (raw.get("actions", null) is Array) or (raw["actions"] as Array).is_empty():
				problems.append("a scripted scenario needs actions: an Array of {\"do\": action id, \"expect\": ...}")
			else:
				problems.append_array(_step_problems(raw["actions"], ""))
		elif kind == "strategy":
			var strategy: String = str(raw.get("strategy", ""))
			if not STRATEGIES.has(strategy):
				problems.append("strategy must be one of %s" % ", ".join(STRATEGIES))
			elif strategy == "greedy" and not (raw.get("score", null) is Callable):
				problems.append("a greedy strategy needs score: a Callable(action, state) -> float")
		if not id.is_empty() and not seen.has(id):
			seen[id] = index
		if not problems.is_empty():
			for problem: String in problems:
				errors.append("%s: %s" % [where, problem])
			continue
		if kind == "smoke":
			smokes += 1
		var entry: Dictionary = raw.duplicate()
		entry["title"] = str(raw.get("title", id))
		entries.append(entry)
	if smokes == 0:
		errors.append("tools/autoplay_scenarios.gd: a smoke scenario is required ({\"id\": \"smoke\", \"kind\": \"smoke\"})")
	elif smokes > 1:
		errors.append("tools/autoplay_scenarios.gd: only one smoke scenario, please (%d found)" % smokes)
	return [entries, errors]


## What's wrong with a scripted scenario's steps, groups included: step 2 of action 3 is "action 3.2".
func _step_problems(items: Array, prefix: String) -> PackedStringArray:
	var problems: PackedStringArray = PackedStringArray()
	var index: int = 0
	for item: Variant in items:
		index += 1
		var number: String = prefix + str(index)
		var where: String = "action %s: " % number
		var step: Dictionary = item if item is Dictionary else {}
		var kinds: int = 0
		for key: String in ["do", "wait", "steps"]:
			kinds += 1 if step.has(key) else 0
		if kinds == 0 or (step.has("do") and str(step["do"]).is_empty()):
			problems.append("action %s needs \"do\": an action id (or \"wait\": seconds, or \"steps\": an Array of steps)" % number)
		elif kinds > 1:
			problems.append(where + "do, wait and steps can't go together; use one step for each")
		if step.has("wait") and not _is_seconds(step["wait"]):
			problems.append(where + "wait must be a number of seconds above 0")
		if step.has("steps"):
			if not (step["steps"] is Array) or (step["steps"] as Array).is_empty():
				problems.append(where + "steps must be an Array of at least one step")
			else:
				problems.append_array(_step_problems(step["steps"], number + "."))
		if step.has("hold"):
			if not step.has("do"):
				problems.append(where + "hold goes with \"do\"")
			elif not _is_seconds(step["hold"]):
				problems.append(where + "hold must be a number of seconds above 0")
		if step.has("optional"):
			if not step.has("do"):
				problems.append(where + "optional goes with \"do\"")
			elif not (step["optional"] is bool):
				problems.append(where + "optional must be true or false")
		if step.has("repeat") and not (step["repeat"] is int and int(step["repeat"]) >= 1):
			problems.append(where + "repeat must be a whole number, 1 or more")
		if step.has("until"):
			if not (step["until"] is Callable or (step["until"] is Dictionary and not (step["until"] as Dictionary).is_empty())):
				problems.append(where + "until must be a Dictionary with at least one key, or a Callable(state) -> bool")
			if not step.has("at_most"):
				problems.append(where + "until needs at_most: the most times to try")
			if step.has("repeat"):
				problems.append(where + "until goes with at_most, not with repeat")
		elif step.has("at_most"):
			problems.append(where + "at_most goes with until")
		if step.has("at_most") and not (step["at_most"] is int and int(step["at_most"]) >= 1):
			problems.append(where + "at_most must be a whole number, 1 or more")
		if step.has("expect") and not (step["expect"] is Dictionary or step["expect"] is Callable):
			problems.append(where + "expect must be a Dictionary or a Callable(state) -> bool")
		var strict: bool = false
		for key: String in STRICT_KEYS:
			strict = strict or step.has(key)
		if strict:
			for key: Variant in step:
				if not STEP_KEYS.has(str(key)):
					problems.append(where + "unknown key '%s' (known: %s)" % [key, ", ".join(STEP_KEYS)])
		else:
			for key: Variant in step:
				for known: String in STRICT_KEYS:
					if not STEP_KEYS.has(str(key)) and str(key).to_lower().similarity(known) >= 0.6:
						problems.append(where + "unknown key '%s': did you mean %s?" % [key, known])
						break
	return problems


func _is_seconds(value: Variant) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and float(value) > 0.0
