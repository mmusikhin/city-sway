# City Sway - Roadmap

This roadmap defines development order, not release dates. Break each phase into small, verifiable tasks before implementation. Do not implement later phases merely because they are documented.

## Current State

Current completed roadmap phase: Phase 9 - Real Building Content Pipeline.

Next roadmap phase: Phase 10 - City Simulation.

Phase 0 is complete: Phaser + TypeScript + Vite setup, concise docs, project metadata, dev/build scripts, typecheck, Biome formatting/linting, Vitest unit test setup, and production build verification are in place.

Phase 1 is complete: the app enters a minimal `City` scene after preload and no longer uses template menu/game-over scene cycling.

Phase 2 is complete: Phaser uses a fullscreen resize scale mode, page CSS gives the game the full viewport, and the temporary `City` scene relayouts from shared viewport metrics.

Phase 3 is complete: the City feature has logical grid configuration, centralized isometric grid/screen conversion, bounds helpers, tests for coordinate math, and temporary debug grid rendering in the `City` scene.

Phase 4 is complete: the City scene supports desktop drag pan, mouse-wheel zoom, mobile drag, pinch zoom, camera bounds, and pointer-to-grid picking through camera world coordinates.

Phase 5 is complete: the City feature has the first data-driven temporary building, serializable placed building state, footprint validation, selected-footprint debug rendering, asset preload, and Phaser building rendering. The placement model supports multi-cell and irregular footprints.

Phase 6 is complete: placed buildings can be selected, centered by camera pan, moved to valid cells, rotated through logical orientation values, and deleted through temporary icon-based controls. Edit mode uses a temporary serializable draft: confirm applies changes, cancel discards them. Final UI style is still user-directed and not implemented yet.

Phase 7 is complete: the test city loads from and saves to a versioned, serializable save schema through project-owned persistence modules. The current browser implementation uses local storage for development and autosaves after confirmed building or road edits.

Phase 8 is complete: it added temporary logical roads and the ability to edit them. Roads can be added and removed through temporary icon controls, rendered from neighbor-aware road tiles, kept from overlapping building footprint cells, and saved in serializable city state. The current grid uses road-sized cells, so roads occupy `1x1` cells while representative buildings occupy `2x2` cells. Building road-access effects are a later simulation/UI task and are not implemented yet.

Phase 9 is complete: it replaced the one temporary test-house pipeline with representative residential, business, civic, and decor building definitions, runtime assets, category build icons, a temporary category-based build catalog, and a preview-card flow that creates the selected building in the existing edit mode.

Economy, Tower, and platform systems are not implemented yet.

`package.json` currently provides `dev`, `build`, `typecheck`, `lint`, `lint:fix`, `format`, `check`, `test`, and `test:watch`.

## Phase 0 - Project Foundation

Status: complete.

Goal: finish a reliable development base.

Includes Phaser/TypeScript/Vite setup, `AGENTS.md`, durable docs, successful dev run, successful production build, formatting setup, linting setup, type checking, and unit test setup when project tooling is added.

Do not create the complete future folder/file architecture as placeholders.

## Phase 1 - Minimal City Foundation

Status: complete.

Goal: create the smallest valid City mode.

Create a minimal City scene, make it the initial gameplay destination when appropriate, establish clean scene/bootstrap organization, and show only enough temporary visual content to verify the scene works.

Do not add buildings, roads, economy, population, quests, saves, or platform SDKs yet.

No final UI/assets are required from the user for this phase unless the placeholder should use a specific image or font.

## Phase 2 - Responsive Foundation

Status: complete.

Goal: make the canvas and basic layout behave correctly for mobile portrait and desktop landscape.

Handle resize behavior and safe responsive sizing without creating separate mobile and desktop gameplay scenes.

## Phase 3 - Isometric Grid

Status: complete.

Goal: create the logical foundation of the city.

Define grid configuration, logical grid coordinates, centralized grid-to-screen conversion, screen-to-grid conversion where needed, a temporary debug grid, and tests for coordinate math.

Logical coordinates must stay independent from pixels. Conversion formulas must not be duplicated.

## Phase 4 - City Camera And Input

Status: complete.

Goal: let the player navigate the future city.

Support desktop pan/zoom and mobile drag/pinch by mapping physical inputs into shared camera/gameplay behavior.

## Phase 5 - First Building Pipeline

Status: complete.

Goal: prove placement and rendering with one temporary/test building.

Define minimal building definitions, one test building, serializable placed building state, a footprint concept, placement validation, rendering, and logical-to-visual connection. The model must not assume actual footprints are `1x1` or square.

Do not add a full building catalog yet.

## Phase 6 - Building Interaction

Status: complete.

Goal: let the player edit placed buildings.

Add selection, move, rotate, and delete. Temporary drag/preview state must not corrupt persistent city state. Rotation uses logical orientation, and asset resolution stays outside placement logic. Selection shows an edit-entry icon; actual movement starts only after entering edit mode.

## Phase 7 - Persistence Foundation

Status: complete.

Goal: make the test city survive reloads safely.

Add authoritative serializable game state, explicit save schema version, local development storage through a project-owned abstraction, save/load, migration foundation, autosave strategy, and persistence tests.

