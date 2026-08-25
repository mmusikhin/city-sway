import type { GameObjects, Scene } from 'phaser';
import {
    getTileCenter,
    type IsometricGridConfig,
    type ScreenCoordinate
} from '../grid/isometricGrid';
import { getRoadCellKeySet } from './roadEditing';
import type { PlacedRoad } from './roadTypes';
import { resolveRoadVisual } from './roadVisuals';

type RenderPlacedRoadsOptions = {
    readonly scene: Scene;
    readonly roads: readonly PlacedRoad[];
    readonly grid: IsometricGridConfig;
    readonly origin: ScreenCoordinate;
};

const roadDepthBase = 500;

export const renderPlacedRoads = (options: RenderPlacedRoadsOptions): GameObjects.Image[] => {
    const { scene, roads, grid, origin } = options;
    const roadCellKeys = getRoadCellKeySet(roads);

    return roads.map((road) => {
        const worldPoint = getTileCenter(grid, road, origin);
        const visual = resolveRoadVisual(road, roadCellKeys);

        return scene.add
            .image(worldPoint.x, worldPoint.y, visual.textureKey)
            .setOrigin(0.5, 0.5)
            .setDisplaySize(grid.tileWidth, grid.tileHeight)
            .setFlipX(visual.flipX)
            .setFlipY(visual.flipY)
            .setDepth(roadDepthBase + worldPoint.y);
    });
};
