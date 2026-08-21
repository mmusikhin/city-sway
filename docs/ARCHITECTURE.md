# City Sway — Architecture

## Purpose

This document defines the architectural direction of City Sway.

The architecture should keep the project:

- understandable for a beginner developer;
- easy to work on with Codex;
- easy to extend with new buildings, quests, cosmetics and game modes;
- portable between platforms;
- testable;
- maintainable without unnecessary complexity.

Use the simplest architecture that satisfies these goals.

---

## Technology

Core stack:

- Phaser;
- TypeScript;
- Vite.

The versions installed in `package.json` are the source of truth.

Do not introduce React, Vue, Svelte or another frontend framework unless explicitly approved.

Do not add a large architecture framework, state-management framework or dependency-injection framework unless there is a concrete requirement that justifies it.

---

## General Architectural Direction

Use feature-based organization.

The long-term project may evolve toward a structure similar to:

```text
src/
├── game/
├── core/
├── features/
│   ├── city/
│   ├── tower/
│   ├── quests/
│   ├── shop/
│   └── rewards/
├── content/
├── platform/
└── types/
```

This is a target direction, not a requirement to create every folder immediately.

Do not create empty folders or placeholder files for future systems.

Create files and folders incrementally when a real responsibility appears.

---

## Separation of Responsibilities

The project should separate:

1. game content;
2. gameplay/domain logic;
3. persistent state;
4. Phaser rendering and input;
5. platform integrations.

These areas should not be mixed unnecessarily.

For example:

- a building price belongs to content/balance data;
- building placement rules belong to city gameplay logic;
- the location of a placed building belongs to persistent state;
- its Phaser sprite belongs to the rendering layer;
- rewarded advertising belongs to the platform layer.

---

## Dependency Direction

Prefer dependencies that flow from stable game concepts toward presentation and external integrations.

Conceptually:

```text
content/data
    ↓
gameplay/domain logic
    ↓
persistent state
    ↓
Phaser view / presentation
```

Platform SDKs should remain behind project-owned interfaces.

Core gameplay must not directly depend on Yandex, VK, RuStore or Huawei SDKs.

Pure gameplay logic should avoid importing Phaser when Phaser functionality is not required.

---

## `game/`

The `game/` area contains application-level Phaser setup.

Typical responsibilities may include:

- Phaser game configuration;
- game bootstrap;
- scene registration;
- boot/preload flow;
- global scene identifiers;
- truly global game events.

It must not become a dumping ground for:

- city economy;
- building rules;
- quests;
- tower scoring;
- platform-specific code.

---

## `core/`

The `core/` area contains functionality genuinely shared by multiple features.

Possible examples include:

- persistent game state;
- saving infrastructure;
- responsive layout utilities;
- generic asset identifiers;
- audio services;
- generic logging;
- shared input utilities.

Do not move a module into `core/` just because it may theoretically be useful later.

A concept should normally become shared only when multiple real features need it.

---

## `features/`

Each major gameplay capability should own its feature-specific code.

Examples:

```text
features/city/
features/tower/
features/quests/
```

A feature may eventually contain:

- scenes;
- controllers or orchestration;
- models;
- systems;
- feature-specific UI;
- rendering/view code;
- feature-specific utilities.

Do not force every feature to use an identical folder structure.

Create subfolders only when the amount of code makes them useful.

---

# City Architecture

The City feature should keep the following concepts logically separate:

- city state;
- logical grid;
- isometric coordinate conversion;
- building definitions;
- placed building instances;
- building placement;
- roads;
- simulation/economy;
- rendering;
- camera;
- input;
- city UI.

They do not all need separate files from the beginning.

Split them into separate modules when their responsibilities become substantial.

---

## City State vs Phaser Rendering

Persistent city state represents facts about the player's city.

Examples:

- a building exists;
- its building definition ID;
- its grid position;
- its orientation;
- its construction quality.

Persistent state must never contain runtime Phaser objects such as:

- `Phaser.Scene`;
- `Phaser.GameObjects.Sprite`;
- `Phaser.GameObjects.Image`;
- `Phaser.GameObjects.Container`;
- textures;
- cameras;
- event listeners.

