# City Sway - Content And Assets

This document is the source of truth for data-driven content and the Blender-to-runtime asset pipeline.

## Data-Driven Content

Buildings, quests, cosmetics, and tunable balance values should primarily be data. Normal content additions should add definitions and assets, not new one-off gameplay classes.

Persistent content uses stable machine-readable IDs:

```text
res_house_small
business_shop_small
civic_school_basic
decor_fountain_round
```

A stable ID is not a display name, translated string, or asset filename. Once an ID may exist in player saves, do not rename it casually.

## Building Categories

Use these terms consistently:

- `residential`;
- `business`;
- `civic`;
- `decor`.

Do not create duplicate names such as `public`, `community`, or `service` for the same `civic` concept unless the game design intentionally adds a different category.

## Building Definitions And Instances

A building definition describes a type of building. It may eventually include:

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

A placed building instance describes one building in one player's city. It may eventually include:

- unique instance ID;
- building definition ID;
- logical grid position;
- logical orientation;
- construction quality;
- instance-specific state.

Do not copy static definition data such as price, base capacity, display name, or asset path into every placed instance unless there is a deliberate versioning reason.

Construction quality belongs to the placed instance. Two buildings of the same definition may have different quality; do not create separate building types only for quality levels.

Current implementation note: `src/features/city/buildings/buildingContent.ts` contains one representative definition for each current category:

- `residential_house_small`, loaded from `public/assets/city/buildings/residential_house_small.png`;
- `business_cafe_small`, loaded from `public/assets/city/buildings/business_cafe_small.png`;
- `civic_clinic_small`, loaded from `public/assets/city/buildings/civic_clinic_small.png`;
- `decor_fountain_small`, loaded from `public/assets/city/buildings/decor_fountain_small.png`.

For the current early game, the logical grid cell is road-sized. These representative buildings use `2x2` gameplay footprints, while roads use `1x1` cells; sprite scale, anchor, and temporary mirrored orientations are content metadata, not placement logic. The placement code still supports larger and irregular footprints for future buildings. The save loader maps old local `test_house` content IDs to `residential_house_small`.

## Footprints And Orientation

Every placeable building conceptually has a footprint. The current road-sized grid means even simple buildings can occupy multiple placement cells, such as the current `2x2` representative buildings, and future content may be larger, rectangular, or irregular. Keep footprint handling minimal until content needs more: validate occupied cells now, postpone advanced preview/editing rules until they become real requirements.

Orientation is logical game data, such as `orientation: 0` or a typed equivalent. Rendering/content resolution maps `building ID + orientation` to the correct sprite or temporary mirror rule. Placement and simulation logic must not branch on physical filenames.

## Category Rules

- Residential buildings contribute to potential population.
- Civic buildings increase supported population capacity.
- Business buildings generate income through the generic economy simulation, with effective utilization depending on available population.
- Decor is primarily visual and should not be required for the basic city growth loop unless the game design changes.

These category effects apply only when the placed building has road access once that rule is implemented. Road access is derived from city layout and must not be copied into static building definitions.

Ordinary buildings in these categories should use shared systems. Add unique behavior only when the design genuinely requires it.

## Quests

Normal quests are data-driven. A quest definition may eventually include stable quest ID, objective type, objective parameters, reward, and display/localization information.

Reusable objective concepts include building specific content, building N items in a category, reaching population or currency targets, and reaching tower-score milestones. Player save data stores quest progress/state by stable quest ID; quest definitions are not modified to represent one player's progress.

## Cosmetics And Paid Content

Cosmetics affect presentation, such as building appearance, visual style, city theme, or UI/shop preview art. They should not alter core gameplay effectiveness unless monetization philosophy explicitly changes.

City Sway-owned cosmetic/product IDs must remain separate from store-specific product identifiers. Platform adapters map project IDs to Yandex, RuStore, Huawei, or other store IDs.

## Balance Ownership

Tunable values belong in clear content or balance ownership areas: city balance, economy balance, tower balance, and reward balance. Avoid scattering gameplay values through Phaser scenes, UI, input, or rendering code.

Typed local configuration is enough initially. Do not build remote configuration or elaborate validation infrastructure before content volume justifies it.

As content grows, add validation for duplicate stable IDs, invalid categories/footprints, broken references, impossible numeric values, missing required assets, and quests/cosmetics that reference nonexistent content.

## Source Art Vs Runtime Assets

Buildings are modeled in Blender and rendered as transparent 2D/2.5D runtime assets for Phaser.

Editable source art and game-ready runtime assets must stay separate. If/when source-art folders are introduced, use a structure conceptually like:

```text
art/
  blender/
  textures/
  ui-source/
  renders/
```

Runtime assets loaded by the game belong under `public/assets/`. Do not ship `.blend`, `.psd`, large source textures, or working renders as runtime assets unless there is an explicit reason.

The Blender/source file is the master asset. Optimized PNG/WebP runtime sprites are outputs that should be regenerable when resolution, compression, lighting, or orientation rules change.

## User-Provided Presentation Direction

UI style, visual design, fonts, and final image assets are directed by the user. Codex should not choose final fonts, UI art, branding, icons, or decorative images unless the user explicitly asks for a temporary placeholder or gives a concrete direction.

