import type { GameObjects, Scene } from 'phaser';
import type { IsometricGridConfig, ScreenCoordinate } from '../grid/isometricGrid';
import { getTileCorners } from '../grid/isometricGrid';
import { getBuildingFootprintCells } from './buildingPlacement';
import type { BuildingDefinition, PlacedBuilding } from './buildingTypes';

type RenderPlacedBuildingsOptions = {
    readonly scene: Scene;
    readonly placedBuildings: readonly PlacedBuilding[];
    readonly definitionsById: ReadonlyMap<string, BuildingDefinition>;
    readonly grid: IsometricGridConfig;
    readonly origin: ScreenCoordinate;
    readonly selectedInstanceId?: string;
    readonly invalidInstanceId?: string;
    readonly depthTieBreakerInstanceId?: string;
};

const buildingDepthBase = 1000;
const buildingDepthTieBreaker = 0.01;

export const getBuildingRenderDepth = (worldY: number, shouldBreakDepthTie: boolean) =>
    buildingDepthBase + worldY + (shouldBreakDepthTie ? buildingDepthTieBreaker : 0);

export const shouldFlipBuildingSpriteX = (
    definition: BuildingDefinition,
    placedBuilding: PlacedBuilding
) => definition.asset.flipXOrientations?.includes(placedBuilding.orientation) ?? false;

export const getBuildingWorldAnchorPoint = (
    definition: BuildingDefinition,
    placedBuilding: PlacedBuilding,
    grid: IsometricGridConfig,
    origin: ScreenCoordinate
): ScreenCoordinate => {
    const footprintCells = getBuildingFootprintCells(definition, placedBuilding.origin);
    const footprintCorners = footprintCells.flatMap((cell) => {
        const corners = getTileCorners(grid, cell, origin);

        return [corners.top, corners.right, corners.bottom, corners.left];
    });
    const left = Math.min(...footprintCorners.map((point) => point.x));
    const right = Math.max(...footprintCorners.map((point) => point.x));
    const bottom = Math.max(...footprintCorners.map((point) => point.y));

    return {
        x: left + (right - left) / 2,
        y: bottom
    };
};

export const renderPlacedBuildings = (
    options: RenderPlacedBuildingsOptions
): GameObjects.Image[] => {
    const {
        scene,
        placedBuildings,
        definitionsById,
        grid,
        origin,
        selectedInstanceId,
        invalidInstanceId,
        depthTieBreakerInstanceId
    } = options;
    const sprites: GameObjects.Image[] = [];

    for (const placedBuilding of placedBuildings) {
        const definition = definitionsById.get(placedBuilding.definitionId);

        if (!definition) {
            continue;
        }

        const worldPoint = getBuildingWorldAnchorPoint(definition, placedBuilding, grid, origin);
        const shouldBreakDepthTie = placedBuilding.instanceId === depthTieBreakerInstanceId;
        const sprite = scene.add
            .image(worldPoint.x, worldPoint.y, definition.asset.key)
            .setName(placedBuilding.instanceId)
            .setOrigin(definition.asset.anchor.x, definition.asset.anchor.y)
            .setDepth(getBuildingRenderDepth(worldPoint.y, shouldBreakDepthTie));

        if (definition.asset.scale !== undefined) {
            sprite.setScale(definition.asset.scale);
        }

        if (shouldFlipBuildingSpriteX(definition, placedBuilding)) {
            sprite.setFlipX(true);
        }

        if (placedBuilding.instanceId === invalidInstanceId) {
            sprite.setTint(0xff7070);
        } else if (placedBuilding.instanceId === selectedInstanceId) {
            sprite.setTint(0xfff1a8);
        }

        sprites.push(sprite);
    }

    return sprites;
};
