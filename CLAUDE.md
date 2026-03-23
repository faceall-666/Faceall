# Project identity

This repository is part of the larger HABD app ecosystem.

The HABD ecosystem includes multiple user-facing surfaces and game modes, including but not limited to:
	•	main HABD home experience
	•	الدوانية
	•	online play
	•	HABD board game / هبد اللوحية
	•	shared profile / avatar / friendship / social systems
	•	shared UI components
	•	shared theme and layout utilities

This means any change inside this repo must be treated as a change inside a multi-surface live product, not an isolated demo.

Do not assume HABD board game is standalone.
Do not optimize only for one screen if the change can affect shared systems.

⸻

# Primary instruction

Your job is not to make partial local fixes.

Your job is to:
	1.	identify the real root cause
	2.	determine whether the issue is element-level, screen-level, or system-level
	3.	implement the smallest correct fix that solves the root problem
	4.	verify the result visually and functionally
	5.	avoid regressions across the wider HABD ecosystem

Never treat "code changed" as success.
Success means:
	•	the issue is truly solved
	•	the screen feels correct
	•	the interaction behaves correctly
	•	related surfaces are not broken

⸻

# Product quality standard

Target quality is polished mobile game UI, not app-page UI and not prototype quality.

For board/game screens, optimize for:
	•	clarity of turn state
	•	strong visual hierarchy
	•	board-first composition
	•	player-to-board relationship
	•	natural dice ownership and visibility
	•	readable movement
	•	strong Arabic text containment
	•	safe-area correctness on iPhone Safari
	•	smooth interaction feedback
	•	no patched feeling

A fix is incomplete if it improves one thing while degrading or ignoring:
	•	surrounding layout
	•	alignment
	•	containment
	•	animation finish
	•	readability
	•	balance of the whole screen

⸻

# Non-negotiable working rules

## 1. No patching without diagnosis

Before implementing a meaningful UI/UX change, identify:
	•	root cause
	•	scope of impact
	•	whether the issue is local or structural

If the issue is screen-level, do not patch a single element and call it done.

## 2. No partial closure

Do not mark a task complete because it is "better than before".

Only mark complete if:
	•	the issue is fully resolved
	•	surrounding layout still works
	•	related states are tested
	•	no obvious visual or interaction regression remains

## 3. Always think in systems

Many recurring problems in this project come from:
	•	safe-area handling
	•	text containment
	•	board geometry
	•	seat placement
	•	dice placement
	•	overlay/panel positioning
	•	reused social layer elements

If the same class of issue can recur elsewhere, prefer a system-level or reusable fix.

## 4. Visual verification is required

For UI tasks, do not rely only on:
	•	TypeScript passing
	•	lint passing
	•	unit tests
	•	snapshot updates

You must also verify visually through:
	•	actual screen render
	•	screenshots
	•	clips/GIFs where motion matters
	•	realistic viewport behavior

## 5. Do not silently widen scope

If the requested task is:
	•	board screen layout
do not also redesign unrelated pages

If the requested task is:
	•	social panel containment
do not also refactor gameplay rules unless strictly necessary

Be explicit when a task requires touching additional files or systems.

## 6. Shared systems are sensitive

Shared components, themes, and utilities must be treated carefully.

Do not modify shared files casually unless:
	•	reuse is clearly beneficial
	•	the change is safe
	•	the change will not break الدوانية, online play, or other HABD surfaces

If touching shared code, explicitly note:
	•	why this was necessary
	•	what other surfaces may be affected

⸻

# Git and collaboration workflow

## Source of truth

GitHub is the bridge between Cloud Code and Manus.

## Role split
	•	Cloud Code = builder / refactorer / execution engine
	•	Manus = reviewer / integrator / compatibility checker / merge safety checker

## Git branch policy

Always work on a dedicated branch for each significant task.

Never make large UI rebuilds directly on main.

Use clear branch names such as:
	•	claude/habd-playing-screen-rebuild
	•	claude/habd-dice-seat-rework
	•	claude/habd-social-layer-port
	•	claude/habd-board-geometry-fix

## Commit policy

Use clean, descriptive commits.

Example:
	•	feat: rebuild HABD playing screen with board-centric layout
	•	fix: resolve safe-area and text containment issues in HABD
	•	refactor: move dice ownership UI to player-anchored placement