When a task depends on visual assets, use files the user has placed in the project, normally under `public/assets/` for runtime assets. If required assets are missing, ask for them or use a clearly temporary placeholder only when that keeps the current phase moving.

Temporary City UI runtime assets:

- `public/assets/ui/city/build.png`: opens the temporary category-based building catalog.
- `public/assets/ui/city/build-road.png`: enters temporary road editing mode.
- `public/assets/ui/city/building-types/residential.png`: selects the residential building category.
- `public/assets/ui/city/building-types/business.png`: selects the business building category.
- `public/assets/ui/city/building-types/civic.png`: selects the civic building category.
- `public/assets/ui/city/building-types/decor.png`: selects the decor building category.
- `public/assets/ui/city/building-edit/move.png`: enters building edit mode after a selected building is centered.
- `public/assets/ui/city/building-edit/confirm.png`: check mark; applies edit changes and exits edit mode.
- `public/assets/ui/city/building-edit/rotate.png`: rotation arrow; rotates the selected building.
- `public/assets/ui/city/building-edit/delete.png`: trash can; deletes the selected building.
- `public/assets/ui/city/building-edit/cancel.png`: cross mark; exits edit mode without applying temporary edit changes.
- `public/assets/ui/city/road-edit/road-add.png`: selects road add mode while road editing is open.
- `public/assets/ui/city/road-edit/road-remove.png`: selects road remove mode while road editing is open.

In building catalog mode, category icons are fixed bottom HUD controls and the selected building appears above them on a simple white preview card. Tapping that preview creates the selected building at the current viewport center and enters the existing building edit mode. In building edit mode, moving is done by dragging the selected building itself. `move.png` is only the entry button for edit mode. In road edit mode, add/remove are temporary tools and `confirm.png`/`cancel.png` are reused. These icons are fixed bottom HUD controls centered horizontally above the viewport safe margin; they must not move or scale with the city camera.

Use transparent PNGs for runtime, preferably `128x128` pixels each, with the symbol centered and consistent across the temporary City HUD icons. The game may display them smaller, usually around `48-56` pixels, with a touch target around `56-64` pixels. Do not include text in these icon files. SVG is fine as editable source art if introduced later, but keep source SVGs outside `public/assets/`; the current Phaser runtime should load PNGs unless there is a clear reason to change the UI asset pipeline.

Temporary road runtime assets:

- `public/assets/city/roads/road_isolated.png`
- `public/assets/city/roads/road_end_w.png`
- `public/assets/city/roads/road_straight_w_e.png`
- `public/assets/city/roads/road_corner_w_n.png`
- `public/assets/city/roads/road_corner_w_s.png`
- `public/assets/city/roads/road_t_no_e.png`
- `public/assets/city/roads/road_cross.png`

Road runtime tiles are transparent PNGs rendered to the current road-sized grid tile, `64x45.5` pixels. The current source PNGs may remain `128x91` legacy building-tile renders and be scaled by Phaser until a dedicated road art pass replaces them. The renderer chooses the visible tile from direct road neighbors and may use horizontal/vertical flips, so road markings, shadows, and details should stay mirror-safe unless a future art pass intentionally adds more unique variants.

## Visual Consistency

Buildings in the same city style should share camera/projection, scale, lighting, color treatment, shadow treatment, ground alignment, render resolution conventions, and orientation naming.

The city uses an isometric-like view with the camera approximately around a 45-degree horizontal orientation. Final Blender camera/projection, sprite scale, ground anchor, lighting, shadows, padding, and runtime resolution must be verified in the real Phaser grid before mass-producing buildings.

Every building needs a reliable ground-placement anchor based on the logical footprint, not the visual center of the rendered image.

Do not resize the whole grid to fit one building render. For temporary tuning and small per-asset differences, set `scale` and `anchor` in the building definition. For final production content, export runtime sprites close to their intended in-game display size with minimal transparent padding, or use trimmed atlas frames when content volume justifies atlases.

Do not make the building smaller inside the same large transparent PNG just to adjust game size. That keeps the texture large while making anchor/padding less clear. Keep the Blender/source render high quality, but make the runtime PNG or atlas frame fit the target cell footprint deliberately.

## Runtime Asset Rules

- Use transparent backgrounds for building renders.
- Avoid excessive transparent padding, but do not crop shadows or effects accidentally.
- Rotation switches between rendered orientations. Do not geometrically rotate an isometric building PNG if that breaks perspective.
- Use systematic orientation names such as `orientation_0`, `orientation_1`, and extend consistently if more orientations are needed.
- Use predictable runtime filenames that describe the asset, not revision history such as `final2` or `fixed_final`.
- Gameplay uses stable asset keys or structured content references, not repeated physical paths.
- World sprites and UI/shop preview images may be separate assets when their requirements differ.
- Optimize after representative assets exist and real measurements show a need. Texture atlases are optional, not automatic.

## Content Growth

Before producing a large building library, prove the full pipeline with representative assets: a small house, tall building, wide footprint, detailed building, civic building, and simple decor object.

Adding an ordinary building should eventually require runtime art assets, a building definition, and display/localization data when applicable. It should not require edits across City scene orchestration, generic placement, save infrastructure, platform adapters, or generic simulation.
