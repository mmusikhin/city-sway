# City Sway — Development Rules

## Purpose

These rules define how City Sway should be developed, especially when working with Codex.

The goal is predictable, understandable and maintainable development.

Correctness and clarity are more important than generating a large amount of code in one task.

---

# Task Size

Prefer small, verifiable development tasks.

Good example:

> Display a logical isometric grid in CityScene and add tests for coordinate conversion.

Bad example:

> Implement the complete city-building mode.

A normal task should add one coherent capability that can be:

- inspected;
- tested;
- run;
- reviewed;
- committed independently.

Do not combine unrelated refactoring with a feature unless necessary.

---

# Before Coding

For every non-trivial task:

1. read `AGENTS.md`;
2. read the documentation relevant to the task;
3. inspect the existing repository;
4. inspect relevant existing implementation;
5. inspect `package.json` before assuming scripts or dependencies;
6. identify existing patterns that should be reused;
7. determine the smallest reasonable implementation.

Do not create a parallel system before checking whether an existing system already solves the requirement.

---

# Planning

Before a significant implementation or architectural change, establish a concise plan.

The plan should identify:

- what behavior is being added or changed;
- which existing modules are affected;
- whether new responsibilities are required;
- where those responsibilities belong;
- what must remain outside the scope;
- how the result will be verified.

Do not turn planning into a speculative redesign of unrelated systems.

---

# TypeScript

Use TypeScript deliberately.

Prefer explicit domain types for important game concepts.

Avoid `any`.

If an external SDK exposes poorly typed data, contain unsafe typing as close to that SDK boundary as possible.

Prefer `unknown` for untrusted external data until it is validated.

Do not use type assertions only to silence compiler errors when the underlying model is incorrect.

Do not disable TypeScript checks globally to make a task pass.

---

# Pure Logic

Keep deterministic gameplay calculations independent from Phaser where practical.

Good candidates include:

- grid coordinate conversion;
- building placement validation;
- footprint calculations;
- population calculations;
- civic capacity calculations;
- economy calculations;
- quest evaluation;
- tower placement accuracy;
- combo calculations;
- building-quality calculations;
- save migrations.

Pure domain logic should not require a Phaser Scene merely to execute.

This improves:

- testing;
- readability;
- reuse;
- debugging.

---

# Phaser Responsibilities

Use Phaser for responsibilities where Phaser provides real value.

Examples:

- rendering;
- scenes;
- cameras;
- game objects;
- input integration;
- animation;
- audio playback;
- timing where appropriate.

Do not place unrelated economy, save or quest logic inside Phaser callbacks simply because the callbacks are available there.

---

# State Mutation

Persistent game state should have clear ownership.

Avoid arbitrary direct mutation from UI or rendering code.

Prefer explicit game operations such as:

```text
place building
move building
remove building
award currency
complete quest
equip cosmetic
```

UI should request actions.

The relevant gameplay system should validate and apply them.

Avoid multiple unrelated systems directly editing the same persistent state without coordination.

---

# Data vs Code

If multiple buildings differ only in configuration, represent those differences as data.

Do not create unique classes for normal content merely because the content has a different name or sprite.

Prefer:

```text
one building system
+
many building definitions
```

over:

```text
SmallHouse class
LargeHouse class
School class
Shop class
Office class
```

unless those entities genuinely require different behavior.

The same principle applies to:

- quests;
- cosmetics;
- balance.

---

# Magic Values

Avoid unexplained repeated constants in gameplay code.

Values with gameplay meaning should have clear ownership.

Examples:

```text
tile dimensions → grid configuration
building price → building definition
population capacity → building definition/balance
combo thresholds → tower balance
reward amount → reward/economy configuration
```

Local implementation constants are acceptable when they are not gameplay configuration and their meaning is clear.

Do not centralize every number in the project merely for the sake of centralization.

---

# Dependencies

Avoid adding dependencies by default.

Before adding a dependency:

1. check whether the project already provides equivalent functionality;
2. determine whether the requirement is simple enough to implement safely without one;
3. verify that the package is actively maintained and appropriate;
4. explain why it is needed.

Do not install a large library for a trivial utility.

Do not add multiple packages that solve the same responsibility.

Do not upgrade unrelated dependencies while implementing a feature unless required.

---

# Error Handling

Do not silently ignore meaningful errors.

External boundaries need defensive handling, especially:

- saving;
- loading;
- platform SDK initialization;
- advertisements;
- payments;
- cloud APIs;
- native bridges.