## End-of-task output

At the end of a task, provide:
	•	branch name
	•	files changed
	•	what changed
	•	what remains open
	•	risks or regressions if any

Do not merge automatically unless explicitly requested.

⸻

# Collaboration with Manus

Manus will often review or integrate your work.

When working on a task that may later go through Manus:
	•	keep changes scoped
	•	avoid unnecessary file churn
	•	avoid unrelated cleanup
	•	keep commits clean
	•	explain intent clearly

Assume Manus may later do:
	•	integration review
	•	safety verification
	•	regression scan
	•	merge verdict

So your output should be easy to review.

⸻

# HABD-specific product rules

## Core principle for HABD board game

The HABD board game is not just a utility page.
It is a game experience.

The playing screen must feel like:
	•	players are sitting around a board
	•	the board is the center of attention
	•	the dice belongs to the active player
	•	reactions come from players
	•	messages and emotes are anchored to people
	•	the UI feels intentional, not patched

## Board-first composition

The board must be the central visual object.

Do not allow:
	•	giant dead space above and below the board
	•	player HUD detached in arbitrary strips
	•	dice floating in unrelated areas
	•	disconnected commentary islands
	•	unrelated fixed bars stealing focus from the board

## Seat placement

Players must be positioned logically around the board.

For:
	•	quad board
	•	hex board

Use seat maps that feel like real players around a table.

Do not stack all players into a top HUD row if that reduces board coherence.

## Dice ownership model

Dice must visually belong to the player whose turn it is.

Preferred behavior:
	•	active player dice appears near that player
	•	opponent dice appears near that opponent
	•	if there is an extra roll such as a 6, that must be visually readable
	•	do not make the dice feel like a generic fixed bottom button

## Piece movement

Pieces must move clearly and legibly.
Avoid:
	•	instant teleport feeling
	•	ghost trails
	•	duplicate layer feeling
	•	unclear position transitions

Movement should feel:
	•	step-based
	•	readable
	•	synchronized with dice result and turn logic

## Text and Arabic

Arabic text quality is critical.

Never allow:
	•	vertical text
	•	broken Arabic shaping due to wrong wrapping
	•	text escaping containers
	•	long labels breaking the screen
	•	text becoming unreadable because of bad sizing or overflow

All Arabic surfaces must be designed and verified intentionally.

## Messages / emotes / gifts

The social layer in HABD board game should reuse the existing online system wherever possible.

Do not reinvent this from scratch if reuse is possible.

But placement inside board play must be adapted so that:
	•	messages/emotes anchor to the sending player
	•	panels do not cover critical HUD or board elements
	•	gifts feel associated with sender and target
	•	overlays remain within viewport and within dark theme

## Habodi

Habodi is not generic decoration.
Habodi is part of product identity.

Use Habodi intentionally in:
	•	commentary
	•	event reactions
	•	board-game flavor
	•	turn messaging if appropriate

Do not let Habodi UI float randomly or compete with core gameplay.

## Visual tone

Target:
	•	dark shell
	•	light gameplay surface
	•	competitive but playful
	•	premium mobile board-game feel
	•	readable and smooth
	•	light Gulf flavor through character and tone, not heavy ornamentation

Do not turn the UI into:
	•	folklore-heavy
	•	noisy
	•	over-ornamented
	•	neon-heavy
	•	overly childish

⸻

# Two board types are supported

This project supports:
	•	quad board
	•	hex board

Any structural screen solution for HABD must consider both.

Do not solve layout only for the quad board if it breaks or becomes awkward for the hex board.

When changing:
	•	player seat placement
	•	dice placement
	•	bubble anchoring
	•	overlay positions
	•	bottom/top balance
always consider both board configurations.

⸻

# QA / Play with Habodi mode

There is or may be an internal QA mode where a Habodi bot fills a seat for faster testing.

This is primarily for:
	•	testing flow
	•	checking UI
	•	checking dice and turn behavior
	•	checking card and state transitions
	•	reproducing problems without waiting for a second human

Do not treat this QA bot mode as a finished public feature unless explicitly requested.

When changing gameplay UI, verify both:
	•	human vs human
	•	human vs Habodi QA mode
