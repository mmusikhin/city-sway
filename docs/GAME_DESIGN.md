# City Sway - Game Design

Intended product behavior. Implementation status: [ROADMAP](ROADMAP.md).

## Game loop

City Sway combines a persistent isometric city with timing-based tower stacking, inspired by City Bloxx. Priorities: short sessions, simple controls, clear feedback, customization, fast loading, and mobile performance.

- **City** is the starting mode: expand in multiple directions, place/move/rotate/delete buildings, grow population and income, raise city level, and unlock buildings.
- **City Construction** uses crane-dropped tower sections to construct economic buildings; accuracy determines quality.
- **Endless Tower** stacks until failure, with score, combos, currency, records, and optional rewarded revives. Any revive limit remains undecided.
- **Quests** award currency for building specific content or categories, reaching population/city levels, and tower milestones.

The City growth loop, category effects, level unlocks, and construction quality are specified in [ECONOMY](ECONOMY.md).

## Platforms and presentation

Targets: browser development, Yandex Games, suitable VK platforms, then Android packaging for RuStore and Huawei AppGallery. Google Play is outside initial scope.

Mobile primarily uses portrait; desktop uses landscape. The city uses Blender-rendered transparent sprites in a 2D/2.5D view; asset conventions are in [CONTENT_ASSETS](CONTENT_ASSETS.md).

## Monetization and scope

Coins are earnable through city income, quests, Endless Tower, and optional rewarded ads. Paid content focuses on cosmetic styles, skins, and themes; cosmetics do not change gameplay effectiveness.

Advertising is voluntary: currency rewards and revives. Forced interstitials require a new explicit product decision.

Initial non-goals: multiplayer, realtime 3D, server-authoritative simulation, citizen/pedestrian AI, complex traffic, and a backend before needed.
