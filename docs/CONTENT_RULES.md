# City Sway — Content Rules

## Purpose

Buildings, quests, cosmetics and most game balance should be data-driven.

Normal content additions should require adding data and assets rather than modifying many gameplay systems.

---

# Stable Content IDs

Persistent content must use stable machine-readable IDs.

Examples:

```text
res_house_small
business_shop_small
civic_school_basic
decor_fountain_round
```

A stable ID is the identity of the content.

It is not:

- a display name;
- a translated name;
- an asset filename.

Once an ID has been released and may exist in player saves, do not rename it casually.

Visible text and visual assets should be able to change without changing the persistent ID.

---

# Building Categories

The initial core building categories are:

```text
residential
business
civic
decor
```

Use the same terminology consistently throughout the project.

Do not create duplicate names such as:

```text
public
community
service
civic
```

for the same gameplay category unless the game design intentionally introduces different concepts.

---

# Building Definitions

A normal building should be represented by a building definition.

A building definition may eventually contain concepts such as:

- stable ID;
- category;
- display/localization key;
- construction cost;
- footprint;
- gameplay values;
- construction requirements;
- visual asset information;
- unlock conditions;
- cosmetic relationships.

Only add fields when they are actually needed.

Do not design a giant universal schema for hypothetical future mechanics.

---

# Building Instances

A building definition and a placed building instance are different.

The definition describes the building type.

The placed instance describes one building in one player's city.

A placed instance may eventually contain:

- unique instance ID;
- building definition ID;
- logical grid position;
- orientation;
- construction quality;
- instance-specific state.

Do not duplicate static definition data such as:

- price;
- base capacity;
- display name;
- asset path;

inside every placed instance unless there is a deliberate versioning reason.

---

# Footprints

Every placeable building conceptually has a footprint.

The initial version may use:

```text
1 x 1
```

for every building.

The data model should preserve the footprint concept so future content can potentially use:

```text
1 x 2
2 x 2
2 x 3
```

or other shapes if the game later requires them.

Do not implement complex multi-cell placement until it becomes a real requirement.

---

# Building Orientation

Orientation is logical game data.

It must not be defined by physical filenames.

For example, gameplay may use:

```text
orientation: 0
orientation: 1
```

or a suitable typed representation.

The rendering/asset layer resolves the appropriate sprite.

Do not spread asset-selection conditions throughout placement or simulation code.

---

# Construction Quality

Building construction quality belongs to a placed building instance.

It is not part of the global building definition.

Two buildings of the same definition may have different construction quality.

The exact gameplay effects of quality should be defined by simulation/balance rules when implemented.

Do not create separate building types solely for different quality levels.

---

# Residential Content

Residential buildings contribute to potential population according to the game simulation.

The exact values belong in building definitions or balance data.

Residential building code should not contain building-specific conditions for ordinary content.

---

# Business Content

Business buildings generate income according to the economy simulation.

Their effective utilization depends on available population.

Building definitions may contain the values needed by the generic economy system.

Do not implement a separate income algorithm for every normal business building.

---

# Civic Content

Civic buildings increase the city's supported population capacity or provide another explicitly defined civic function.

Normal civic buildings should use shared simulation systems.

Unique behavior should only be introduced when the game design actually requires it.

---

# Decor Content

Decor is primarily visual content.

Decor should not be required for the basic city growth loop unless a future explicit game-design decision changes this.

Paid cosmetics and decorative content should not create pay-to-win progression.

---

# Quests

Normal quests should be data-driven.

A quest definition may eventually contain:

- stable quest ID;
- objective type;
- objective parameters;
- reward;
- display/localization information.

Examples of reusable objective concepts may include:

```text
build a specific building
build N buildings of a category
reach population N
earn N currency
reach tower score N
```

Do not create a unique TypeScript class for every normal quest.

Quest evaluation should use reusable objective logic.

If a genuinely unique quest requires new behavior, implement the smallest reusable capability that expresses that behavior.

---

# Quest Progress

Quest definitions describe requirements.

Player save data stores progress/state.

Do not modify quest definitions to represent one player's progress.

Persistent quest state should reference stable quest IDs.

---

# Cosmetics

Cosmetics are separate from gameplay progression balance.

Cosmetics may change:

- building appearance;
- visual style;
- city theme;
- other presentation.

Cosmetics should not alter core gameplay effectiveness unless the game design explicitly changes its monetization philosophy.

Persistent ownership should use stable cosmetic IDs.

---

# Paid Content

Project-owned cosmetic/product IDs must remain separate from store-specific product identifiers.

The platform layer may map a City Sway product ID to:

- Yandex product ID;
- RuStore product ID;
- Huawei product ID;
- another store ID.

Core content must not depend on a specific store naming scheme.

---

# Balance

Gameplay values that designers may tune should have clear ownership.

Possible balance groups include:

```text
city balance
economy balance
tower balance
reward balance
```

Avoid scattering tunable values through:

- Phaser scenes;
- UI;
- input code;
- rendering code.

Do not create an elaborate remote configuration system before it is actually needed.

Typed local configuration is sufficient initially.

---

# Asset References

Gameplay content should refer to stable asset keys or structured asset information.

Do not repeatedly hard-code physical paths such as:

```text
/assets/buildings/school/final_school_v3.png
```

throughout gameplay code.

Changing a runtime filename should not require modifying simulation logic.

---

# Display Names

Do not use visible names as persistent identities.

Bad:

```text
buildingType = "Small House"
```

Better:

```text
buildingDefinitionId = "res_house_small"
```

Visible text may later be localized.

Persistent game logic should not depend on a particular language.

---

# Localization

Localization does not need to be implemented before it is required.

However, content architecture must not make localization unnecessarily difficult.

When localization is added:

- stable IDs remain unchanged;
- definitions reference localization keys;
- translated text remains presentation content.

---

# Content Validation

As content volume grows, introduce automated validation.

Useful checks may include:

- duplicate stable IDs;
- invalid categories;
- invalid footprints;
- missing references;
- impossible numeric values;
- missing required assets;
- quests referencing nonexistent content;
- cosmetics referencing nonexistent visuals.

Do not build complex validation infrastructure while the game contains only a few temporary definitions.

Introduce it when content volume justifies it.

---

# Adding a Normal Building

Once the content pipeline is mature, adding an ordinary building should ideally require:

1. creating its runtime art assets;
2. adding a building definition;
3. adding localization/display data when applicable.

It should not normally require changes to:

- City scene orchestration;
- generic placement logic;
- save infrastructure;
- platform adapters;
- generic simulation systems.

If every new ordinary building requires edits across many unrelated systems, reconsider the architecture.

---

# Content Growth

Do not add dozens of buildings before the underlying content pipeline is proven.

First verify representative examples from the main categories.

The system should be stable before large-scale art/content production begins.