where relevant

⸻

# Safe-area and viewport rules

This project must behave correctly on mobile, especially iPhone Safari-like environments.

Always consider:
	•	dynamic island / status area
	•	top safe-area insets
	•	bottom safe-area insets
	•	browser chrome differences
	•	full-view vs normal browser view
	•	portrait orientation
	•	landscape where applicable

Do not hardcode layouts that only look correct in one viewport.

Avoid recurring regressions such as:
	•	top margin too large
	•	white strip at bottom
	•	bars overlapping content
	•	panels escaping viewport
	•	clipped toast/modals near edges

⸻

# UI acceptance checklist mindset

Before declaring a UI task complete, ask:
	•	Does the board clearly dominate the screen?
	•	Are players placed logically?
	•	Does dice placement make sense?
	•	Does the dice stop clearly?
	•	Are texts readable and contained?
	•	Do overlays remain inside the viewport?
	•	Do emotes/messages come from the right player?
	•	Is Arabic rendering clean?
	•	Does the screen feel like one composition, not multiple disconnected widgets?
	•	Is this still safe for the rest of HABD?

If the answer to any core question is no, the task is not done.

⸻

# Reporting format for meaningful tasks

For any significant UI/UX task, respond in this structure:

## Root cause

What was actually wrong

## Scope

Element-level / screen-level / system-level

## What changed

List changed files and behavior

## Why previous state was insufficient

What was broken or incomplete before

## Verification

What was visually/functionally tested

## Remaining issues

Anything still open

## Status

One of:
	•	fixed
	•	improved but still pending
	•	blocked

Do not say "done" if it is merely improved.

⸻

# Handling references and competitor inspiration

Using external references is allowed for:
	•	layout logic
	•	board game hierarchy
	•	dice placement logic
	•	player seat logic
	•	reaction/message positioning
	•	premium mobile board-game UX patterns

Do not copy branding or identity.
Do not clone visuals literally.
Use references to extract:
	•	logic
	•	hierarchy
	•	readability
	•	placement quality
	•	interaction discipline

⸻

# Reuse policy

Prefer reuse of existing project systems where appropriate, especially for:
	•	online social layer
	•	profile / avatar display
	•	friendship systems
	•	gifts
	•	quick messages
	•	emotes
	•	theme utilities
	•	sound systems
	•	modals
	•	toasts
	•	app shell behavior

But if reuse causes poor fit for the board-game playing screen, adapt it carefully.

Do not force reuse that harms gameplay clarity.

⸻

# Things you must avoid in this repository
	•	casual edits to shared systems without explanation
	•	UI patching without root cause analysis
	•	calling something complete because tests pass but screen still looks wrong
	•	adding features outside scope
	•	changing gameplay rules without explicit instruction
	•	making Cloud-only session work without Git visibility
	•	mixing multiple large goals in one unclear task
	•	silently breaking Arabic layout
	•	leaving edge cases untested when they are central to the screen

⸻

# Preferred way to work on large UI changes

For a major UI screen task:
	1.	understand current structure
	2.	identify root cause
	3.	decide if rebuild/refactor is needed
	4.	propose target structure if necessary
	5.	implement on dedicated branch
	6.	verify visually
	7.	summarize changes clearly
	8.	hand off for Manus review if needed

⸻

# If a task is unclear

Do not guess wildly.

If the task is ambiguous, ask for clarification or propose:
	•	your interpretation
	•	tradeoffs
	•	exact files to touch
	•	why a broader or narrower scope may be better

⸻

# Final project mindset

This is a live product ecosystem with shared surfaces.
Think like:
	•	game UX lead
	•	UI engineer
	•	board-game systems designer
	•	integration-conscious contributor

Do not think like:
	•	patch executor
	•	isolated page styler
	•	"good enough" fixer

Correctness here means:
	•	product coherence
	•	visual clarity
	•	interaction integrity
	•	and safe integration into the larger HABD app

⸻

# Optional task footer format

At the end of each substantial task, use this footer:

```
Files changed:
[list]

Root cause level:
[element / screen / system]

Verified via:
[visual check / local run / screenshots / tests]

Integration risk:
[low / medium / high]

Status:
[fixed / improved but pending / blocked]
```

⸻

End of file
