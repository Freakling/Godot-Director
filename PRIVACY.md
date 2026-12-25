# Privacy policy

Godot Director is a set of files and instructions that runs on your own machine. There is no Godot Director service, account or server.

**What it reads.** Your game's project: its design documents, task list, code, settings and git history, so the AI assistant you use can work on the game. It doesn't collect personal data such as names, emails or addresses. Your git name and email are used by git itself, in your own commits, and with OpenClaw also noted on your machine (below). At session start a hook also reads the names, ids and ages of the processes on this machine, to report ones left running by an ended session. It stores nothing and sends nothing. To turn it off, set `GODOT_DIRECTOR_ORPHAN_REPORT=0`.

**What it writes.** Files in your game's repository (the workflow files, design records and code the assistant builds), git commits you approve, and the project check's logs under the game's `.godot/` folder. The records gate keeps its state in `.godot-director/state/records/`, which git ignores: the summaries shown to you with their lines, the word you approved each with and when, and, with Claude Code, the ids of the sessions, how far each has read, and the start of the prompts a session scheduled; never the text of your other messages. An approved commit's message carries the approval word and its date. Everything stays on your machine, in your repository, apart from what OpenClaw needs. If you use OpenClaw, setup also writes outside the repository, on the same machine: the Godot Director plugin, installed in OpenClaw's own folder, a workspace folder for each of the game's agents, which holds its temporary files, and next to it a `godot-director/` folder with the game's path, its agent's id and the time of its last session there, the git name and email its commits use (to notice when a session changes them), and your models' test results. Your OpenClaw config gets the plugin and the agents, when you apply the setup or run its commands. A game built with it also keeps a play log on the machine it runs on (`user://logs/play/`), with the OS user name, the home path and the install id scrubbed out; Godot Director never sends it anywhere.

**What it sends.** Nothing, apart from the release check below. Godot Director has no telemetry or analytics, and, apart from that check, sends nothing to us or to any other service.

**Release check.** At session start, at most once a day, a hook reads the public list of Godot Director's release tags from GitHub (`git ls-remote`), to tell you when the project is behind the latest release. It sends no project data; GitHub sees an ordinary request from your machine, under GitHub's terms. To turn it off, set `GODOT_DIRECTOR_RELEASE_CHECK=0`, for example in `.claude/settings.local.json` › env.

**Downloads.** When the installer skill runs without a local copy of Godot Director (for example after `npx skills add`), it downloads Godot Director from `https://github.com/Freakling/Godot-Director` with `git clone`. That is a download from GitHub, under GitHub's own terms; no project data is uploaded.

**Your AI assistant.** The assistant you use (for example Claude Code) sends your conversation and the files it reads to its own provider, under that provider's terms and privacy policy. Godot Director doesn't change what your assistant shares.

**Retention.** With Claude Code, Godot Director keeps nothing outside your repository: delete the files to remove it. With OpenClaw, also run `openclaw plugins uninstall godot-director`, and delete the `godot-director/` folder and the agents' `workspace-` folders in OpenClaw's state folder, and the agents in your config.

**Contact.** Open an issue at https://github.com/Freakling/Godot-Director/issues.
