# City Sway

City Sway is a cross-platform casual city-building game built with Phaser, TypeScript, and Vite.

The project is currently past Phase 9: the game opens in a responsive City scene with a navigable temporary isometric debug grid, representative data-driven residential, business, civic, and decor buildings, footprint validation, rendering, a temporary category-based build catalog, local browser save/load, and temporary road add/remove editing with neighbor-aware road visuals. Road-access effects for buildings, economy, Tower, and platform integrations are intentionally not implemented yet.

## Requirements

- Node.js
- npm

## Commands

| Command | Description |
| --- | --- |
| `npm install` | Install project dependencies. |
| `npm run dev` | Start the Vite development server on `http://localhost:8080`, or the next free port if it is busy. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run typecheck` | Run TypeScript without emitting files. |
| `npm run lint` | Run Biome lint checks. |
| `npm run format` | Format supported files with Biome. |
| `npm run test` | Run unit tests with Vitest. |
| `npm run check` | Run typecheck, Biome check, and tests. |

## Project Structure

| Path | Responsibility |
| --- | --- |
| `src/main.ts` | Browser entry point. |
| `src/game/main.ts` | Phaser game configuration and startup. |
| `src/game/responsive.ts` | Shared viewport sizing/orientation helper. |
| `src/game/scenes/` | Minimal Phaser scenes and stable scene identifiers. |
| `src/features/city/buildings/` | Representative building definitions, serializable placed state, footprint validation, editing, and rendering. |
| `src/features/city/camera/` | City camera pan/zoom math and Phaser input adapter. |
| `src/features/city/grid/` | City isometric grid config, coordinate conversion, and debug rendering. |
| `src/features/city/roads/` | Temporary logical road cells, road add/remove editing, road visual resolution, and rendering. |
| `src/features/city/state/` | Serializable City state shape. |
| `src/features/city/ui/` | Temporary City HUD icon definitions. |
| `src/persistence/` | Versioned save schema, browser storage adapter, and save/load helpers. |
| `public/assets/` | Runtime assets loaded by Phaser. |
| `vite/` | Vite development and production config. |
| `docs/` | Durable City Sway design and architecture decisions. |

## Development Notes

Read `AGENTS.md` first for repository rules. For feature work, also read the relevant document in `docs/`.

Do not scaffold future Tower/content/platform systems before a real phase needs them. The next roadmap step is Phase 10: City Simulation.
