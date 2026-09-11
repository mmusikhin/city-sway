# City Sway - Architecture

## Ownership

| Path | Responsibility |
| --- | --- |
| `src/main.ts`, `src/game/main.ts` | DOM startup, Phaser config, scene registration: Boot -> Preloader -> City. |
| `src/game/scenes/` | Scene lifecycle, rendering/input orchestration; domain rules stay in features. |
| `src/game/responsive.ts` | Shared viewport size, orientation, center, safe margins. |
| `src/features/city/` | `grid/`: projection/debug grid; `camera/`: navigation; `buildings/`: definitions, placement, editing, rendering; `roads/`: editing/visuals; `state/`: City data; `ui/`: HUD icon definitions. |
| `src/persistence/` | Save schema, parsing, migrations, storage adapters; see [PERSISTENCE_PLATFORM](PERSISTENCE_PLATFORM.md). |
| `public/assets/`, `public/style.css` | Runtime assets and page/game-container styles. |
| `vite/`, `biome.json`, `package.json` | Dev/prod config (dev port 8080), formatting/linting, versions/scripts. |

Use feature ownership without imposing identical folder structures. Share code only when multiple existing features need it. Split unrelated responsibilities; avoid speculative frameworks, empty scaffolding, and trivial wrapper files.

Content and deterministic domain modules must work without Phaser or vendor SDKs. Scenes/UI display state and request domain actions. Use direct calls unless several independent consumers need a semantic event; do not introduce a global event bus by default.

## Grid, buildings, roads

- `grid/isometricGrid.ts` owns all grid/screen conversion and dimensions. Gameplay uses logical cells.
- Projection matches Blender camera `(-10, -10, 14.142)` looking at the origin: azimuth/elevation `45°/45°`. Current cells are `64x45.5` pixels; a `2x2` area spans `128x91`. Do not switch to flat `2:1 / 128x64`.
- `gridToScreen` returns the diamond's top point; use `getTileCenter` or `getTileCorners` for other geometry.
- Roads occupy `1x1` cells; representative buildings occupy `2x2`. Footprints are relative cell lists supporting larger, rectangular, and irregular shapes. Validate bounds and occupied cells; roads/buildings cannot overlap.
- Keep building definitions separate from placed instances; data/orientation rules are in [CONTENT_ASSETS](CONTENT_ASSETS.md).
- Editing uses temporary drafts: confirm commits, cancel discards. Selection, drag, preview, and HUD state are transient.
- Building placement validation owns occupancy snapshots; a search across candidate cells reuses one snapshot and discards it when the search ends.
- Roads render below buildings; tile visuals depend on direct north/east/south/west road neighbors.
- `simulation/cityEconomy.ts` derives road access and city/building statistics, settles online/offline cashboxes, handles collection and charges confirmed building additions. Scene commits settle the old layout before applying the new one; edit drafts never affect simulation. Rules/formulas belong in [ECONOMY](ECONOMY.md), outside scene callbacks.
- `City.getCityStatistics()` exposes current derived values; `City.collectIncome(instanceId?)` collects one business or all eligible businesses and saves the transaction. The City UI calls these directly.

## Camera, input, UI

Mobile and desktop share state and gameplay systems; only layout, camera, input mapping, and HUD density adapt. Do not create separate gameplay scenes per device.

`ui/cityEconomyUi.ts` owns the DOM HUD, catalog, selected-building card, statistics, notices and world indicators. `public/style.css` owns their responsive layout/font. DOM controls overlay Phaser with pointer handling limited to visible controls; map gestures stay on the canvas. Economy snapshots refresh four times per second and after actions; cashbox text updates without recreating the selected card. Marker positions follow the camera every frame. A world tap closes open statistics before reaching city input. A ready business cashbox is collected by its world coin or the first tap on that building; a following tap opens its card. Editing hides committed-layout world indicators; drafts do not grant stats. Scene shutdown removes the UI.

`camera/cityCamera.ts` owns pan/zoom math; `phaserCityCameraInput.ts` maps mouse drag/wheel and touch drag/pinch to it. Zoom anchors to the viewport center. Picking converts pointer coordinates to camera world coordinates before grid conversion. HUD controls stay fixed in screen space.

## Shared Tower engine (planned)

City Construction and Endless Tower use one engine for crane movement, drops, landing, stacking, accuracy, failure, combo/scoring, and camera progression.

Construction configures finite requirements, quality, completion/failure, and return to City. Endless configures ongoing play, records, rewards, game over, and revives. Do not duplicate mechanics.
