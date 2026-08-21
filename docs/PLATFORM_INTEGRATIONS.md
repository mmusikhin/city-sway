# City Sway — Platform Integration Rules

## Purpose

City Sway is planned for multiple distribution platforms.

Platform SDK differences must remain isolated from core gameplay.

The gameplay code should express what it needs rather than how a particular store implements it.

Examples:

```text
show rewarded ad
save player progress
purchase cosmetic
submit leaderboard score
get player identity
```

---

# Core Rule

Feature code must not directly import or call vendor SDKs.

Code inside areas such as:

```text
city
tower
quests
rewards
shop
```

must not directly depend on:

- Yandex Games SDK;
- VK-specific APIs;
- RuStore SDK;
- Huawei SDK.

Vendor-specific logic belongs in platform adapters/bridges.

---

# Project-Owned Platform Contracts

As integrations are implemented, City Sway should define only the platform capabilities it actually needs.

Possible capabilities include:

- ads;
- payments;
- storage;
- authentication/player identity;
- leaderboards;
- analytics.

Do not create every possible interface at project start.

Introduce platform contracts incrementally.

---

# Conceptual Architecture

The project may eventually evolve toward:

```text
platform/
├── contracts/
├── browser/
├── yandex/
├── vk/
├── rustore/
└── huawei/
```

This is a conceptual target.

Do not create empty adapters or empty folders for platforms that are not being integrated yet.

---

# Capability-Based Design

Do not assume every platform has exactly the same functionality.

Possible differences include:

- cloud save support;
- leaderboard support;
- rewarded ad behavior;
- purchase APIs;
- authentication;
- initialization requirements;
- app lifecycle events.

Gameplay should depend on the capability it needs.

Platform integrations should determine whether and how that capability is available.

---

# Browser / Development Platform

Local development must work in a normal browser without requiring a store SDK.

The browser implementation may provide:

- local storage;
- development-safe fallbacks;
- unsupported capability responses.

Core gameplay must be testable before Yandex, VK, RuStore or Huawei integrations exist.

Do not make the game unable to launch locally because a platform SDK is absent.

---

# Advertising

Gameplay/reward logic should request a rewarded advertisement through a project-owned capability.

Conceptually:

```text
showRewardedAd()
```

The platform adapter decides how the real SDK performs the operation.

The result should be normalized into project-owned outcomes such as:

```text
rewarded
cancelled
unavailable
failed
```

Core gameplay should not inspect vendor-specific ad objects.

---

# Rewarded Ad Rules

Grant the gameplay reward only when the rewarded flow confirms success.

Examples:

```text
rewarded → grant reward
cancelled → no reward
failed → no reward
unavailable → no reward
```

The exact SDK event that counts as success belongs to the relevant platform adapter.

Do not duplicate reward-granting logic inside every platform implementation.

---

# Advertising Philosophy

The current City Sway product direction uses voluntary rewarded advertising.

Planned examples include:

- optional revive;
- optional currency reward.

Forced interstitial advertising is not part of the initial design.

Do not introduce forced advertising without an explicit future product decision.

---

# Payments

Purchases are intended primarily for cosmetic content.

Core gameplay/shop logic should use City Sway-owned product identifiers.

Conceptually:

```text
city_theme_modern
building_style_classic
```

Platform adapters may map those IDs to store-specific product identifiers.

Do not make core content use store-specific IDs as its permanent identity.

---

# Payment Success

Never grant paid ownership merely because the purchase process started.

Entitlement should be granted only after the platform integration confirms successful ownership according to that platform's rules.

Core game code should receive normalized project-owned results rather than raw vendor receipt structures.

---

# Purchase Restoration

Some platforms may require:

- purchase restoration;
- entitlement reconciliation;
- querying previously owned products.

The exact process belongs to the payment/platform adapter.

Persistent local state alone must not be considered authoritative proof of a paid entitlement when the platform provides an authoritative ownership API.

---

# Storage

The game uses one logical save schema.

Platform storage implementations may differ.

Examples:

```text
browser local storage
platform cloud storage
native storage
```

The storage transport may change.

The meaning and structure of City Sway player state should remain platform-independent.

See `SAVE_SCHEMA.md`.

---

# Player Identity

Some platforms may provide a player/account identity.

Core gameplay should not depend on raw platform identity structures.

If identity becomes necessary, expose only the minimal City Sway-owned information required by gameplay or persistence.

Do not make offline/local development require authentication.

---

# Leaderboards

Endless Tower is a likely leaderboard candidate.

Tower gameplay calculates the score.

