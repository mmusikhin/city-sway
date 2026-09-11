# City Sway - Content and Assets

## Data

Buildings, quests, cosmetics, and balance use typed local definitions; ordinary additions should not require new gameplay classes or changes across scenes, saves, and platform adapters.

- Stable IDs are independent of names, localization, and asset paths. Preserve IDs already used in saves or provide compatibility mapping.
- Categories are `residential`, `business`, `civic`, `decor`; do not add synonyms for `civic`. Effects/balance: [ECONOMY](ECONOMY.md).
- `BuildingDefinition` owns `id`, `category`, `footprint`, and `asset`. `PlacedBuilding` owns `instanceId`, `definitionId`, `origin`, and `orientation`. Add fields only when used; never copy static prices/stats/assets into each instance without a versioning reason.
- Optional `BuildingDefinition.economy` stores level, price and category effects. `PlacedBuilding.quality` stores one to three stars; omission uses the temporary default described in [ECONOMY](ECONOMY.md#construction-quality), not a separate definition per star level.
- Orientation is logical `0 | 1 | 2 | 3`. Rendering maps definition + orientation to sprites/mirroring; placement/economy must not branch on filenames. Currently rotation changes orientation and sprite mirroring, not footprint cells.
- `src/features/city/buildings/buildingContent.ts` owns current definitions, Russian display names, asset metadata, and category defaults. The catalog contains four generations each of residential, business and civic buildings, plus one fountain. Existing IDs are preserved; new IDs match the supplied PNG basenames. Generation placeholders reuse their category's `2x2` footprint, anchor, scale and orientation mirroring until final art is supplied.
- Future quests use reusable objective types/parameters, rewards, and localization; player progress references quest IDs. Cosmetics use project IDs; store mappings belong to platform adapters.
- Keep tunable values out of scenes/UI. Add content validation as needed for duplicate IDs, invalid footprints/numbers, missing assets, and broken references; no remote-config framework by default.

## Blender to runtime

- Editable source art stays separate from `public/assets/`. Blender/source files are masters; optimized transparent PNG/WebP sprites are regenerable outputs. Do not ship working files or large source textures.
- Use the projection in [ARCHITECTURE](ARCHITECTURE.md#grid-buildings-roads). Keep camera, scale, lighting, colors, shadows, ground alignment, and orientation conventions consistent.
- Anchor buildings to the bottom center of the logical footprint. Per-asset `anchor` and `scale` tune sprite origin/size; do not resize the grid to fit one render.
- Export near intended display size with minimal transparent padding, preserving shadows. Do not shrink artwork inside an oversized PNG to adjust game size.
- Switch rendered orientations or use approved mirroring; do not geometrically rotate isometric sprites. Use predictable filenames/orientation names and content asset references.
- World sprites and UI previews may differ. Add atlases/optimization when measured needs justify them.
- Before mass production, verify representative small, tall, wide, detailed, civic, and decor renders in the Phaser grid, including anchor, scale, orientation, and resolution.

## Temporary UI and road assets

Use user-provided art and direction. Missing required assets need user input or a clearly temporary placeholder when appropriate.

- UI manifest: `src/features/city/ui/cityEditUiContent.ts`; PNGs: `public/assets/ui/city/`. Prefer transparent `128x128` icons, centered symbols, no text; display around `48-56` pixels with `56-64` touch targets. Editable SVGs stay outside runtime assets.
- Catalog: bottom category icons -> horizontally scrollable cards with names, effects, prices and unlock/shortage messages -> create near viewport center in edit mode. Selecting a placed building centers it and opens its data card; `move.png` opens editing, hides the data card and leaves the editing icons available, then dragging moves the building. New-building placement also hides the data card. Cancelling an existing building edit returns to selection and restores its card. Confirm/cancel also serve road editing. Controls sit above the safe margin, centered horizontally.
- Economy art: `public/assets/ui/city/economy/` contains the supplied coin, population, level, collection, statistics, road-warning, lock, filled-star and empty-star PNGs. `public/assets/fonts/ui-regular.woff2` is the shared UI font. The top HUD has no shared background: level is an icon with its number centered over it, coins have an individual small plaque, and population shows an icon, `current/capacity`, and a fill bar. DOM panels use simple light backgrounds; world indicators stay anchored above building sprites while retaining readable screen size during zoom.
- Road manifest: `src/features/city/roads/roadContent.ts`; PNGs: `public/assets/city/roads/`. Legacy `128x91` tiles scale to logical cell dimensions. Details/shadows must tolerate horizontal/vertical flips until dedicated variants replace them.
