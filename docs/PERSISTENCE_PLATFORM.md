# City Sway - Persistence and Platforms

## Current saves

- `src/persistence/gameSave.ts`: schema version `3`; stores `city.placedBuildings`, `city.placedRoads`, and `city.nextBuildingIndex`.
- `browserSaveStorage.ts` implements `SaveStorage` using origin-local `localStorage`, key `city-sway:game-save`, with fallback read of `city-sway:game-save:v1`.
- City loads on scene creation and autosaves confirmed building/road edits. Missing saves create initial state; invalid saves/load failures currently log a warning and use initial state. Recovery protection is not a completed feature.
- Migration `1 -> 2` adds empty roads; `2 -> 3` doubles building/road coordinates for the smaller grid. Loading maps legacy `test_house` to `residential_house_small`.
- No cloud, backend, native, or store SDK integration exists yet.

## State and compatibility rules

Save only plain serializable data, stable IDs, logical coordinates, and explicit enum values. Never save Phaser/DOM/SDK objects or functions; reconstruct runtime views after loading.

Schema version is independent of game version. Incompatible released schema changes require deterministic, sequential migrations with explicit defaults, followed by current-schema validation. Keep compatibility handling in persistence/content resolution. Preserve original data until migration succeeds.

For save changes, preserve focused coverage for current loads, old-version migrations/defaults, malformed data, and IDs/coordinates/owned content; general verification policy is in [AGENTS](../AGENTS.md#minimum-sufficient-verification).

Add state only as systems arrive:

| Persist | Derive or keep transient |
| --- | --- |
| Coins, maximum-ever population, per-building quality, business cashbox/accrual/collection timestamps sufficient for offline income | Current population, level, generation unlocks, utilization, income rate, road access, need-road warnings |
| Quest progress/completion/reward claims, owned/equipped cosmetics, Tower records, settings | Static content definitions, selection/drag/edit drafts; running Tower attempts unless recovery is required |

Autosave finalized progression/transactions, rewards, and ownership/equipment changes; debounce only when needed. Invalid saves require deliberate recovery rather than silent overwrite. Storage failure should preserve in-memory progress, report failure, and allow unrelated gameplay where possible; never claim a failed save succeeded.

## Platform boundary (planned)

- Gameplay requests project-owned capabilities; vendor SDKs and native types stay in adapters. Add contracts only for needed features.
- All storage adapters transport one logical save schema. Local/browser play must work without store SDKs or authentication.
- Represent optional capabilities explicitly (ads, payments, leaderboards), not vendor-name checks throughout gameplay.
- Bootstrap/adapters own SDK initialization, availability, pause/resume, visibility/backgrounding, and recoverable service failures.
- Android may wrap the web game: gameplay -> project interface -> JS adapter -> native bridge -> SDK. Keep app IDs, signing, manifests, and vendor configuration at this boundary.
- Product policy and targets: [GAME_DESIGN](GAME_DESIGN.md); integration order: [ROADMAP](ROADMAP.md).

## Ads, purchases, other services

- Rewarded ads return `rewarded | cancelled | unavailable | failed`. Grant rewards once through shared reward logic, only for confirmed `rewarded`.
- Shop uses project product IDs; adapters map store IDs. Grant paid ownership only after platform-confirmed entitlement, never for opening purchase UI or an unverified local flag. Adapters own restoration/reconciliation; local saves are not authoritative when ownership APIs exist.
- Tower computes scores; adapters submit final results. Submission failure must not invalidate local results. Optional SDK failures must not crash unrelated gameplay where possible.
- Add analytics only for a concrete requirement; adapters translate project semantic events.