Phaser objects are runtime views of game state.

They must be reconstructed from serializable state after loading a save.

---

# Isometric Grid

The city uses a logical grid that is independent from screen pixels.

There must be one authoritative implementation for coordinate conversion:

```text
grid coordinate → screen coordinate
screen coordinate → grid coordinate
```

Do not duplicate isometric formulas inside:

- building placement;
- road placement;
- selection;
- rendering;
- input;
- camera code.

Tile dimensions and related grid values must come from configuration rather than repeated magic numbers.

The initial version may use large cells where every normal building occupies `1x1`.

The architecture must still preserve the concept of a building footprint so larger or differently shaped buildings can be supported later if required.

---

# Buildings

A building definition and a placed building are different concepts.

## Building Definition

A building definition describes a type of building.

It may eventually contain:

- stable content ID;
- category;
- cost;
- gameplay statistics;
- footprint;
- construction requirements;
- asset information;
- unlock information.

Example concept:

```text
civic_school_basic
```

## Placed Building

A placed building describes one specific instance in the player's city.

It may contain:

- unique instance ID;
- building definition ID;
- logical grid coordinate;
- orientation;
- construction quality;
- instance-specific state.

Do not copy all static definition data into every placed building.

---

## Data-Driven Buildings

Most buildings should be data rather than separate TypeScript classes.

Do not create classes such as:

```text
SmallHouse
LargeHouse
School
SmallShop
BlueShop
RedShop
```

when they only differ in:

- price;
- graphics;
- capacity;
- income;
- other numeric/configuration values.

Unique code should exist only when a building genuinely requires unique behavior.

---

# Building Footprints

Every placeable building should conceptually have a footprint.

For the initial version:

```text
1 x 1
```

may be used for all buildings.

Placement systems must not permanently assume that every building occupies exactly one cell.

At the same time, do not implement complex multi-cell placement before it is actually needed.

Preserve the concept without over-engineering it.

---

# Building Orientation

Logical building orientation must remain separate from physical asset filenames.

Gameplay logic should work with concepts such as:

```text
buildingId
orientation
```

It should not contain logic such as:

```text
if orientation === 1 use "school_right_final.png"
```

A rendering or asset-resolution layer should map:

```text
building ID + orientation
```

to the appropriate visual asset.

This allows Blender rendering conventions to change without modifying placement or simulation logic.

---

# Roads

Roads belong to the City feature but should remain conceptually separate from buildings.

Road responsibilities may include:

- road placement;
- road occupancy;
- road connectivity;
- choosing the correct road visual;
- checking building access requirements.

Do not put road connectivity logic inside individual building definitions.

Do not implement complex road simulation unless required by the game design.

---

# City Simulation

City simulation should be separated from visual rendering.

The core relationship is:

```text
residential buildings
→ potential population

civic buildings
→ supported population capacity

actual population
→ business utilization

business buildings
→ income
```

Simulation calculations should be pure and testable where practical.

The City scene must not become the location where all economy formulas are written.

---

# Tower Architecture

City construction and Endless Tower are two modes built on one shared tower gameplay foundation.

Shared mechanics may include:

- crane movement;
- floor movement;
- floor dropping;
- landing;
- stack management;
- placement accuracy;
- failure detection;
- combo logic;
- tower camera behavior.

These mechanics must not be duplicated between modes.

---

## Construction Mode

Construction mode is used when the player builds a building for the city.

It may define:

- required number of floors;
- completion conditions;
- construction result;
- building-quality result;
- return flow to the city.

---

## Endless Mode

Endless Tower mode uses the same core stacking mechanics but different rules.

It may define:

- endless progression;
- score;
- combo;
- game over;
- rewards;
- records;
- optional rewarded revive rules.

Do not create a second tower engine for this mode.

---

# Persistent Game State

The project should eventually have one authoritative serializable representation of persistent player progress.

Possible areas include:

- currency;
- city;
- buildings;
- roads;
- unlocks;
- quests;
- cosmetics;
- tower records;
- settings;
- save version.

