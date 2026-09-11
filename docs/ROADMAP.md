# City Sway - Roadmap

Development order, not release dates. Work on the requested task; documentation of a later phase does not authorize implementing it. Verification policy: [AGENTS](../AGENTS.md#minimum-sufficient-verification).

## Current state

**Phases 0-10 complete; next: Phase 11, City UI.**

Implemented: Phaser/TypeScript/Vite tooling; Boot -> Preloader -> responsive City; logical isometric debug grid; desktop/touch pan and zoom; four representative building categories and temporary catalog; footprint validation, selection/move/rotate/delete with confirm/cancel drafts; local versioned saves; road editing, neighbor visuals, and occupancy checks.

City simulation now includes road-access effects, quality-adjusted population/capacity, population record and level unlock rules, utilization, online/offline income, cashboxes, collection, placement costs and derived statistics per [ECONOMY](ECONOMY.md). Saves include economy with legacy migrations. Current content remains the four representative buildings.

Economy UI and road warnings, Tower, quests, shop, and platform SDKs are not implemented. City UI is temporary.

## Remaining phases

| Phase | Deliverable |
| --- | --- |
| 11 - City UI | Currency, population/capacity, level/income, build controls, selected-building data, statistics, unlock/shortage feedback, world-space need-road icons. Use user-provided style/fonts/assets. |
| 12 - Shared Tower | Crane, drops, landing/stacking, accuracy, failure, camera, combo/scoring foundations. |
| 13 - City Construction | Finite Tower requirements, quality/failure result, return to City and apply result. |
| 14 - Endless Tower | Endless play, score/combo, game over, currency rewards, saved records, optional revive flow. |
| 15 - Quests | Definitions, reusable objectives, evaluation/progress, rewards, saves, UI. |
| 16 - Cosmetics and Shop | Definitions, ownership/equipping/rendering, saves/UI, project product IDs, entitlement and purchase requests. |
| 17 - Browser Platform | Default capability handling around existing browser storage; run without store SDKs. |
| 18 - Yandex Games | Required initialization, ads, storage, leaderboards, payments, lifecycle via adapter. |
| 19 - VK | Required services for the chosen VK target via adapter. |
| 20 - Android Packaging | Selected web/native bridge, Android configuration, lifecycle/orientation and performance checks. |
| 21 - RuStore | Required store/native services. |
| 22 - Huawei AppGallery | Required store/native services. |
| 23 - Release | Expand proven content; onboarding, audio, animation, accessibility/responsive polish, measured optimization. Verify saves, regressions/builds, platform requirements, ads/payments, loading and target-device behavior. |
