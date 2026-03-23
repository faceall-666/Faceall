WORKFLOW.md

Purpose

This file defines the working model between:
	•	Cloud Code
	•	Manus
inside the HABD project

The goal is to avoid:
	•	duplicated work
	•	patching loops
	•	unclear ownership
	•	broken integrations
	•	unreviewed large changes
	•	regressions inside the wider HABD app

This workflow must be followed for any non-trivial task.

⸻

Project context

HABD is not a single screen or isolated mini-app.

It is a larger ecosystem that includes:
	•	home experience
	•	الدوانية
	•	online play
	•	HABD board game / هبد اللوحية
	•	shared avatars / profiles / social systems
	•	shared UI and layout systems
	•	shared routing and state patterns

This means all major changes must be evaluated not only for local success, but also for ecosystem safety.

⸻

Tool roles

Cloud Code = Builder

Cloud Code should be used primarily for:
	•	implementation
	•	refactors
	•	rebuilds
	•	component rewrites
	•	screen-level redesigns
	•	code generation on dedicated branches
	•	structured code edits inside a defined scope

Cloud Code is strongest when given:
	•	exact scope
	•	clear files or modules
	•	explicit success criteria
	•	strict non-goals
	•	a dedicated branch-based workflow

Cloud Code should not be the final authority for merge safety across the whole HABD app.

⸻

Manus = Reviewer / Integrator

Manus should be used primarily for:
	•	project reading
	•	diagnosis
	•	scoped review
	•	compatibility checks
	•	regression checks
	•	integration safety checks
	•	merge decisions
	•	ecosystem-level reasoning
	•	checking whether new code breaks other surfaces

Manus is strongest when given:
	•	a GitHub branch / PR / commit to inspect
	•	a review task
	•	explicit integration/safety questions
	•	comparison against the current live project

Manus should not be used as the primary tool for large-screen rebuilding if Cloud Code is already doing the heavy implementation.

⸻

Default workflow

For any meaningful UI/game/system task, use this sequence:

Step 1 — Scope the task

Before touching code, define:
	•	what exactly is being changed
	•	what is out of scope
	•	whether the issue is:
	•	element-level
	•	screen-level
	•	system-level

If the issue is screen-level or system-level, do not solve it with random patches.

Step 2 — Decide the tool

Use:
	•	Cloud Code for execution and rebuild
	•	Manus for review and safe integration

Step 3 — Cloud Code works on a dedicated branch

Cloud Code must:
	•	create or use a dedicated Git branch
	•	avoid editing main directly
	•	keep scope limited
	•	avoid unrelated cleanup
	•	commit clearly
	•	summarize what changed

Step 4 — Manus reviews from GitHub

After Cloud Code finishes and pushes changes:
	•	Manus reviews the branch / PR / commit
	•	Manus compares changed files to the current project
	•	Manus checks for regressions and compatibility
	•	Manus returns a merge verdict

Step 5 — Merge only after review

Do not merge large changes until Manus or an equivalent review step confirms:
	•	safe to merge
or
	•	needs fixes before merge

⸻

Branch policy

Always use dedicated branches for non-trivial work.

Examples:
	•	claude/habd-playing-screen-rebuild
	•	claude/habd-dice-placement-refactor
	•	claude/habd-social-layer-port
	•	claude/habd-board-geometry-fix

Do not use vague branch names.
Do not pile multiple unrelated goals into one branch.

If a branch becomes too broad, split it.

⸻

Commit policy

Each substantial change should have:
	•	a clean commit message
	•	a clear summary
	•	no mixed unrelated edits

Preferred commit examples:
	•	feat: rebuild HABD playing screen with board-centric layout
	•	fix: resolve text containment and safe-area issues in HABD
	•	refactor: move dice ownership UI to player-anchored placement
	•	feat: port online social layer into HABD board screen

Avoid:
	•	misc fixes
	•	updates
	•	small changes
	•	mixed unrelated commit messages

⸻

Scope discipline

When sending a task to Cloud Code

Always include:
	•	exact goal
	•	exact files or file area if known
	•	non-goals
	•	success criteria
	•	what should not be touched

Bad:
"Fix the game screen"

Good:
"Rebuild HABD playing screen layout so the board becomes central, players sit around it, dice follows active player, and social bubbles anchor to sender. Do not change gameplay rules, do not modify other pages, do not add new features."

When sending a task to Manus

Always include:
	•	branch / PR / commit
	•	review goal
	•	what risk you care about
	•	what surfaces must remain safe

Bad:
"Check this code"

Good:
"Review branch claude/habd-playing-screen-rebuild and verify it does not break الدوانية, online play, shared components, routing, safe-area handling, or social layer behavior."

⸻

File ownership mindset

Not all files are equally safe to change.

Safe-ish zone

Files local to the current feature/screen, such as:
	•	HABD screen files
	•	HABD-local components
	•	HABD-local CSS
	•	HABD-local hooks
	•	HABD-local utilities

Caution zone

Shared files such as:
	•	global theme tokens
	•	shared player/avatar components
	•	global sound utilities
	•	shared app shell
	•	shared routing
	•	shared social layer
	•	shared contexts

If Cloud Code touches shared files:
	•	it must say why
	•	the scope must be justified
	•	Manus must review the blast radius carefully

⸻

UI and UX tasks

