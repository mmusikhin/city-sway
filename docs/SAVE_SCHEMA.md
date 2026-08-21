# City Sway — Save and Persistent State Rules

## Purpose

A player's city may exist for months or years.

Save architecture must allow City Sway to evolve without unnecessarily destroying or invalidating existing player progress.

The first implementation should remain simple while preserving safe versioning principles.

---

# Serializable State Only

Persistent save data must consist of serializable game data.

Appropriate values include:

- strings;
- numbers;
- booleans;
- arrays;
- plain objects;
- stable content IDs;
- logical coordinates;
- explicitly represented enum/union values.

Do not persist runtime objects such as:

- Phaser Scene;
- Phaser Sprite;
- Phaser Image;
- Phaser Container;
- Phaser Camera;
- textures;
- functions;
- event listeners;
- DOM nodes;
- platform SDK objects.

Runtime Phaser objects must be reconstructed from loaded game state.

---

# Save Version

Every save must contain an explicit schema version.

Conceptually:

```text
saveVersion
```

The save schema version is different from the public game version.

Do not infer save structure only from the application's release version.

---

# Save Migrations

Once a save schema has been released to users, incompatible changes must use explicit migrations.

Conceptually:

```text
v1 → v2
v2 → v3
v3 → v4
```

A future load pipeline should follow a flow similar to:

```text
read raw save
→ validate basic structure
→ determine save version
→ migrate step by step
→ validate current schema
→ create runtime game state
→ reconstruct Phaser views
```

Do not spread old-save compatibility conditions throughout normal gameplay code.

Migration logic should have a dedicated responsibility.

---

# Migration Rules

Migrations should be:

- deterministic;
- testable;
- one-directional toward the current schema;
- independent from Phaser rendering;
- explicit about defaults for newly introduced fields.

Do not silently discard unknown important player data.

Do not overwrite the original persistent save before a migration has successfully produced valid current state, unless the storage technology requires a carefully handled alternative.

---

# Stable Content References

Persistent state should reference content through stable IDs.

Example:

```text
buildingDefinitionId: "civic_school_basic"
```

Do not use:

```text
displayName: "School"
```

as building identity.

Do not use:

```text
school_orientation_0.png
```

as building identity.

Display text and asset filenames may change.

Stable gameplay IDs should remain stable.

---

# City Persistence

A placed building may eventually persist:

- unique instance ID;
- building definition ID;
- logical grid coordinate;
- orientation;
- construction quality;
- other instance-specific persistent properties.

Static building definition data should normally remain in content definitions.

Do not copy full definition data into every building instance without a concrete reason.

---

# Grid Coordinates

Persist logical city/grid coordinates rather than screen pixel coordinates.

Bad persistent concept:

```text
screenX: 742
screenY: 386
```

Preferred concept:

```text
gridX: 8
gridY: 4
```

Screen coordinates can change if:

- tile dimensions change;
- viewport changes;
- mobile/desktop layout differs;
- camera changes.

Logical city coordinates represent the real gameplay state.

---

# Roads

Road persistence should represent logical road state.

Do not save Phaser road sprites.

The visual road representation should be reconstructed from saved logical road information.

---

# Currency

Player currency should be stored as persistent game state.

Currency changes should occur through explicit game operations rather than arbitrary UI mutations.

Important currency-changing actions should trigger or schedule persistence.

---

# Quests

Quest persistence should reference stable quest IDs.

Persistent data may eventually include:

- active/completed state;
- progress;
- reward claim state where required.

Quest definition data itself should not be copied into every save.

---

# Cosmetics

Persistent cosmetic data may include:

- owned cosmetic IDs;
- equipped cosmetic IDs;
- other player-specific cosmetic configuration.

Do not rely only on local save state as proof of paid ownership when a platform provides authoritative purchase information.

Paid entitlement reconciliation belongs to platform/payment integration.

---

# Tower Records

Persistent state may include:

- best Endless Tower score;
- other explicitly approved records;
- relevant progression.

Transient details of a currently running tower attempt do not need to be persistent unless later product requirements require run recovery.

---

# Settings

Player settings may be persistent when appropriate.

Examples may eventually include:

- music volume;
- sound volume;
- selected presentation options.

Do not mix technical runtime caches with player settings.

---

# Autosave

Important progression should not rely on a manual Save button.

Autosave should eventually occur after meaningful finalized state changes such as:

- completed building construction;
- finalized building placement;
- move/delete completion;
- meaningful currency transaction;
- quest reward;
- cosmetic ownership/equipment change;
- completed tower reward;
- confirmed purchase entitlement change.

Avoid writing to storage excessively when many small state changes happen in quick succession.

A debounce/queue strategy may be introduced if needed.

---

# Save During Temporary Interaction

Do not persist unstable intermediate interaction state unnecessarily.

Example:

While the player is dragging a building, its temporary preview position does not need to become permanent state until the move is confirmed.

Persistent state should represent finalized gameplay decisions.

---

# Storage Abstraction

Core gameplay should not know where save data is physically stored.

Possible storage providers may include:

- browser local storage;
- Yandex storage/cloud services;
- another web platform;
- native mobile storage;
- future backend storage.

The logical save schema should remain the same regardless of transport/storage provider.

---

# Local Development Storage

Local browser storage is suitable for early development.

Using local storage during development must not cause gameplay systems to directly depend on `localStorage`.

Persistence should still have a project-owned abstraction so another storage implementation can replace it later.

---

# Platform Cloud Storage

Where a platform requires or provides cloud save capabilities, the platform adapter may transport the same logical City Sway save data.

Do not create unrelated save schemas for each platform.

Platform-specific metadata may exist at the integration boundary when required.

---

# Missing Save

No existing save is a valid condition.

The game should create a new initial state intentionally.

Do not treat "no save exists" as an error.

---

# Invalid or Corrupted Save

Loading must eventually handle cases such as:

- malformed data;
- unsupported structure;
- failed validation;
- failed migration;
- incomplete storage result.

Do not silently replace potentially recoverable player data with a new game merely because an unexpected error occurred.

A deliberate recovery strategy should be designed when persistence is implemented.

---

# Storage Failure

A storage failure should not automatically crash unrelated gameplay.

The game should:

- report/log the failure;
- preserve in-memory state where possible;
- retry or surface appropriate feedback according to the future save design.

Do not claim progress is safely saved if persistence failed.

---

# Purchases and Saves

Paid entitlements require special treatment.

Never permanently grant paid ownership solely because:

- the purchase UI opened;
- a button was clicked;
- an unverified local flag exists.

Ownership must follow confirmed platform purchase state.

The exact reconciliation process will be implemented through the platform payment layer.

---

# Tests

Save migrations require automated tests.

Once save versions ship publicly, preserve representative migration coverage for supported older versions.

Important tests may include:

- loading current version;
- migrating each previous version;
- applying defaults for new fields;
- rejecting malformed important data;
- preserving building IDs and coordinates;
- preserving player-owned content.

A refactor must not accidentally make valid older saves unreadable.

---

# Backward Compatibility Principle

After public release, save compatibility is a product requirement.

Before changing persistent structures, ask:

1. Is this field already stored for players?
2. Can the new implementation still understand the old form?
3. Is a migration required?
4. Is the migration tested?

Never casually rename or remove persistent fields after release.