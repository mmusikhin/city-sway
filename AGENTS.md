# City Sway - Agent Guide

City Sway is a cross-platform casual city-building game built with Phaser, TypeScript and Vite. The codebase should stay simple enough for a beginner developer to understand while preserving the project decisions documented in `docs/`.

## Repository Map

- `src/main.ts` starts the Phaser game after the DOM is ready.
- `src/game/main.ts` owns the current Phaser config and scene registration.
- `src/game/responsive.ts` contains shared viewport sizing/orientation helpers for Phaser scenes.
- `src/game/scenes/` currently contains minimal responsive Phaser scenes: `Boot`, `Preloader`, `City`, plus stable scene keys.
- `src/features/city/buildings/` owns representative data-driven building definitions, serializable placed building state, footprint validation, temporary building editing, and Phaser building rendering.
- `src/features/city/camera/` owns City camera pan/zoom math and the current Phaser input adapter.
- `src/features/city/grid/` owns the City logical isometric grid, coordinate conversion, and temporary debug grid rendering.
- `src/features/city/roads/` owns temporary logical road cells, road add/remove editing, road visual resolution, and Phaser road rendering.
- `src/features/city/ui/` owns temporary City HUD icon definitions.
- `public/assets/` contains runtime assets loaded by Phaser.
- `public/style.css` contains page/game-container styling.
- `vite/config.*.mjs` contains Vite dev/prod config; the dev server uses port `8080`.
- `biome.json` configures formatting and linting.
- `docs/` contains durable City Sway product and architecture decisions.
- `package.json` is the source of truth for installed versions and available scripts.

## Current State

Phase 9 real building content pipeline is complete. The project has a fullscreen responsive `City` scene with a navigable temporary debug isometric grid, representative data-driven residential, business, civic, and decor buildings, footprint validation, rendering, a temporary category-based build catalog, temporary icon-based building selection/edit controls, local browser save/load through project-owned persistence modules, and temporary road add/remove editing with neighbor-based road visuals. The current City grid uses road-sized logical cells: roads occupy `1x1` cells and representative buildings occupy `2x2` cells. Building road-access effects, economy, Tower, and platform systems are planned decisions, not implemented systems unless the code shows otherwise.

## What To Read

- Product rules, modes, economy loop, monetization, target platforms: `docs/GAME_DESIGN.md`.
- Detailed City economy, building values, construction quality, business income, and road-access effects: `docs/ECONOMY.md`.
- Code boundaries, feature ownership, grid/tower/responsive architecture: `docs/ARCHITECTURE.md`.
- Building/quest/cosmetic data, stable IDs, Blender/runtime asset rules: `docs/CONTENT_ASSETS.md`.
- Saves, migrations, storage, ads, payments, platform adapters: `docs/PERSISTENCE_PLATFORM.md`.
- Current development order and what not to build yet: `docs/ROADMAP.md`.

For non-trivial changes, inspect the relevant implementation and `package.json` before coding. Use the smallest change that satisfies the task, add focused tests only for important pure logic when practical, and run only the cheapest relevant checks for the files touched. Prefer a quick diff review over broad verification. Do not run browser automation, screenshot checks, full builds, or the full test suite unless the user asks for it, the change is high-risk, or a targeted check fails and needs deeper diagnosis.

## Global Rules

- Use Phaser + TypeScript + Vite. Do not introduce React, Vue, Svelte, or another UI framework without explicit approval.
- Keep architecture incremental. Do not create empty future folders, placeholder systems, or speculative frameworks before a real responsibility exists.
- Do not add dependencies when the existing stack can reasonably handle the requirement.
- Prefer feature-based organization when it makes ownership clearer.
- Keep deterministic gameplay/domain logic independent from Phaser where practical.
- Buildings, quests, cosmetics, and balance should be data-driven.
- UI style, visual design, fonts, and final image assets are user-directed. Do not invent final presentation choices when the user has not provided them.
- Persistent state must be serializable and must never store Phaser objects, DOM nodes, functions, or platform SDK objects.
- City state uses logical grid coordinates, not screen pixels. Isometric grid conversion must have one centralized implementation.
- The current City grid projection follows the Blender reference camera at `X=-10`, `Y=-10`, `Z=14.142`, looking at the origin: azimuth 45 degrees, elevation 45 degrees. Do not replace it with the flatter `2:1` / `128x64` projection.
- Buildings need a footprint concept. Current representative buildings use `2x2` road-sized logical cells, and future buildings may be larger, rectangular, or irregular.
- Building orientation is gameplay data. Asset selection belongs in rendering/content resolution, not placement or economy logic.
- City Construction and Endless Tower must reuse one shared tower gameplay engine.
- Mobile portrait and desktop landscape must share gameplay systems; only layout, camera, and input mapping may adapt.
- Platform SDKs belong behind project-owned adapters/interfaces. Gameplay must not directly import Yandex, VK, RuStore, Huawei, or native bridge APIs.
- Monetization is primarily cosmetic. Rewarded ads are voluntary; forced interstitial ads require a future explicit product decision.