For UI/game UX work, Cloud Code should not mark anything "done" based only on:
	•	passing TypeScript
	•	passing lint
	•	passing local tests

Any meaningful UI task must also include:
	•	visual verification
	•	screenshots or clips where relevant
	•	explicit note of whether issue is actually closed

Required UI closure checklist

Before calling a UI task complete, verify:
	•	layout is coherent
	•	no overlapping critical elements
	•	no broken safe-area behavior
	•	no vertical or escaped text
	•	the board/player/dice hierarchy makes sense
	•	interaction feels complete, not halfway fixed

If the issue is motion-related, verify:
	•	start
	•	transition
	•	settle
	•	final state

⸻

Screenshots, clips, and proof

For non-trivial UI work, expected output from Cloud Code includes:
	•	screenshots before/after
	•	clip or GIF if motion matters
	•	what changed
	•	what remains open
	•	exact files changed

For review work, expected output from Manus includes:
	•	files changed
	•	risk assessment
	•	possible regressions
	•	final verdict

No "trust me" completions.

⸻

Known recurring failure mode to avoid

A common failure mode in this project is:
	1.	a problem is diagnosed at screen/system level
	2.	the execution tool applies a local patch
	3.	one visible symptom improves
	4.	the screen remains unbalanced
	5.	the task is reported as done
	6.	the same problem reappears elsewhere

This workflow exists specifically to prevent that pattern.

Do not repeat it.

⸻

Acceptance language

Use these status labels consistently:

fixed

The issue is fully closed and verified

improved but pending

It is better, but still not acceptable as complete

blocked

Cannot proceed without clarification or dependency

Never use "done" for something that is merely improved.

⸻

GitHub as the bridge

GitHub is the operational bridge between Cloud Code and Manus.

Do not rely on:
	•	session links alone
	•	vague summaries
	•	local-only edits
	•	uncommitted work
	•	screenshots without code traceability

The preferred path is:
	•	Cloud Code branch
	•	GitHub commit / PR
	•	Manus review from GitHub
	•	merge decision

⸻

What Cloud Code should output at the end of a task

Every meaningful Cloud Code task should end with:

Branch

Which branch contains the work

Files changed

Exact list

What changed

Behavioral summary

Why this approach

Why it solves the problem better than local patching

What remains open

Anything intentionally not included

Verification

What was checked visually/functionally

⸻

What Manus should output at review time

Every meaningful Manus review should end with:

Files reviewed

List

Safe changes

What looks safe

Risky changes

What may affect shared systems

Potential regressions

What could break

Integration verdict

One of:
	•	Safe to merge
	•	Needs fixes before merge

⸻

Task routing recommendations

Send to Cloud Code when:
	•	rebuilding a screen
	•	refactoring board layout
	•	changing UI hierarchy
	•	rewriting components
	•	improving animation logic
	•	restructuring local feature code

Send to Manus when:
	•	checking compatibility with the whole app
	•	reviewing a Cloud Code branch
	•	detecting regressions
	•	comparing implementation to product brief
	•	deciding if a branch is safe to merge

⸻

HABD-specific collaboration guidance

Playing screen

For the HABD playing screen:
	•	prefer Cloud Code for structural rebuilds
	•	prefer Manus for post-build review

Social layer reuse

If porting:
	•	quick messages
	•	emotes
	•	gifts
from online play into HABD:
	•	Cloud Code may do the port/adaptation
	•	Manus must verify that shared systems are not broken

Board logic vs screen logic

If a task is primarily:
	•	layout
	•	screen composition
	•	player placement
	•	dice placement
	•	text containment
	•	overlay positioning
send it to Cloud Code

If a task is primarily:
	•	does this break the bigger app?
	•	does this regress another surface?
	•	is this safe to merge?
send it to Manus

⸻

How to recover if work goes off track

If Cloud Code starts patching randomly:
	1.	stop new implementation
	2.	request a diagnosis
	3.	restate scope
	4.	narrow task
	5.	force branch-based disciplined output

If Manus starts implementing instead of reviewing:
	1.	stop feature work
	2.	switch back to review mode
	3.	ask for compatibility verdict only

⸻

Prompting style guidance

For Cloud Code

Use:
	•	precise scope
	•	specific outcomes
	•	non-goals
	•	required deliverables
	•	strict completion criteria

For Manus

Use:
	•	branch/PR references
	•	specific review questions
	•	ecosystem safety checks
	•	merge/no-merge decision request

⸻

Example workflow

Example 1 — Playing screen rebuild
	1.	Ask Cloud Code to rebuild the HABD playing screen on a dedicated branch
	2.	Cloud Code commits and returns branch name
	3.	Send branch to Manus
	4.	Manus reviews compatibility with:
	•	الدوانية
	•	online play
	•	shared UI
	•	routing
	•	safe areas
	5.	Merge only after safe verdict

Example 2 — Social panel reuse
	1.	Ask Cloud Code to port online quick messages/emotes/gifts into HABD on a branch
	2.	Ask Cloud Code to keep scope local to HABD screen and reuse systems carefully
	3.	Send resulting branch to Manus
	4.	Manus verifies shared systems were not broken

⸻

Final rule

Cloud Code builds.
Manus reviews.
GitHub connects them.

If this rule is followed consistently, the project moves faster with fewer regressions and much less patching.

⸻

End of file
