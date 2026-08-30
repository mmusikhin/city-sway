# City Sway - Architecture

This document is the source of truth for code boundaries and architectural constraints. Keep the project understandable first; add structure only when it protects real responsibilities.

## Stack

City Sway uses Phaser, TypeScript, and Vite. Installed versions and available scripts are defined in `package.json`.

Do not add React, Vue, Svelte, a large state-management framework, a dependency-injection container, or a generic gameplay framework without a concrete approved requirement.

## Actual Repository State

The current `src/` tree is still minimal:

```text
src/
  main.ts
  game/
    main.ts
    responsive.ts
    scenes/
      Boot.ts
      City.ts
      Preloader.ts
      sceneKeys.ts
  features/
    city/
      camera/
        cityCamera.ts
        phaserCityCameraInput.ts
      buildings/
        buildingContent.ts
        buildingEditing.ts
        buildingPlacement.ts
        buildingRenderer.ts
        buildingTypes.ts
      grid/
        debugGridRenderer.ts
        isometricGrid.ts
      roads/
        roadContent.ts
        roadEditing.ts
        roadRenderer.ts
        roadTypes.ts
        roadVisuals.ts
      state/
        cityState.ts
      ui/
        cityEditUiContent.ts
  persistence/
    browserSaveStorage.ts
    gameSave.ts
    saveStorage.ts
```

The current implemented City feature is a logical isometric grid with temporary debug rendering, camera/input foundation, representative data-driven building content for the four current categories, temporary category-based build catalog and building edit controls, temporary road add/remove editing with neighbor-aware visuals, and local browser save/load through project-owned persistence modules. Tower, economy, and platform modules are planned architecture, not current implementation.

## Growth Direction

When responsibilities appear, prefer feature-based organization. A possible future shape is:

```text
src/
  game/
  core/
  features/
    city/
    tower/
    quests/
    shop/
    rewards/
  content/
  platform/
  types/
```

This is a direction, not a scaffold checklist. Do not create empty folders or placeholder files for systems that do not exist yet.

## Responsibility Boundaries

Keep these concerns separate:

- content/data: building definitions, quest definitions, cosmetics, balance values;
- gameplay/domain logic: placement, simulation, scoring, quest evaluation;
- persistent state: serializable player progress;
- Phaser presentation: scenes, rendering, cameras, input integration, animation, audio;
- platform integration: SDKs, ads, payments, storage, identity, leaderboards, analytics.

Typical dependency direction:

```text
content/data
  -> gameplay/domain logic
  -> persistent state operations
  -> Phaser presentation / platform boundaries
```

Pure gameplay logic should avoid importing Phaser where Phaser is not required. Platform SDKs must remain behind City Sway-owned adapters; see `docs/PERSISTENCE_PLATFORM.md`.

## `game/`

`src/game/` owns application-level Phaser setup: game config, scene registration, bootstrap/preload flow, and truly global scene identifiers/events.

It must not become the home for city economy, building rules, quests, tower scoring, save migrations, or platform SDK calls.

## Features

Each major capability should own its feature-specific code when it becomes substantial: City, Tower, Quests, Shop, Rewards, and similar areas. Do not force identical folder structures across features; split modules when responsibilities become meaningful.

Shared code belongs in `core/` only after more than one real feature needs it. Do not move code to `core/` because it might theoretically be useful later.

## City Architecture

The City feature should keep these concepts logically distinct, even if early implementations combine small pieces in one file:

- city state;
- logical grid;
- isometric coordinate conversion;
- building definitions and placed building instances;
- building placement;
- roads;
- simulation/economy;
- rendering;
- camera;
- input;
- City UI.

City state is gameplay data. Phaser sprites, images, containers, cameras, listeners, and textures are runtime views and must be reconstructable from serializable state.

## Isometric Grid

The city grid uses logical coordinates independent from screen pixels. There must be one authoritative implementation for:

```text
grid coordinate -> screen coordinate
screen coordinate -> grid coordinate
```

Do not duplicate isometric formulas inside placement, roads, selection, rendering, input, or camera code. Tile dimensions and grid values belong in configuration, not repeated magic numbers.

The current source of truth is `src/features/city/grid/isometricGrid.ts`. It follows the Blender reference camera at `X=-10`, `Y=-10`, `Z=14.142`, looking at the origin: azimuth 45 degrees and elevation 45 degrees. The current logical cell is road-sized: `tileWidth = 64` and `tileHeight = 45.5`. Two cells in each direction match the older building-scale tile area of `128x91` pixels. This is intentionally steeper than the flatter `128x64` 2:1 projection.

`gridToScreen` returns the top point of a tile diamond; use `getTileCenter` or `getTileCorners` when a caller needs a center point or drawing polygon.

