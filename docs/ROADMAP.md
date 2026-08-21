# City Sway — Development Roadmap

## Purpose

This roadmap defines the recommended development order for City Sway.

It does not define fixed release dates.

Do not implement later phases merely because they are documented here.

Each phase should be broken into small, verifiable Codex tasks before implementation.

---

# Phase 0 — Project Foundation

## Goal

Create a reliable development environment before building gameplay.

## Includes

- Phaser project;
- TypeScript;
- Vite;
- Git repository;
- project documentation;
- `AGENTS.md`;
- formatting setup;
- linting setup;
- type checking;
- unit test setup;
- successful development run;
- successful production build.

## Important Rule

Do not create the complete future folder/file architecture as empty placeholders.

Only create code modules when they become necessary.

---

# Phase 1 — Minimal City Foundation

## Goal

Create the smallest valid City mode.

## Order

1. create a minimal City scene;
2. make it the appropriate initial gameplay destination;
3. establish clean game bootstrap/scene organization;
4. show only enough temporary visual content to verify that the scene works.

## Not Yet

Do not implement:

- buildings;
- roads;
- economy;
- population;
- quests;
- saves;
- platform SDKs.

---

# Phase 2 — Responsive Game Foundation

## Goal

Make the game canvas and basic layout behave correctly on intended screen shapes.

## Includes

- mobile portrait behavior;
- desktop landscape behavior;
- resize handling;
- safe responsive sizing;
- initial layout rules.

## Important Rule

Do not create separate mobile and desktop gameplay scenes.

Both layouts must share the same gameplay foundation.

---

# Phase 3 — Isometric Grid

## Goal

Create the logical foundation of the city.

## Order

1. define grid configuration;
2. represent logical grid coordinates;
3. implement centralized grid-to-screen conversion;
4. implement screen-to-grid conversion where required;
5. render a temporary debug grid;
6. add automated tests for pure coordinate math.

## Important Rules

- logical coordinates must be independent from pixels;
- conversion formulas must not be duplicated;
- dimensions must not be scattered as magic numbers.

---

# Phase 4 — City Camera and Input

## Goal

Allow the player to navigate the future city.

## Includes

Desktop:

- camera drag/pan;
- zoom using an appropriate desktop interaction.

Mobile:

- touch drag;
- appropriate touch zoom behavior.

## Important Rule

Desktop and mobile input should map into shared camera/gameplay behavior rather than duplicate systems.

---

# Phase 5 — First Building Pipeline

## Goal

Prove the complete building pipeline using only one temporary/test building.

## Order

1. define a minimal building definition format;
2. create one test building definition;
3. represent a serializable placed building;
4. include a `1x1` footprint concept;
5. implement placement validation;
6. render the placed building;
7. connect logical placement to visual rendering.

## Important Rule

Do not add a full catalog of buildings yet.

First prove that the architecture works.

---

# Phase 6 — Building Interaction

## Goal

Allow the player to edit placed buildings.

## Order

1. selection;
2. move;
3. rotate;
4. delete.

## Important Rules

- temporary drag/preview state should not corrupt persistent city state;
- rotation should use logical orientation;
- visual asset resolution should remain outside core placement logic.

---

# Phase 7 — Persistence Foundation

## Goal

Make the test city survive reloads safely.

## Includes

- authoritative persistent game state;
- explicit save schema version;
- local development storage;
- save;
- load;
- migration foundation;
- autosave strategy;
- persistence tests.

## Important Rule

The logical save schema must remain independent from a specific platform.

---

# Phase 8 — Road Foundation

## Goal

Introduce roads and their relationship to city construction.

## Includes

- logical road representation;
- road placement;
- road rendering;
- road occupancy;
- initial road/building placement relationship;
- road visual resolution as needed.

## Not Yet

Do not create complex traffic simulation.

Roads initially exist to support city layout and building rules.

---

# Phase 9 — Real Building Content Pipeline

## Goal

Replace temporary building data with representative real content.

## Includes

At least representative examples from:

- residential;
- business;
- civic;
- decor.

## Important Rule

Verify the Blender/runtime art pipeline before producing a large number of buildings.

Do not mass-produce content while asset scale, anchor or orientation is still uncertain.

---

# Phase 10 — City Simulation

## Goal

Implement the core city growth loop.

## Order

1. residential potential population;
2. civic population capacity;
3. actual population calculation;
4. business utilization;
5. business income;
6. currency updates;
7. city statistics;
8. feedback when an important building category is insufficient.

## Important Rule

Simulation should be deterministic and testable outside Phaser where practical.

---

# Phase 11 — City UI

## Goal

Expose the working city systems clearly to the player.

## Possible Areas

- currency;
- population;
- capacity;
- income;
- build controls;
- selected building information;
- city statistics;
- warnings/needs.

## Important Rule

UI displays state and requests actions.

UI must not become the owner of economy or placement rules.

---

# Phase 12 — Tower Gameplay Foundation

## Goal

Create one reusable tower-stacking engine.

## Order

1. minimal Tower scene;
2. moving crane;
3. floor drop;
4. landing;
5. stack progression;
6. placement accuracy;
7. failure conditions;
8. tower camera progression;
9. shared combo/scoring foundations where appropriate.

