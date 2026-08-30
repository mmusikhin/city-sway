# City Sway - Persistence And Platforms

This document is the source of truth for save data, migrations, storage, monetization boundaries, and platform integrations.

## Current Implementation

The current save schema is version `3` in `src/persistence/gameSave.ts`. It stores the City state: placed building instances, placed road cells, and the next building instance index.

Local browser development uses `src/persistence/browserSaveStorage.ts` and stores the serialized save in `localStorage` under `city-sway:game-save` for the current browser origin. It still reads the older `city-sway:game-save:v1` key so local Phase 7 saves can migrate. There is no Yandex, cloud, native, or backend storage integration yet.

The `City` scene loads once on scene creation, starts a new initial state when no save exists, warns and keeps an initial state when a save is invalid, and autosaves after confirmed building or road edits.

## Serializable State

Persistent save data contains serializable game data only:

- strings, numbers, booleans;
- arrays and plain objects;
- stable content IDs;
- logical coordinates;
- explicit enum/union values.

Never persist Phaser scenes, sprites, images, containers, cameras, textures, event listeners, DOM nodes, functions, or platform SDK objects. Runtime views are reconstructed from loaded state.

## Save Versions And Migrations

Every save must contain an explicit save schema version, separate from the public game version.

Once a save schema has shipped to users, incompatible changes require explicit migrations:

```text
read raw save
  -> validate basic structure
  -> determine save version
  -> migrate step by step
  -> validate current schema
  -> create runtime game state
  -> reconstruct Phaser views
```

Migration logic should be deterministic, testable, one-directional toward the current schema, independent from Phaser rendering, and explicit about defaults for new fields. Do not scatter old-save compatibility checks throughout normal gameplay code.

Current migration notes:

- Version `1` saves add an empty `placedRoads` array.
- Version `2` saves used the older building-sized logical grid. Migration to version `3` multiplies building and road coordinates by `2` so existing layouts keep their relative positions on the current road-sized grid.

Do not silently discard important player data. Do not overwrite the original persistent save before a migration has produced valid current state unless the storage technology forces a carefully handled alternative.

## Persistent City Data

Persistent state should reference content through stable IDs, not display names or asset filenames.

A placed building may eventually persist instance ID, building definition ID, logical grid coordinate, orientation, construction quality, and other instance-specific state. Static building definition data normally remains in content definitions.

Persist logical city/grid coordinates, not screen pixel coordinates. Screen coordinates can change with tile dimensions, viewport, camera, and responsive layout.

Road saves should represent logical road state, not road sprites.

Road-access status and need-road warnings are derived from placed buildings plus placed roads. Do not persist them unless a future requirement needs a cached value with an explicit migration plan.

## Progress Data

- Currency is persistent game state and should change through explicit game operations.
- Quest state references stable quest IDs and may track active/completed state, progress, and reward claim state.
- Cosmetic state may include owned and equipped cosmetic IDs.
- Tower persistence may include best Endless Tower score and other approved records.
- Settings such as audio volume or presentation options may be saved when implemented.

Transient details of a running tower attempt or a temporary drag/preview interaction do not need persistence unless a future requirement asks for run recovery.

## Autosave And Failure Handling

Important finalized progression should not rely on a manual Save button. Autosave should eventually occur after completed construction/placement edits, meaningful currency transactions, quest rewards, cosmetic ownership/equipment changes, completed tower rewards, and confirmed purchase entitlement changes.

Avoid excessive storage writes during rapid small changes; add debounce/queue behavior when needed.

No existing save is a valid condition and should intentionally create a new initial state. Invalid or corrupted saves need a deliberate recovery strategy; do not silently replace potentially recoverable progress with a new game.

Storage failure should not crash unrelated gameplay where avoidable. Preserve in-memory state when possible, report/log the failure, and never claim progress is safely saved if persistence failed.

## Save Tests And Compatibility