Persist logical grid coordinates, not screen coordinates.

## Buildings And Roads

Building content rules live in `docs/CONTENT_ASSETS.md`. Architecture must preserve these boundaries:

- a building definition is static content;
- a placed building instance is player state;
- every placeable building has a footprint concept, and current gameplay already uses road-sized cells so buildings may span multiple placement cells;
- placement logic must not assume that actual footprints are `1x1` or square;
- logical orientation is separate from asset filenames;
- normal buildings should be data, not one TypeScript class per building.

The current implementation keeps these boundaries in `src/features/city/buildings/`. Placement validation and edit operations are pure gameplay logic and use logical grid cells only. Selection and edit-mode UI are temporary scene/input state. Edit icons are fixed screen HUD controls, not world objects. Editing uses a temporary placed-building draft: confirm commits serializable data, cancel discards it. Phaser rendering reconstructs sprites from placed state and definitions. Building sprites anchor to the bottom center of their logical footprint, while per-asset `scale` and sprite origin stay in content metadata.

Roads belong to the City feature but remain separate from building definitions and economy formulas. Current roads are one logical grid cell each, edited through a temporary draft, rendered below buildings, and resolved from direct north/east/south/west road neighbors. Current representative buildings occupy `2x2` logical cells, so a road is half a building footprint width. Roads and buildings should not occupy the same logical cell. Do not implement complex traffic simulation unless the game design explicitly needs it.

Future road-access logic should be a small deterministic City domain helper: given placed buildings, building definitions, and placed roads, it determines whether each building has edge-adjacent road access. City simulation should consume that derived accessibility state so disconnected normal buildings contribute no income, population, capacity, or other city-stat benefit. UI can render a derived need-road warning icon near inaccessible buildings, but persistent state should remain only buildings and roads.

## Persistence

`src/persistence/` owns the current save schema, save parsing, migration entry point, serialization, and storage abstraction. The browser development adapter stores the same logical save data in `localStorage`; future platform/cloud storage should transport that schema through adapters instead of changing gameplay code.

City state lives in `src/features/city/state/cityState.ts` and contains serializable placed buildings, placed road cells, and the next building instance index. The `City` scene reconstructs Phaser views from loaded state and autosaves only after confirmed building or road edits.

## City Simulation

City simulation should be deterministic and testable where practical. The core loop is:

```text
residential -> potential population
civic -> supported population capacity
actual population -> business utilization
business -> income
```

Road access gates the loop: disconnected normal buildings are inactive for simulation output until they are adjacent to a road. Do not write economy formulas or road-access calculations directly into Phaser scene callbacks or UI components.

## Tower Architecture

City Construction and Endless Tower are two modes built on one shared tower gameplay foundation. Shared mechanics include crane movement, floor dropping, landing, stack management, placement accuracy, failure detection, combo/scoring foundations, and tower camera behavior.

Construction mode configures finite requirements, completion, construction quality, and return-to-city flow. Endless mode configures endless progression, score, combo, records, rewards, game over, and optional revive rules. Do not create a second tower engine.

## Responsive And Input

Mobile portrait and desktop landscape share gameplay state and rules. Layout, HUD density, camera settings, and physical input can differ.

Desktop mouse/wheel/keyboard and mobile tap/drag/pinch should map into the same gameplay operations. Input-specific code must not duplicate placement, camera, economy, or tower rules.

`src/game/responsive.ts` is the current shared place for viewport size, center, orientation, and safe margin calculations. Do not create separate mobile and desktop gameplay scenes.

`src/features/city/camera/cityCamera.ts` owns shared camera pan/zoom math. `phaserCityCameraInput.ts` maps Phaser pointer, wheel, and pinch input into that shared behavior. Zoom anchors to the center of the visible viewport. Pointer-to-grid picking must use the camera world point before calling the centralized isometric conversion.

## UI And Events

UI displays state and requests actions. Validation and state mutation belong to the relevant gameplay/domain system.

Events are useful when multiple independent systems need to react to the same semantic occurrence, such as `building placed`, `currency changed`, or `tower run completed`. Do not use a global event bus as a replacement for clear direct calls.

## Evolution Rules

- Prefer descriptive domain names over vague `Utils`, `Helpers`, or catch-all `Manager` classes.
- Split files when they contain unrelated concepts, not to satisfy arbitrary line counts.
- Avoid both giant files with unrelated systems and tiny wrapper files with no responsibility.
- Do not build a universal ECS, command bus, service locator, internal plugin system, generic backend layer, or large abstraction before the project has evidence that it needs one.
- If a permanent architecture rule changes, update this document in the same change.