Optional platform functionality should fail gracefully whenever possible.

A failed optional service must not crash unrelated city or tower gameplay.

Do not grant rewards when the operation required to earn them did not succeed.

---

# Payments and Rewards

Never grant a paid entitlement because a purchase button was clicked.

Entitlements must be granted only after confirmed platform purchase success according to the relevant integration.

For rewarded advertising:

- successful rewarded result → reward may be granted;
- cancelled ad → no reward;
- failed ad → no reward;
- unavailable ad → no reward.

Core gameplay must not depend on vendor-specific response objects.

---

# Testing

Prioritize automated testing for important deterministic logic.

High-value test areas include:

- isometric coordinate conversion;
- placement validation;
- footprints;
- population;
- civic capacity;
- economy;
- tower placement accuracy;
- combo;
- building quality;
- quest evaluation;
- save migrations.

Do not spend excessive effort unit-testing trivial Phaser wrappers that contain no real logic.

Visible gameplay still requires manual testing.

---

# Regression Tests

When fixing an important logic bug, add a regression test when practical.

A good regression test should:

1. reproduce the broken behavior;
2. fail before the fix;
3. pass after the fix.

This prevents the same issue from returning later.

---

# Validation After Changes

Use the scripts that actually exist in `package.json`.

As project tooling is established, meaningful changes should normally run relevant checks such as:

```text
typecheck
lint
test
build
```

Do not state that a check passed unless it was actually executed successfully.

If a check cannot be run, clearly report why.

---

# Production Build

After meaningful project changes, verify that the production build still succeeds when practical.

Development mode working is not sufficient if the production bundle fails.

---

# Visual Verification

Automated tests cannot prove that a visual game works correctly.

For visible gameplay changes, inspect the running game.

Responsive changes should normally be checked in at least:

- a portrait/mobile-like viewport;
- a landscape/desktop-like viewport.

Important interactions should be tested with the relevant input method where practical.

---

# Scope Control

Stay within the requested task.

Do not:

- redesign unrelated features;
- rename unrelated files;
- reformat the whole repository;
- upgrade unrelated dependencies;
- implement future roadmap features;
- create unused abstractions;
- create empty placeholder modules.

If a separate problem is discovered, report it instead of silently expanding scope unless it blocks the current task.

---

# Temporary Code

Temporary debug code is acceptable while implementing and verifying a feature.

Clearly separate intentional debug visualization from production functionality.

Remove obsolete temporary code once the feature no longer needs it.

Do not leave mysterious debug flags, test buttons or console spam throughout the project.

---

# Logging

Use logging intentionally.

Avoid excessive console output during normal gameplay.

Logs should help diagnose:

- initialization failures;
- persistence failures;
- platform integration failures;
- unexpected state.

Do not log sensitive payment or authentication information.

---

# Comments

Prefer self-explanatory code.

Use comments when they explain:

- non-obvious reasoning;
- important invariants;
- mathematical assumptions;
- external platform limitations;
- unusual technical workarounds.

Do not write comments that merely restate the next line of code.

---

# Documentation

Documentation describes durable decisions.

Update relevant documentation when:

- a permanent architectural rule changes;
- the game design changes materially;
- save rules change;
- the content model changes;
- platform integration strategy changes;
- the art pipeline changes.

Do not update architectural documentation for every small implementation detail.

---

# Codex Self-Review

Before completing a substantial task, review the resulting diff.

Look for:

- unrelated changes;
- duplicated logic;
- unused code;
- unnecessary abstractions;
- repeated magic values;
- Phaser objects leaking into persistent state;
- direct platform SDK access from gameplay;
- duplicated mobile/desktop gameplay;
- missing tests for important pure logic;
- outdated documentation;
- temporary code that should be removed.

Fix justified problems that belong to the current scope.

Do not use self-review as an excuse to start a large unrelated refactor.

---

# Git-Friendly Development

Prefer changes that can be reviewed and committed independently.

A clean task should produce a clear diff.

Do not mix several unrelated features into one change.

Before starting a new substantial task, the working tree should ideally be clean.

---

# Definition of Done

A task is complete when:

- the requested behavior exists;
- the implementation follows project architecture;
- relevant pure logic is tested where appropriate;
- relevant checks pass;
- production build succeeds when applicable;
- visible behavior has been sanity-checked when practical;
- obsolete temporary code introduced by the task is removed;
- documentation is updated only when necessary;
- the diff contains no unrelated changes.