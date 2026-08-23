# City Sway - Agent Guide

City Sway is a cross-platform casual city-building game built with Phaser, TypeScript and Vite. The codebase should stay simple enough for a beginner developer to understand while preserving the project decisions documented in `docs/`.

## Repository Map

- `src/main.ts` starts the Phaser game after the DOM is ready.
- `src/game/main.ts` owns the current Phaser config and scene registration.
- `src/game/scenes/` currently contains template Phaser scenes: `Boot`, `Preloader`, `MainMenu`, `Game`, `GameOver`.
- `public/assets/` contains runtime assets loaded by Phaser.
- `public/style.css` contains page/game-container styling.
- `vite/config.*.mjs` contains Vite dev/prod config; the dev server uses port `8080`.
- `docs/` contains durable City Sway product and architecture decisions.
- `package.json` is the source of truth for installed versions and available scripts. At the moment it exposes `dev`, `build`, `dev-nolog`, and `build-nolog`.

## Current State

The repository is still close to the Phaser Vite template. City, Tower, content, persistence, and platform systems are planned decisions, not implemented systems unless the code shows otherwise.

## What To Read

- Product rules, modes, economy loop, monetization, target platforms: `docs/GAME_DESIGN.md`.
- Code boundaries, feature ownership, grid/tower/responsive architecture: `docs/ARCHITECTURE.md`.
- Building/quest/cosmetic data, stable IDs, Blender/runtime asset rules: `docs/CONTENT_ASSETS.md`.
- Saves, migrations, storage, ads, payments, platform adapters: `docs/PERSISTENCE_PLATFORM.md`.
- Current development order and what not to build yet: `docs/ROADMAP.md`.

For non-trivial changes, inspect the relevant implementation and `package.json` before coding. Use the smallest change that satisfies the task, add focused tests for important pure logic when practical, run the checks that actually exist, and review the diff for unrelated edits.

## Global Rules

- Use Phaser + TypeScript + Vite. Do not introduce React, Vue, Svelte, or another UI framework without explicit approval.
- Keep architecture incremental. Do not create empty future folders, placeholder systems, or speculative frameworks before a real responsibility exists.
- Do not add dependencies when the existing stack can reasonably handle the requirement.
- Prefer feature-based organization when it makes ownership clearer.
- Keep deterministic gameplay/domain logic independent from Phaser where practical.
- Buildings, quests, cosmetics, and balance should be data-driven.
- Persistent state must be serializable and must never store Phaser objects, DOM nodes, functions, or platform SDK objects.
- City state uses logical grid coordinates, not screen pixels. Isometric grid conversion must have one centralized implementation.
- Buildings need a footprint concept even while early gameplay displays them as one placement cell. Actual footprints may already be larger, such as `3x3`, and future buildings may be rectangular or irregular.
- Building orientation is gameplay data. Asset selection belongs in rendering/content resolution, not placement or economy logic.
- City Construction and Endless Tower must reuse one shared tower gameplay engine.
- Mobile portrait and desktop landscape must share gameplay systems; only layout, camera, and input mapping may adapt.
- Platform SDKs belong behind project-owned adapters/interfaces. Gameplay must not directly import Yandex, VK, RuStore, Huawei, or native bridge APIs.
- Monetization is primarily cosmetic. Rewarded ads are voluntary; forced interstitial ads require a future explicit product decision.
