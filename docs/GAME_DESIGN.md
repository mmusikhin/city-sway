# City Sway - Game Design

This document is the source of truth for what City Sway is as a game. It describes intended product behavior, not necessarily what is already implemented.

## Concept

City Sway is a casual city-building game inspired partly by the classic Nokia game City Bloxx. It combines:

- a persistent isometric city that the player expands over time;
- a timing-based tower-stacking game used both as a construction activity and as its own Endless Tower mode.

The game should be easy to understand, satisfying in short mobile sessions, and still comfortable on desktop. It should prioritize simple controls, clear feedback, a city worth returning to, visual customization, fast loading, and good mobile performance.

## Platforms And Orientation

Initial target direction:

- regular browser builds for development and testing;
- Yandex Games;
- VK gaming platforms where appropriate;
- RuStore;
- Huawei AppGallery.

Google Play is not an initial target.

Mobile is primarily portrait. Desktop is primarily landscape. These layouts must use the same gameplay systems; only presentation, camera, input mapping, and information density should adapt.

## Main Mode: City

City mode is the main destination when the player opens the game. The player owns a persistent isometric city and works to:

- expand the city;
- place useful and attractive buildings;
- grow population;
- increase income;
- complete quests;
- earn currency;
- unlock or acquire visual content.

The city is built on a logical grid and should be expandable in multiple directions. Early gameplay may display each building as one placement cell for simplicity, but the actual footprint may already be larger, such as `3x3`. The data and placement architecture must preserve footprint dimensions and must not assume that all buildings are square; future buildings may be rectangular or irregular.

Roads are part of city construction and should affect access rules when implemented. A normal building should contribute no income, population, capacity, or other city-stat benefit unless at least one of its footprint cells is edge-adjacent to a road. The game should show a clear need-road icon near disconnected buildings so the player knows to build a road next to the building or move the building closer to an existing road. Road logic must remain separate from building definitions and economy formulas.

The player should eventually be able to place, move, rotate, and delete buildings. Rotation may switch between available rendered orientations rather than rotate a sprite in realtime.

## Building Categories And Economy Loop

Use these building categories consistently:

- `residential`: increases potential population;
- `civic`: increases supported population capacity;
- `business`: generates income based on available population/business utilization;
- `decor`: provides visual customization and is not required for the basic growth loop.

Core relationship:

```text
residential buildings -> potential population
civic buildings -> supported population capacity
actual population -> business demand / utilization
business buildings -> income
```

Successful city growth requires balancing residential, civic, and business construction, with road access deciding whether normal placed buildings are active. Exact formulas and starting balance values belong in `docs/ECONOMY.md`, balance/content data, and deterministic simulation systems, not in this document.

## Tower Gameplay

Constructing an appropriate City building can launch tower-stacking gameplay. The player drops a required number of floors from a moving crane; placement accuracy affects the resulting building quality.

Endless Tower is a separate mode that uses the same tower gameplay foundation. The player stacks floors as long as possible, builds combo through accurate placement, earns score/currency, and may later use optional rewarded-ad revives.

City Construction and Endless Tower must not duplicate tower mechanics. They configure or orchestrate the same shared engine with different goals, completion rules, rewards, and failure handling.

## Quests And Currency

Quests provide extra objectives and currency rewards. Normal quest definitions should be data-driven and use reusable objective logic, for example:

- construct a specific building;
- build a number of buildings in a category;
- reach a population target;
- reach a tower score or other city milestone.

Currency is earnable through city income, quests, Endless Tower performance, and optional rewarded advertising. Tunable reward and economy values must live in balance/content data.

## Monetization

Monetization is primarily cosmetic rather than pay-to-win. Paid content should focus on presentation, such as building styles, skins, city themes, or other visual customization.

Advertising is voluntary. Planned uses include optional rewarded currency and rewarded revives, potentially with a limited number of revives. Forced interstitial advertising is outside the initial design and requires an explicit future product decision.

## Visual Direction

The city uses a 2D/2.5D isometric-style view. Buildings are modeled in Blender and rendered as transparent runtime sprites for Phaser. Realtime 3D is not part of the initial product direction.

Visual assets should share consistent camera/projection, scale, lighting, orientation, and ground-anchor conventions. See `docs/CONTENT_ASSETS.md` for the asset pipeline rules.

## Initial Non-Goals

Do not add these unless a later explicit product decision changes the direction:

- multiplayer;
- realtime 3D;
- server-authoritative simulation;
- complex citizen AI;
- individual pedestrian simulation;
- complex traffic simulation;
- a backend before it is needed;
- another application/UI framework.
