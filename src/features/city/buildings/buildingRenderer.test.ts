import { describe, expect, it } from 'vitest';
import type { IsometricGridConfig } from '../grid/isometricGrid';
import {
    getBuildingRenderDepth,
    getBuildingWorldAnchorPoint,
    shouldFlipBuildingSpriteX
} from './buildingRenderer';
import type { BuildingDefinition, PlacedBuilding } from './buildingTypes';

const testGrid = {
    columns: 4,
    rows: 4,
    tileWidth: 128,
    tileHeight: 91
} satisfies IsometricGridConfig;

const singleCellBuilding = {
    id: 'single_cell',
    category: 'residential',
    footprint: [{ x: 0, y: 0 }],
    asset: {
        key: 'single.cell',
        path: 'assets/single-cell.png',
        anchor: { x: 0.5, y: 1 }
    }
} satisfies BuildingDefinition;

const wideBuilding = {
    ...singleCellBuilding,
    id: 'wide_building',
    footprint: [
        { x: 0, y: 0 },
        { x: 1, y: 0 }
    ]
} satisfies BuildingDefinition;

describe('building rendering geometry', () => {
    it('anchors a 1x1 building to the bottom point of its grid diamond', () => {
        const placedBuilding = {
            instanceId: 'placed',
            definitionId: singleCellBuilding.id,
            origin: { x: 0, y: 0 },
            orientation: 0
        } satisfies PlacedBuilding;

        expect(
            getBuildingWorldAnchorPoint(singleCellBuilding, placedBuilding, testGrid, {
                x: 100,
                y: 50
            })
        ).toEqual({
            x: 100,
            y: 141
        });
    });

    it('anchors wider footprints to the bottom center of their full footprint', () => {
        const placedBuilding = {
            instanceId: 'placed',
            definitionId: wideBuilding.id,
            origin: { x: 1, y: 1 },
            orientation: 0
        } satisfies PlacedBuilding;

        expect(
            getBuildingWorldAnchorPoint(wideBuilding, placedBuilding, testGrid, {
                x: 100,
                y: 50
            })
        ).toEqual({
            x: 132,
            y: 277.5
        });
    });

    it('uses asset metadata to mirror selected logical orientations', () => {
        const mirroredBuilding = {
            ...singleCellBuilding,
            asset: {
                ...singleCellBuilding.asset,
                flipXOrientations: [1, 3]
            }
        } satisfies BuildingDefinition;

        expect(
            shouldFlipBuildingSpriteX(mirroredBuilding, {
                instanceId: 'placed',
                definitionId: mirroredBuilding.id,
                origin: { x: 0, y: 0 },
                orientation: 1
            })
        ).toBe(true);
        expect(
            shouldFlipBuildingSpriteX(mirroredBuilding, {
                instanceId: 'placed',
                definitionId: mirroredBuilding.id,
                origin: { x: 0, y: 0 },
                orientation: 2
            })
        ).toBe(false);
    });

    it('only nudges edited buildings enough to break equal-depth ties', () => {
        expect(getBuildingRenderDepth(200, true)).toBeGreaterThan(
            getBuildingRenderDepth(200, false)
        );
        expect(getBuildingRenderDepth(200, true)).toBeLessThan(
            getBuildingRenderDepth(200.1, false)
        );
    });
});
