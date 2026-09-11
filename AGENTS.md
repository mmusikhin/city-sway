# City Sway - Agent Guide

Casual city builder using Phaser + TypeScript + Vite. Keep code understandable for a beginner.

## Work efficiently

- Complete the requested task with the smallest sufficient change; preserve unrelated user edits.
- Start with `git status --short`. For non-trivial changes, inspect the relevant code and the document below. Read `package.json` when choosing commands or dependencies.
- Use targeted `rg` searches and small file sections. Batch independent reads; do not reread unchanged material or scan the whole repository by default.
- Keep plans, progress updates, and final reports brief. Report the result, relevant checks, and unresolved limitations; omit raw logs and repeated explanations.
- Record each durable decision in its owning document. Link to it elsewhere; do not duplicate rules, file inventories, or development history. Update docs only when behavior, decisions, or phase status change.
- Code shows what exists; docs describe intended behavior. Do not implement future phases just because they are documented.

## Read by task

| Topic | Document |
| --- | --- |
| Product, modes, monetization, non-goals | [GAME_DESIGN](docs/GAME_DESIGN.md) |
| Economy, balance, levels, road access | [ECONOMY](docs/ECONOMY.md) |
| Module ownership, grid, camera, shared gameplay | [ARCHITECTURE](docs/ARCHITECTURE.md) |
| Building data, IDs, Blender, runtime assets, UI art | [CONTENT_ASSETS](docs/CONTENT_ASSETS.md) |
| Saves, migrations, platform SDKs, ads, payments | [PERSISTENCE_PLATFORM](docs/PERSISTENCE_PLATFORM.md) |
| Current state and development order | [ROADMAP](docs/ROADMAP.md) |

## Implementation rules

- Use the existing stack. No additional UI framework without explicit approval; no dependency when the stack suffices.
- Add modules and abstractions for current responsibilities only. Keep deterministic rules outside Phaser; use data for ordinary content and balance.
- Preserve logical coordinates, footprints, and the documented Blender projection. Keep rendering separate from gameplay state.
- Final visual style, fonts, and image assets are user-directed.

## Minimum sufficient verification

The user prioritizes low token usage and performs manual gameplay/visual checks. Default to the smallest essential verification, not comprehensive QA. Review the relevant diff for correctness and unrelated edits, then select only the checks below:

| Change | Default check |
| --- | --- |
| Documentation/comments only | Diff, factual consistency, and affected links; no code tests/build. |
| Simple content, assets, or styling | Diff and relevant references; check types only if affected. |
| TypeScript behavior or interfaces | One `npm run typecheck` after implementation; behavior changes alone do not require a test run. |
| Critical economy transactions, save schema/migrations, or a reproduced logic bug | Only the specific tests needed for the changed invariant or regression, preferably in one targeted invocation. |

When tests are essential, select individual cases with `npm run test -- <test-file> -t "<case filter>"`; run the whole file only when its cases are relevant. Do not run neighboring suites merely because their modules are used. Add only a few tests for critical invariants or actual regressions, not routine UI, content, constants, wrappers, or speculative edge cases. Preserve existing tests without automatically running them.

Run Biome on touched supported files only when formatting/linting needs it; do not make it an automatic extra pass. Do not repeat successful checks after documentation, formatting, or text-only edits. If a check fails, fix it and rerun only that check; do not expand verification into other suites.

Run `npm run check`, the full suite, production builds, browser automation, screenshots, viewport matrices, and custom verification scripts only when explicitly requested by the user. Visual/integration risk alone is not authorization. Do not launch browsers, create test profiles, or start extra servers just for verification by default. Hand off any necessary manual checks to the user in a brief note.

Keep tool output short: report pass/fail and actionable failures, not full logs or repeated snapshots. Once the essential checks pass, stop testing. Never report an unperformed check as passed.