Avoid having multiple unrelated systems maintain duplicate versions of the same information.

Persistent state should have clear ownership.

See `SAVE_SCHEMA.md`.

---

# Content Architecture

Game content should be data-driven.

The project may eventually contain areas such as:

```text
content/buildings/
content/quests/
content/cosmetics/
content/balance/
```

Do not create these folders before the corresponding system is implemented.

Normal content additions should primarily require adding data and assets rather than modifying generic gameplay systems.

See `CONTENT_RULES.md`.

---

# Responsive Architecture

Mobile portrait and desktop landscape must share the same underlying gameplay systems.

Do not create separate gameplay implementations such as:

```text
MobileCityScene
DesktopCityScene
```

just because the UI layout differs.

Mobile and desktop may differ in:

- HUD layout;
- panel positioning;
- button size;
- information density;
- camera settings;
- input mapping.

They should share:

- city state;
- placement rules;
- economy;
- buildings;
- roads;
- quests;
- saving;
- tower gameplay.

Responsive UI should adapt around shared gameplay.

---

# Input Architecture

Desktop and mobile inputs may map different physical gestures to the same gameplay actions.

Examples:

Desktop:

- mouse;
- wheel;
- keyboard where appropriate.

Mobile:

- tap;
- drag;
- pinch.

Input-specific code should not duplicate game rules.

For example, mouse placement and touch placement should ultimately request the same building placement operation.

---

# Platform Architecture

Gameplay should access external platform capabilities through project-owned interfaces.

Potential capabilities include:

- rewarded advertising;
- payments;
- storage;
- cloud saves;
- authentication;
- leaderboards;
- analytics.

Platform implementations may eventually include:

```text
browser/
yandex/
vk/
rustore/
huawei/
```

Do not create these as empty placeholders.

Add each capability and adapter only when required.

Gameplay systems must not directly import store SDKs.

See `PLATFORM_INTEGRATIONS.md`.

---

# Events

Events can be used when they reduce unnecessary coupling.

Possible semantic events include:

```text
building placed
building removed
currency changed
quest completed
tower run completed
```

Do not use a global event bus as a replacement for normal function calls.

Use direct calls when ownership and direction are already clear.

Use events when multiple independent systems genuinely need to react to the same occurrence.

---

# UI

UI should present state and request game actions.

UI should not contain important simulation rules.

For example:

A Build button may request:

```text
place selected building
```

but the UI itself should not decide whether the placement is valid or directly modify several pieces of persistent state.

Validation belongs to the appropriate gameplay/domain system.

---

# File Responsibility

Prefer files with a clear responsibility.

Do not impose arbitrary rules such as:

```text
every file must be under 100 lines
```

A file should be split when it contains different concepts that change for different reasons.

Avoid both extremes:

- giant files containing unrelated systems;
- dozens of tiny wrapper files with no meaningful responsibility.

---

# Naming

Prefer descriptive domain names such as:

```text
PlacementSystem
QuestEvaluator
BuildQualityCalculator
CityCameraController
BuildingAssetResolver
```

Avoid vague names such as:

```text
Utils
Helpers
MainManager
GlobalManager
ThingController
BuildingHelper
```

The suffix `Manager` is allowed when it accurately describes a responsibility, but it must not become the default name for every module.

---

# Avoid Premature Abstraction

Do not build a generic framework before there is evidence that the project needs one.

Examples to avoid early:

- universal entity-component system;
- dependency-injection container;
- generic plugin system for internal gameplay;
- complicated command bus;
- large service locator;
- generalized backend layer without a backend.

Prefer concrete game-domain code.

Extract reusable abstractions when actual duplication or complexity appears.

---

# Architecture Evolution

The architecture is allowed to evolve as the game develops.

Before making a significant architectural change:

1. identify the concrete problem;
2. inspect the current implementation;
3. determine whether a smaller change solves it;
4. check existing architectural rules;
5. explain the reason for the change;
6. update this document if a permanent architectural decision changes.

Do not redesign the project merely to follow a fashionable programming pattern.