## Important Rule

Do not build separate engines for Construction mode and Endless mode.

---

# Phase 13 — Construction Tower Mode

## Goal

Use the shared tower engine to construct a City building.

## Includes

- finite required floor count;
- construction completion;
- construction quality calculation;
- construction failure handling;
- returning a result to City mode;
- applying quality/result to the placed building.

## Important Rule

Construction-specific rules must configure/orchestrate the shared tower mechanics rather than duplicate them.

---

# Phase 14 — Endless Tower Mode

## Goal

Create the standalone tower record mode.

## Includes

- endless progression;
- score;
- combo;
- game over;
- currency rewards;
- personal record;
- persistence;
- optional revive flow foundation.

## Important Rule

Continue using the same tower gameplay mechanics as Construction mode.

---

# Phase 15 — Quests

## Goal

Introduce data-driven objectives and additional progression.

## Includes

- quest definitions;
- reusable objective types;
- quest evaluation;
- progress;
- rewards;
- persistence;
- quest UI.

## Important Rule

Ordinary new quests should normally require data, not new quest-specific classes.

---

# Phase 16 — Cosmetics

## Goal

Allow players to customize visual presentation.

## Includes

- cosmetic definitions;
- ownership;
- equipping;
- rendering selected visuals;
- persistence;
- cosmetic UI.

## Important Rule

Cosmetics should remain separate from core gameplay effectiveness.

---

# Phase 17 — Shop Foundation

## Goal

Prepare a platform-independent shop model.

## Includes

- City Sway-owned product IDs;
- cosmetic product definitions;
- entitlement handling;
- shop UI;
- platform-independent purchase requests.

## Important Rule

Do not embed Yandex, RuStore or Huawei purchase APIs into shop gameplay code.

---

# Phase 18 — Browser Platform Implementation

## Goal

Provide the default platform implementation used for local/browser development.

## Includes As Needed

- local storage;
- unsupported capability handling;
- development-safe platform behavior.

The normal game must remain easy to run without a store SDK.

---

# Phase 19 — Yandex Games Integration

## Goal

Integrate the working game with Yandex Games through the platform boundary.

## Possible Capabilities

- initialization;
- rewarded advertising;
- player data/storage;
- leaderboards;
- payments when the shop is ready;
- relevant platform lifecycle behavior.

## Important Rule

Do not modify core gameplay architecture to accommodate vendor-specific calls.

---

# Phase 20 — VK Integration

## Goal

Integrate the selected VK distribution target.

Only implement capabilities required by the actual target.

Keep VK-specific APIs inside the VK platform adapter.

---

# Phase 21 — Android Packaging

## Goal

Package the web game for Android distribution when the core game is sufficiently mature.

## Includes

- selected web-to-native bridge;
- Android project generation/configuration;
- portrait/orientation requirements;
- native lifecycle testing;
- performance testing.

Do not introduce this complexity during early gameplay development.

---

# Phase 22 — RuStore Integration

## Goal

Connect required RuStore services through the Android/platform boundary.

Possible areas include:

- payments;
- required store SDK functionality.

Keep native/vendor implementation isolated from Phaser gameplay.

---

# Phase 23 — Huawei AppGallery Integration

## Goal

Connect required Huawei/AppGallery services through the Android/platform boundary.

Possible areas include:

- payments;
- required AppGallery functionality.

Keep Huawei-specific code isolated.

---

# Phase 24 — Content Expansion

## Goal

Expand the game after the core systems and pipelines are proven.

May include:

- more residential buildings;
- more business buildings;
- more civic buildings;
- decor;
- more quests;
- cosmetics;
- city themes.

Content expansion should primarily use existing systems rather than creating special-case code.

---

# Phase 25 — UX, Audio and Visual Polish

## Includes As Appropriate

- onboarding/tutorial;
- clearer player feedback;
- transitions;
- sound effects;
- music;
- visual effects;
- animations;
- responsive UI refinement;
- accessibility improvements where appropriate.

Do not hide gameplay problems under visual polish.

---

# Phase 26 — Performance and Asset Optimization

## Goal

Optimize based on real measurements.

Possible work includes:

- asset compression;
- transparent padding reduction;
- loading strategy;
- texture memory;
- sprite batching/atlases where beneficial;
- object reuse where justified;
- reducing unnecessary runtime work.

Do not optimize hypothetical bottlenecks before profiling.

---

# Phase 27 — Release Preparation

## Includes

- save compatibility checks;
- regression testing;
- production builds;
- platform-specific requirements;
- rewarded ad testing;
- payment testing;
- orientation testing;
- mobile performance;
- desktop behavior;
- loading behavior;
- error handling;
- analytics only if intentionally introduced;
- store metadata/assets outside the game repository workflow as appropriate.

---

# Development Rule

Before starting any phase:

1. inspect the current repository;
2. break the phase into small tasks;
3. implement one task at a time;
4. run relevant checks;
5. manually verify visible behavior;
6. review the diff;
7. commit a working checkpoint.

Do not ask Codex to implement an entire phase in one large prompt unless that phase has become trivially small.