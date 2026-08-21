# City Sway — Agent Guide

## Project

City Sway is a cross-platform city-building game built with Phaser, TypeScript and Vite.

The project is intended to remain simple enough for a beginner developer to understand while still using clean, scalable architecture.

Before making changes, inspect the existing repository and read the documentation relevant to the task.

## Source of truth

Read these documents when relevant:

- `docs/GAME_DESIGN.md` — game rules, modes and product direction.
- `docs/ARCHITECTURE.md` — architecture and module boundaries.
- `docs/DEVELOPMENT_RULES.md` — coding and Codex workflow rules.
- `docs/CONTENT_RULES.md` — buildings, quests, cosmetics and balance data.
- `docs/SAVE_SCHEMA.md` — persistent game-state and migration rules.
- `docs/PLATFORM_INTEGRATIONS.md` — platform SDK boundaries.
- `docs/ART_PIPELINE.md` — Blender and runtime asset pipeline.
- `docs/ROADMAP.md` — current development order.

Do not duplicate documentation between files unless necessary.

## Hard architectural rules

- Use Phaser + TypeScript + Vite.
- Do not introduce React, Vue or another UI framework without explicit approval.
- Prefer feature-based architecture.
- Keep pure gameplay/domain logic independent from Phaser whenever practical.
- Persistent state must contain serializable data only. Never store Phaser objects in saves.
- Buildings, quests, cosmetics and balance should be data-driven.
- Never scatter platform SDK calls throughout gameplay code.
- Platform-specific functionality must be isolated behind platform adapters/interfaces.
- Construction Tower mode and Endless Tower mode must reuse the same tower gameplay engine.
- Isometric grid coordinate conversion must have one centralized implementation.
- Mobile portrait and desktop landscape must share gameplay systems rather than duplicate them.
- Buildings must support a footprint concept even while initial buildings are only 1x1.
- Building orientation and visual asset selection must remain separate from core building logic.
- Avoid giant manager classes and files with unrelated responsibilities.
- Avoid speculative abstractions and empty placeholder files.
- Create files and folders incrementally when they become necessary.

## Working style

For every non-trivial task:

1. Inspect relevant existing files.
2. Read relevant documentation.
3. Determine the smallest change that satisfies the task.
4. Briefly establish an implementation approach before editing.
5. Implement only the requested scope.
6. Add or update tests for pure logic where appropriate.
7. Run relevant project checks available in `package.json`.
8. Run a production build after meaningful changes.
9. Review the resulting diff for unnecessary or unrelated changes.
10. Summarize changed files and important decisions.

Do not silently redesign unrelated systems while implementing a small feature.

## Documentation maintenance

Documentation describes architectural decisions, not every implementation detail.

If an implementation intentionally changes an architectural rule, update the relevant documentation in the same change.

Do not change documented architectural decisions merely to make the current implementation easier.

## Dependencies

Do not add a dependency when the requirement can reasonably be implemented with the existing stack.

Before adding a dependency:

- verify that it is necessary;
- inspect whether the project already has equivalent functionality;
- prefer mature and actively maintained packages;
- explain why the dependency is required.

## Current priority

Follow `docs/ROADMAP.md`.

Do not implement future systems only because they are documented.