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

Review the diff for correctness and unrelated edits. Select checks by what changed:

| Change | Default check |
| --- | --- |
| Documentation/comments only | Diff, factual consistency, and affected links; no code tests/build. |
| Simple content, assets, or styling | Diff and relevant references; check types only if affected. |
| TypeScript behavior or interfaces | `npm run typecheck`; run related tests when behavior changes. |
| Pure gameplay rules or save schema/migrations | Focused tests for changed behavior, important edge cases, and compatibility. |

Run selected tests with `npm run test -- <test-file>`; run Biome on touched supported files with `npx --no-install biome check <files>` when needed. Add tests for meaningful behavior, not trivial constants, wrappers, or implementation details. Preserve useful existing coverage.

Do not run `npm run check`, the full suite, production builds, browser automation, or screenshots routinely. Use them when requested or when concrete integration/visual risk or a targeted failure requires them. After relevant checks pass, stop testing unless new changes or evidence justify more. Never report an unperformed check as passed.