The platform layer submits the already-calculated result.

A vendor leaderboard must not define City Sway's scoring formula.

Conceptually:

```text
Tower gameplay
→ final score
→ leaderboard capability
→ platform adapter
```

---

# Leaderboard Failure

Failure to submit a leaderboard score must not invalidate the player's local gameplay result.

The local record and the external leaderboard are separate concerns.

Retry/reconciliation behavior can be designed later if required.

---

# Analytics

Analytics should not be added without a concrete requirement.

If introduced, gameplay should emit City Sway-owned semantic events.

Example concepts:

```text
building_constructed
tower_run_completed
quest_completed
cosmetic_purchased
```

A platform/vendor adapter may translate these into the analytics provider's format.

Do not scatter vendor-specific analytics calls throughout scenes.

---

# Platform Initialization

Some platforms require asynchronous SDK initialization before certain services can be used.

Initialization should be owned by the platform/bootstrap layer.

A City scene should not initialize a store SDK.

Game startup should explicitly handle:

- successful platform initialization;
- unavailable optional services;
- recoverable platform errors.

---

# Platform Lifecycle

A platform may notify the game about:

- pause;
- resume;
- visibility changes;
- advertisement lifecycle;
- application backgrounding.

The platform adapter should translate vendor-specific lifecycle events into project-owned behavior when necessary.

Do not make gameplay systems know which vendor emitted the event.

---

# Yandex

Yandex-specific functionality should remain inside its platform adapter.

Potential integration areas may include:

- SDK initialization;
- ads;
- payments;
- player data;
- cloud/storage services;
- leaderboards;
- lifecycle requirements.

Do not place `YaGames` calls directly in City or Tower code.

---

# VK

VK-specific APIs should remain inside the VK platform adapter.

Only implement the exact VK capabilities required by the selected VK distribution target.

Do not assume its API is identical to Yandex.

---

# Android Builds

RuStore and Huawei distribution may use the Phaser/Vite web game packaged inside an Android application through the chosen web-to-native bridge.

Native packaging should be introduced only when it becomes a real roadmap task.

Do not add Android complexity during early core gameplay development.

---

# Native Bridge

When a native bridge such as Capacitor is introduced, native/store-specific code should remain at the platform boundary.

Conceptually:

```text
Phaser gameplay
→ City Sway platform interface
→ JavaScript platform adapter
→ native bridge
→ native SDK
```

Gameplay should not directly know about Kotlin/Java implementation details.

---

# RuStore

RuStore-specific code belongs to the RuStore/native platform integration.

Possible responsibilities may include:

- payments;
- store-specific services;
- native SDK initialization.

Do not make other platforms depend on RuStore code.

---

# Huawei

Huawei-specific code belongs to the Huawei/native platform integration.

Possible responsibilities may include:

- payments;
- AppGallery services;
- other explicitly required Huawei APIs.

Do not make the rest of the game depend on Huawei-specific SDK types.

---

# Build Configuration

Distribution targets may require different:

- application IDs;
- SDK initialization;
- manifests;
- product IDs;
- store configuration;
- analytics configuration;
- signing configuration.

Prefer platform/build configuration over conditions scattered across gameplay systems.

Avoid code such as:

```text
if yandex ...
else if rustore ...
else if huawei ...
```

throughout feature code.

Platform selection should happen at a controlled boundary.

---

# Feature Availability

Optional platform features should be represented explicitly.

The game should be able to determine whether a capability is available without checking vendor names throughout the code.

For example:

```text
payments supported?
rewarded ads supported?
leaderboards supported?
```

Prefer capability checks over platform-name checks.

---

# Failure Isolation

Failure of an optional external SDK should not crash unrelated gameplay where product requirements permit continued play.

Examples:

- leaderboard unavailable → city can still work;
- ad unavailable → player cannot receive that ad reward, but the game continues;
- store temporarily unavailable → normal free gameplay continues;
- cloud save failure → preserve in-memory progress and report/save appropriately.

External services are boundaries and should be treated as potentially unavailable.

---

# Integration Order

Core gameplay should be built and tested in the browser first.

Platform integration should happen incrementally after the relevant gameplay capability exists.

Suggested conceptual order:

1. browser/default implementation;
2. Yandex;
3. VK where applicable;
4. Android/native packaging;
5. RuStore;
6. Huawei.

Do not integrate all platforms simultaneously.

---

# Documentation

When a real platform integration is implemented, update this document with permanent decisions that future developers/Codex need to know.

Do not copy entire vendor SDK documentation into this repository.

Record City Sway-specific integration decisions and boundaries.