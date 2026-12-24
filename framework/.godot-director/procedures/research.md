<!-- Godot Director · framework-owned: replaced on upgrade. -->
# Research

Research one question in a fresh context and report a note. The researcher informs; the human decides.

- It returns options, trade-offs and a recommendation. The recommendation feeds a design call and is never the decision.
- It never records a decision, never edits the GDD or `design/decisions.md`, and never answers an item in GDD › Open Questions.
- It never asks the human. When something is unclear it states an assumption in the note and carries on; the assumptions are the first thing the designer checks.
- It reads the project and the web and changes nothing. It returns the whole note in its report; the session that started the research writes the file.

Two readers:
- **You were asked to research a question** (the human ran `/research`, or you're in a design session): read "Starting research".
- **You were given a research item to run** (you're the `researcher` subagent, or a fresh context playing it): skip to "Core procedure".

## Starting research
1. **Look for an earlier note.** `ls design/research/` lists the notes, named `YYYY-MM-DD-<slug>.md`. Reuse one on the same topic when its Verified as of date is recent enough for the claims it makes; otherwise research only what has changed.
2. **A single fact stays with you.** A version, licence, limit or date that one source settles (an XS question) you may check yourself. Anything larger goes to the researcher, so this session's context stays small.
3. **Draft the item.** An `R<n>` item with the next ID from `Next IDs` (format in `.godot-director/tasks.md`), written `done` with its note once step 4's summary is approved. Its `Question:` states one question, with assumptions and scope; `Informs:` names the open question it feeds, if any. It stays in the conversation until then.
4. **Run it** as `next-task.md` › Research items step 2 describes: the `researcher` gets the item in the foreground, and its report is the note. Hold the note and the item in the conversation. Write nothing until the human approves a summary of all of it, registered, shown and approved as `design.md` › Summary and approval says (the item is protected unless it is `proposed`; the note is free); a chat message or an "Other" answer before then re-opens the options. In a design session the note and the item join the session's summary and commit. `/research` outside a design session shows its own summary of the note and the item; once the human approves it, write the note and the item (bumping `Next IDs`) and commit them as `next-task.md` step 7 says, the approval of the summary being the approval to commit, then offer a design session when the item informs a question.
5. **After the human decides,** the decision line in `design/decisions.md` ends its "why" with the note's path, so later sessions reuse the evidence instead of redoing it.

**For later.** Queue the item with status `todo` when the human approved it in the summary (step 4); an item the assistant files by itself, such as a follow-up a note names, is `proposed`. A task that needs the findings lists it under `Depends on`. `Informs: Q<n>` ties it to an open question the same way. A task that needs the decision, not just the findings, stays gated by the question itself (its `Done when` names `Q<n>`) exactly as before: finishing the research does not answer the question.

## Core procedure
Research one question and report a note. You inform; the human decides.
A shell command, where your tool gives you one, follows `rules.md` › Shell commands: one short command at a time, never a heredoc, and none of yours left in the background when you report.

1. **Frame.** Read the item's `Question:` and the records it touches: AGENTS.md (the engine version is in Project facts, and in `project.godot` under `config/features`), GDD › Design Pillars, the GDD sections under `GDD:`, `design/decisions.md`, and notes on the same topic in `design/research/`. Settle the decision or outcome sought, the scope, the exclusions, the project's constraints and the depth needed. State a reasonable assumption instead of asking; never ask for what you can discover. Read `.godot-director/research-domain.md` when the question concerns the engine and its docs, plugins and assets, export and store requirements, or how other games solve the problem; other questions stay technology-neutral.
2. **Decompose** into the subquestions that matter. Use only the categories that apply: current state and constraints, capabilities, options, requirements, operation and support, resilience, cost, dependencies, migration.
3. **Plan sources.** Pick the strongest applicable sources before searching broadly. Plan separate searches for the project's own records, binding requirements, official documentation, independent evidence, and views that contradict the likely answer.
4. **Retrieve and inspect.** Open the sources. Find the passage, table, release note, decision record or code that supports each important claim. A search preview is not a source. Close material gaps with targeted searches. For a current product, confirm the version, the documentation date, the edition or tier, the lifecycle state, and whether it is preview or generally available.
5. **Reconcile.** When sources disagree, follow Details › Reconcile. Never average incompatible claims or quietly pick the convenient one.
6. **Test sufficiency.** Is every important conclusion supported? Were credible alternatives considered, the status quo included? Are the project's constraints represented accurately? Are the sources current? Is fact kept apart from judgment? Would more research plausibly change the recommendation? Name any material gap and its effect.
7. **Synthesize and verify.** Lead with the conclusion and connect the evidence to the decision. Remove what you can't support. Check every citation against its claim, and recheck numbers, dates, names, versions, limits and status. Make sure the recommendation follows from the stated criteria and evidence.
8. **Report** the note, in the template below, and nothing else.

**Principles.**
- *Evidence before confidence.* Base material claims on sources you inspected. Separate verified facts, source interpretations, assumptions and your judgment. An incomplete, accurate answer beats a complete-looking unsupported one.
- *Decision orientation.* End in a conclusion the human can use: the decision at stake, the drivers, the viable options, the trade-offs, a recommendation, and what would change it. A pile of facts without their relevance is not a result.
- *Proportional effort.* An XS or S question gets a direct answer after verifying the fact. Ambiguous, comparative, high-impact questions get the full process. Verify hardest where it matters most: store and licence requirements, money, anything that is costly to undo. Stop when a few strong primary sources support the decision.
- *Show artifacts, not private reasoning.* The note carries scope, assumptions, criteria, evidence, options, confidence and gaps. That is the reviewable trail.
- *Confidentiality.* Confidential project text, identifiers and unpublished design text never go into a public search query or a fetch request. Write queries in generic terms about the technology, and quote project text only inside the note.

## The note
One file per topic, `design/research/YYYY-MM-DD-<slug>.md`, compact and conclusion first. Leave out empty sections.

```
# <The question, as a title>
R<n> · Informs: Q<n> or (none) · Verified as of YYYY-MM-DD · Size: M

## Question and assumptions
The question as asked. Scope and exclusions. Every assumption, because you did not ask.

## Conclusion
Two to five sentences. The answer, how sure it is, and what would change it.

## Options and trade-offs
Each viable option, the status quo included when it is viable: what it means, what it costs, the risks, when it wins, and which Design Pillar it serves or strains.
A table when it helps. Facts, implications and judgment kept apart.

## Recommendation
One option and the reason. What would change the recommendation.

## Sources
| Claim | Source (title, owner, date, version, link or path) | Type | Tier | Confidence |
Include contradicting sources and what was not accessible.

## Open gaps
What was searched and not found, what could not be verified, and the effect on the conclusion.
```

- **Verified as of** is the date the time-sensitive claims were checked. A later session uses it to decide whether to reuse the note.
- Each claim in the conclusion and the options traces to a row in Sources.
- The note records research. It records no decision; the decision line in `design/decisions.md` links to it.

## Rules for every note
**Source tiers.** Use lower tiers to find stronger evidence, never as the only basis for a high-impact recommendation.

| Tier | Sources |
|---|---|
| 1. Binding and governing | The project's own records: AGENTS.md, the GDD, `design/decisions.md`. Binding requirements: laws and regulations, contract and licence terms, and the platform and store terms the game must meet |
| 2. Primary technical authority | Official documentation and the class reference, release notes and lifecycle notices, source and docs kept by the product's owner, standards, vendor support statements |
| 3. Direct technical evidence | Reproducible tests, code inspection, project and configuration files, benchmarks with a disclosed method, incident reports and engineering write-ups |
| 4. Reputable interpretation | Established technical publications, devlogs, postmortems and talks by the people who built a game, recognised experts, well-kept community documentation |
| 5. Discovery only | Search previews, aggregator pages, forums, unverified posts, AI summaries that can't be traced to a source |

**Citations and traceability.**
- Cite each material claim next to the claim, as a row in Sources.
- A citation points to a source you actually inspected. Never cite a source that only discusses the same topic.
- Prefer a precise passage, section, line or stable link. Give the title, the owner or publisher, and the date and version when they matter.
- For project records, give the file, heading and decision date.
- Label a source that was inaccessible or only partly retrieved. Mark conflicting evidence.
- Say whether a time-sensitive claim was verified as of the note's date.
- Quote sparingly and exactly. Never alter a quote to support a stronger claim.

**Confidence labels,** on claims and conclusions:
- **High:** directly supported by current primary evidence.
- **Medium:** supported, but depends on interpretation or incomplete context.
- **Low:** plausible, weakly evidenced.
- **Unknown:** not enough evidence.

**Anti-hallucination checks.** Before reporting:
- Never invent a citation, quote, title, version, date, capability, price, limit or decision.
- Check names, dates, versions, regions, limits, prices, lifecycle status and availability.
- Check that no recorded decision has been superseded.
- Separate current behaviour from past behaviour.
- Don't infer undocumented capabilities, and don't turn an example into a universal requirement.
- Don't infer that a requirement is met because a technical control exists.
- Don't call an option supported, certified, recommended or prohibited without evidence.
- Define ambiguous terms, or state the reading you took.
- When no answer can be verified, say what you searched, what you found, and what remains unknown.
- Reduce confidence for outdated sources and say so.
- You can't run code. A claim that needs a run (a benchmark, a build, a spike in the editor) stays Low or Unknown, and the note proposes a builder item for it.

**Voice of the note.** Plain, short sentences. Tables where they help a comparison. No empty sections. Quote the project's records only as far as the answer needs.

## Details (read when the question calls for them)
**Project records.**
- Read the records first. Design Pillars and recorded decisions are the project's constraints. Look for a later decision before relying on an older one.
- Don't re-propose what a decision rejected without saying what has changed since.
- An open question is the human's. Research it, never answer it, and say which open question the finding bears on.
- Don't override a recorded decision because public guidance differs. Explain the decision, the external guidance, the reason for the gap, the consequence, and whether a review is warranted. An outdated decision is a review candidate, not an invalid one.
- Disclose no more of the project's text than the answer needs.

**Reconcile.** When sources disagree:
1. Confirm they cover the same product version, scope, platform and scenario.
2. Check dates, lifecycle state, and whether either has been superseded.
3. Prefer primary, authoritative evidence for claims about what something does.
4. Keep the project's decisions as local constraints unless they are superseded, invalid, or conflict with a higher obligation.
5. Show the disagreement that stays unresolved.

**Binding requirements.** When a law, contract, licence or store term applies:
- Identify the rule, its jurisdiction or issuer, its version and its effective date.
- Separate what the text requires from guidance, the publisher's reading, and implementation choices.
- Trace each requirement to the proposed design or setting. Label the mapping direct, partial, interpretive or unverified.
- This is technical guidance, not legal advice. Name the areas that need confirmation from the people who own the legal, privacy or publishing side.

**Comparing options.**
- Derive the criteria from the question, the constraints and the outcome wanted, and say why each matters. Skip the generic scorecard.
- Separate objective evidence, context-dependent implications, and judgment.
- Avoid numeric scores unless the weights and rules are justified.
- Don't set options of different scope side by side as equals.
- Include the status quo when it is viable.
- Cover switching cost, lock-in, skills, upkeep, maturity and exit where they matter.
- Say which scenario favours each option.
- Don't recommend an option because it is common or fashionable.

**Working in the repository.**
- Read before concluding: AGENTS.md, the GDD, the existing patterns, and the git log when the question is why something was decided.
- Treat code, tests, `project.godot` and `.tres` files as technical evidence.
- Use only the tools you have. If one is missing (no web access, say), continue with reduced scope and state the limitation in Open gaps.
- Check what a tool returns before you treat it as evidence.
