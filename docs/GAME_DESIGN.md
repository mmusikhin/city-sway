# City Sway — Game Design

## High-level concept

City Sway is a cross-platform casual city-building game inspired in part by the classic Nokia game City Bloxx.

The game combines two experiences:

1. building and expanding a persistent isometric city;
2. a tower-stacking mini-game based on timing and placement accuracy.

The game should be easy to understand, visually satisfying and suitable for short mobile sessions while also working well on desktop.

## Platforms

Planned platforms include:

- Yandex Games;
- VK gaming platforms where appropriate;
- RuStore;
- Huawei AppGallery;
- regular browser development/testing builds.

Google Play is not an initial target.

The gameplay code should remain platform-independent.

## Screen orientation

Mobile:

- primarily portrait orientation.

Desktop:

- primarily landscape orientation.

The underlying gameplay systems must remain the same.

Responsive layout may reposition, resize or reorganize UI without creating separate mobile and desktop versions of the game logic.

---

# Main Mode: City

## Purpose

City mode is the primary game mode.

When the player opens the game, the city is the main destination.

The player owns a persistent isometric city that can be expanded and improved over time.

Primary goals:

- expand the city;
- build useful buildings;
- make the city visually attractive;
- grow population;
- increase income;
- complete quests;
- earn currency;
- unlock or acquire additional visual content.

## City grid

The city is built on a logical grid.

Initial buildings may all occupy one large 1x1 cell.

The architecture must still support a footprint concept so that future buildings can occupy different dimensions if required.

The city should be expandable in multiple directions.

Roads and buildings occupy or interact with grid cells according to placement rules.

## Buildings

Buildings belong to four main gameplay categories.

### Residential

Residential buildings increase potential population.

Examples may include houses and apartment buildings.

### Business

Business buildings generate income.

Their effective income depends on the population available to use them.

A city with insufficient population should not receive the theoretical maximum income from all businesses.

### Civic

Civic/public buildings increase the city's capacity to support population.

Examples may include schools and other public services.

Population growth is limited when civic capacity is insufficient.

### Decor

Decorative buildings and objects primarily improve visual customization.

Decor is not required for the basic economic growth loop.

## Core city relationship

The main simulation relationship is:

Residential buildings
→ potential population

Civic buildings
→ supported population capacity

Actual population
→ business demand / utilization

Business buildings
→ income

Therefore successful city growth requires a balance between residential, civic and business construction.

Exact formulas belong to balance/content data and simulation systems rather than this document.

## Roads

Roads are an important part of city construction.

Buildings are intended to be placed in relation to roads according to placement rules defined during implementation.

Road implementation should remain separate from building data and economy logic.

## Building actions

The player should eventually be able to:

- place buildings;
- move buildings;
- rotate buildings;
- delete buildings.

Rotation may correspond to swapping available rendered orientations rather than arbitrary realtime 3D rotation.

## Building construction mini-game

Constructing an appropriate building launches the tower-stacking gameplay.

The player drops the required number of floors using a moving crane.

The objective is to align floors as accurately as possible.

The quality of the player's stacking performance affects the resulting building quality.

The city construction version of this gameplay must reuse the same core tower mechanics as Endless Tower mode.

It must not be implemented as a separate duplicated mini-game.

---

# Endless Tower Mode

Endless Tower is a separate game mode built on the same tower-stacking engine.

The player continues stacking floors for as long as possible.

Goals include:

- reaching a high score;
- maintaining accurate floor placement;
- building combo;
- earning currency.

Accurate consecutive placement increases combo and rewards.

The mode may support optional rewarded-ad revives according to monetization rules.

---

# Quests

The game includes quests that provide additional objectives and currency rewards.

Examples of quest concepts:

- construct a specific building;
- reach a population target;
- construct a number of buildings;
- achieve another measurable city milestone.

Quest definitions should be data-driven.

Adding a normal quest should not require creating a new quest-specific class.

---

# Currency

The game uses earnable currency for progression and construction.

Currency can be obtained through gameplay such as:

- city income;
- quests;
- Endless Tower performance;
- optional rewarded advertising.

Exact balance values must not be hard-coded into unrelated gameplay systems.

---

# Monetization

The monetization philosophy is primarily cosmetic rather than pay-to-win.

Purchases should focus on visual customization such as:

- building visual styles;
- building skins;
- city visual themes;
- other cosmetic presentation.

Paid content should not provide an unfair gameplay advantage.

## Advertising

Advertising should be voluntary.

Planned uses include:

- rewarded revive, potentially with a limited number of revives;
- optional rewarded currency.

Do not introduce forced interstitial advertising into the core experience without an explicit future product decision.

---

# Visual direction

The city is shown using an isometric-style camera approximately around a 45-degree viewing angle.

Buildings are modeled in Blender and rendered as transparent 2D sprites.

The final game is 2D/2.5D rather than realtime 3D.

Visual assets should maintain a consistent:

- camera;
- projection;
- lighting;
- scale;
- orientation;
- ground contact point.

See `ART_PIPELINE.md`.

---

# Product principles

City Sway should prioritize:

- simple controls;
- clear visual feedback;
- satisfying building placement;
- short understandable gameplay loops;
- a city worth returning to;
- visual customization;
- maintainable code;
- fast loading;
- good mobile performance.

Avoid adding complexity only because traditional city-building games contain it.

This is not intended to begin as a highly realistic city simulation.

---

# Non-goals for the initial version

The initial architecture should not assume that the game requires:

- multiplayer;
- realtime 3D;
- a server-authoritative simulation;
- complex citizen AI;
- individual pedestrian simulation;
- complex traffic simulation;
- React or another application framework;
- a backend before one is actually needed.

Future product decisions may change these assumptions, but they must not be implemented speculatively.