The logical save schema must stay platform-independent.

## Phase 8 - Road Foundation

Status: complete.

Goal: introduce roads and their relationship to city construction.

Added logical road representation, temporary road add/remove editing, road rendering, road/building cell occupancy, road visuals selected from neighboring road cells, and persistence. Building road-access effects are intentionally not part of this phase.

Do not add complex traffic simulation.

## Phase 9 - Real Building Content Pipeline

Status: complete.

Goal: replace temporary building data with representative real content.

Added one representative residential, business, civic, and decor example. The temporary build button now opens category icons, highlights the selected category, shows the selected building sprite on a white preview card, and creates that building through the existing move/rotate/delete/confirm edit flow.

Before producing many buildings, keep verifying Blender/runtime camera, scale, anchor, orientation, and resolution in the real Phaser grid.

## Phase 10 - City Simulation

Goal: implement the core growth loop.

Add residential potential population, civic population capacity, actual population, business utilization, income, currency updates, city statistics, and feedback when an important category is insufficient. Use `docs/ECONOMY.md` as the current economy design source.

City simulation must gate normal building effects by road access: a building with no edge-adjacent road should contribute no income, population, capacity, or other city-stat benefit until it is connected.

Keep simulation deterministic and testable outside Phaser where practical.

## Phase 11 - City UI

Goal: expose working city systems clearly.

Show currency, population, capacity, income, build controls, selected building information, statistics, and warnings/needs as those systems exist.

When road access requirements are implemented, show a clear world-space need-road icon near disconnected buildings so the player understands that they should build a road next to the building or move the building closer to an existing road.

UI displays state and requests actions; it does not own economy or placement rules.

Before this phase, the user should provide the intended UI style, fonts, and any required UI images/icons.

## Phase 12 - Shared Tower Gameplay

Goal: create one reusable tower-stacking foundation.

Add a minimal Tower scene, moving crane, floor drop, landing, stack progression, placement accuracy, failure conditions, tower camera progression, and shared combo/scoring foundations where appropriate.

Do not build separate tower engines for City Construction and Endless Tower.

## Phase 13 - City Construction Tower

Goal: use the shared tower engine to construct a City building.

Add finite floor requirements, completion, construction quality, failure handling, return-to-city flow, and applying the result to the placed building.

## Phase 14 - Endless Tower

Goal: create standalone tower record gameplay.

Add endless progression, score, combo, game over, currency rewards, personal record persistence, and optional revive-flow foundation.

Continue using the shared tower mechanics.

## Phase 15 - Quests

Goal: add data-driven objectives and additional progression.

Add quest definitions, reusable objective types, evaluation, progress, rewards, persistence, and quest UI. Ordinary quests should require data, not one class per quest.

## Phase 16 - Cosmetics And Shop Foundation

Goal: prepare visual customization and platform-independent purchasing.

Add cosmetic definitions, ownership, equipping, rendering selected visuals, persistence, cosmetic UI, City Sway-owned product IDs, entitlement handling, shop UI, and platform-independent purchase requests.

Cosmetics should remain separate from core gameplay effectiveness.

## Phase 17 - Browser Platform

Goal: provide the default platform implementation for local/browser development.

Add local storage and unsupported-capability handling as needed. The normal game must remain easy to run without a store SDK.

## Phase 18 - Yandex Games

Goal: integrate the working game with Yandex Games through the platform boundary.

Possible capabilities include initialization, rewarded ads, player data/storage, leaderboards, payments when the shop is ready, and platform lifecycle behavior.

## Phase 19 - VK

Goal: integrate the selected VK distribution target.

Implement only capabilities required by the actual target and keep VK-specific APIs inside the VK adapter.

## Phase 20 - Android Packaging

Goal: package the mature web game for Android distribution.

Introduce the selected web-to-native bridge, Android project/configuration, orientation requirements, native lifecycle testing, and performance testing only when this becomes a real roadmap task.

## Phase 21 - RuStore

Goal: connect required RuStore services through the Android/platform boundary, such as payments or required store SDK functionality.

Keep native/vendor implementation isolated from Phaser gameplay.

## Phase 22 - Huawei AppGallery

Goal: connect required Huawei/AppGallery services through the Android/platform boundary, such as payments or required AppGallery APIs.

Keep Huawei-specific code isolated.

## Phase 23 - Expansion, Polish, Optimization, Release

After core systems and pipelines are proven, expand residential/business/civic/decor content, quests, cosmetics, and city themes.

Then improve onboarding, feedback, transitions, audio, visual effects, animation, responsive UI, accessibility where appropriate, and performance based on real measurements.

Release preparation includes save compatibility checks, regression testing, production builds, platform requirements, rewarded-ad/payment testing, orientation testing, mobile performance, desktop behavior, loading behavior, and deliberate analytics only if introduced.

## Working Rule

Before starting any phase, inspect the current repository, break the phase into small tasks, implement one task at a time, and keep verification proportional to the change. By default, run only the most relevant low-cost checks, such as TypeScript or focused unit tests for touched pure logic. Leave visual/browser verification to the user unless they request it or the change is too risky to hand off without it. Review the diff for unrelated edits and keep a working checkpoint.