Save migrations require automated tests once versions ship publicly. Preserve coverage for loading current saves, migrating previous versions, applying defaults, rejecting malformed important data, and preserving player-owned content, building IDs, and coordinates.

Before changing a persistent structure after release, check whether the field already exists in player saves, whether old data remains readable, whether a migration is required, and whether that migration is tested.

## Platform Boundary

Feature code must not directly import or call vendor SDKs. City, Tower, Quests, Rewards, Shop, and Save logic should request project-owned capabilities such as:

- show rewarded ad;
- purchase cosmetic;
- save/load player progress;
- submit leaderboard score;
- get player identity.

Vendor-specific logic belongs in platform adapters/bridges. Introduce only the contracts and adapters that a real task needs; do not create every possible interface at project start.

## Target Platforms

Planned platform direction:

- browser/default implementation for local development and testing;
- Yandex Games;
- VK gaming platforms where appropriate;
- Android packaging when mature enough;
- RuStore;
- Huawei AppGallery.

Local browser development must work without a store SDK. Optional platform capabilities should be represented explicitly, such as `payments supported`, `rewarded ads supported`, or `leaderboards supported`, instead of checking vendor names throughout gameplay.

Offline/local development must not require authentication. If player identity becomes necessary, expose only the minimal City Sway-owned identity data needed by gameplay or persistence.

## Ads And Rewards

Rewarded advertising is voluntary. Planned examples are optional revive and optional currency reward. Forced interstitial ads are outside the initial design.

Gameplay should request a rewarded ad through a project capability and receive normalized outcomes:

```text
rewarded
cancelled
unavailable
failed
```

Grant the reward only on confirmed `rewarded`. Cancelled, failed, or unavailable ads grant no reward. Do not duplicate reward-granting logic inside every platform adapter.

## Payments

Purchases are intended primarily for cosmetics. Core game/shop logic uses City Sway-owned product IDs; platform adapters map them to store-specific product IDs.

Never grant paid ownership because a purchase UI opened, a button was clicked, or an unverified local flag exists. Grant entitlement only after the platform integration confirms successful ownership according to that platform's rules.

If a platform provides authoritative ownership APIs, local save state alone is not proof of paid ownership. Purchase restoration and entitlement reconciliation belong to the payment/platform adapter.

## Storage, Leaderboards, Analytics

The game has one logical save schema. Browser local storage, platform cloud storage, native storage, or future backend storage may transport the same City Sway save data.

Endless Tower is the likely leaderboard candidate. Tower gameplay calculates the score; the platform layer submits the final result. Leaderboard submission failure must not invalidate the local gameplay result.

Analytics should not be added without a concrete requirement. If introduced, gameplay should emit City Sway semantic events, and adapters translate them to provider formats.

Distribution targets may require different app IDs, manifests, product IDs, signing, SDK initialization, analytics configuration, or store configuration. Prefer platform/build configuration over conditions scattered through gameplay systems.

## Initialization, Lifecycle, And Native Bridges

Platform/bootstrap owns asynchronous SDK initialization, optional service availability, recoverable platform errors, and vendor lifecycle events such as pause/resume, visibility, ads, or app backgrounding.

RuStore and Huawei may use the Phaser/Vite web game packaged through a web-to-native bridge. Native/store-specific code stays at the platform boundary:

```text
Phaser gameplay
  -> City Sway platform interface
  -> JavaScript platform adapter
  -> native bridge
  -> native SDK
```

Gameplay must not know about Kotlin/Java implementation details or vendor SDK types.

Failure of optional SDK services should not crash unrelated gameplay where product requirements permit continued play. For example, leaderboard failure does not erase the local tower result, ad unavailability only prevents that ad reward, and store/cloud failures should be reported while preserving in-memory progress where possible.

## Integration Order

Build and test core gameplay in the browser first. Integrate platforms incrementally after the relevant gameplay capability exists:

```text
browser/default -> Yandex -> VK -> Android packaging -> RuStore -> Huawei
```

Do not integrate all platforms simultaneously.
