import { describe, expect, it } from 'vitest';
import type { IsometricGridConfig } from '../grid/isometricGrid';
import {
    createPlacedBuilding,
    getBuildingFootprintCells,
    getOccupiedCellsForBuildings,
    validateBuildingPlacement
} from './buildingPlacement';
import type { BuildingDefinition } from './buildingTypes';

const testGrid = {
    columns: 4,
    rows: 4,
    tileWidth: 128,
    tileHeight: 91
} satisfies IsometricGridConfig;

const testBuilding = {
    id: 'test_building',
    category: 'residential',
    footprint: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 1 }
    ],
    asset: {
        key: 'test.building',
        path: 'assets/test-building.png',
        anchor: { x: 0.5, y: 0.88 }
    }
} satisfies BuildingDefinition;

const definitionsById = new Map<string, BuildingDefinition>([[testBuilding.id, testBuilding]]);

describe('building placement', () => {
    it('converts an irregular relative footprint into logical grid cells', () => {
        expect(getBuildingFootprintCells(testBuilding, { x: 2, y: 1 })).toEqual([
            { x: 2, y: 1 },
            { x: 3, y: 1 },
            { x: 2, y: 2 }
        ]);
    });

    it('accepts a valid multi-cell placement', () => {
        expect(
            validateBuildingPlacement({
                grid: testGrid,
                definition: testBuilding,
                origin: { x: 1, y: 1 },
                placedBuildings: [],
                definitionsById
            })
        ).toEqual({
            valid: true,
            footprintCells: [
                { x: 1, y: 1 },
                { x: 2, y: 1 },
                { x: 1, y: 2 }
            ]
        });
    });

    it('rejects placement outside grid bounds', () => {
        const result = validateBuildingPlacement({
            grid: testGrid,
            definition: testBuilding,
            origin: { x: 3, y: 3 },
            placedBuildings: [],
            definitionsById
        });

        expect(result.valid).toBe(false);
        expect(result).toMatchObject({
            reason: 'out_of_bounds',
            blockingCell: { x: 4, y: 3 }
        });
    });

    it('rejects placement that overlaps an existing footprint', () => {
        const existingBuilding = createPlacedBuilding({
            instanceId: 'existing',
            definitionId: testBuilding.id,
            origin: { x: 1, y: 1 }
        });
        const result = validateBuildingPlacement({
            grid: testGrid,
            definition: testBuilding,
            origin: { x: 2, y: 1 },
            placedBuildings: [existingBuilding],
            definitionsById
        });

        expect(result.valid).toBe(false);
        expect(result).toMatchObject({
            reason: 'occupied',
            blockingCell: { x: 2, y: 1 },
            blockingInstanceId: 'existing'
        });
    });

    it('keeps placed buildings as serializable player state', () => {
        const placedBuilding = createPlacedBuilding({
            instanceId: 'placed',
            definitionId: testBuilding.id,
            origin: { x: 0, y: 2 },
            orientation: 1
        });

        expect(JSON.parse(JSON.stringify(placedBuilding))).toEqual(placedBuilding);
    });

    it('returns occupied logical cells without exposing Phaser runtime objects', () => {
        const placedBuilding = createPlacedBuilding({
            instanceId: 'placed',
            definitionId: testBuilding.id,
            origin: { x: 0, y: 0 }
        });

        expect(getOccupiedCellsForBuildings([placedBuilding], definitionsById)).toEqual([
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 0, y: 1 }
        ]);
    });
});
