import { describe, expect, it } from 'vitest';
import type { IsometricGridConfig } from '../grid/isometricGrid';
import {
    deletePlacedBuilding,
    findPlacedBuildingAtCell,
    getNextBuildingOrientation,
    movePlacedBuilding,
    movePlacedBuildingDraft,
    rotatePlacedBuilding
} from './buildingEditing';
import type { BuildingDefinition, PlacedBuilding } from './buildingTypes';

const testGrid = {
    columns: 5,
    rows: 5,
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
        anchor: { x: 0.5, y: 1 }
    }
} satisfies BuildingDefinition;

const definitionsById = new Map<string, BuildingDefinition>([[testBuilding.id, testBuilding]]);

const placedBuilding = {
    instanceId: 'placed',
    definitionId: testBuilding.id,
    origin: { x: 1, y: 1 },
    orientation: 0
} satisfies PlacedBuilding;

describe('building editing', () => {
    it('finds the topmost placed building by any occupied footprint cell', () => {
        expect(findPlacedBuildingAtCell([placedBuilding], definitionsById, { x: 2, y: 1 })).toEqual(
            placedBuilding
        );
        expect(
            findPlacedBuildingAtCell([placedBuilding], definitionsById, { x: 2, y: 2 })
        ).toBeUndefined();
    });

    it('moves a selected building without mutating the original placed state', () => {
        const result = movePlacedBuilding({
            grid: testGrid,
            placedBuildings: [placedBuilding],
            definitionsById,
            instanceId: placedBuilding.instanceId,
            origin: { x: 2, y: 2 }
        });

        expect(result).toMatchObject({
            moved: true,
            placedBuildings: [
                {
                    instanceId: 'placed',
                    origin: { x: 2, y: 2 },
                    orientation: 0
                }
            ]
        });
        expect(placedBuilding.origin).toEqual({ x: 1, y: 1 });
    });

    it('moves a temporary building draft without validating final placement', () => {
        const result = movePlacedBuildingDraft([placedBuilding], placedBuilding.instanceId, {
            x: 4,
            y: 4
        });

        expect(result).toEqual([
            {
                ...placedBuilding,
                origin: { x: 4, y: 4 }
            }
        ]);
        expect(placedBuilding.origin).toEqual({ x: 1, y: 1 });
    });

    it('rejects a move that overlaps another building footprint', () => {
        const blocker = {
            ...placedBuilding,
            instanceId: 'blocker',
            origin: { x: 3, y: 2 }
        } satisfies PlacedBuilding;
        const result = movePlacedBuilding({
            grid: testGrid,
            placedBuildings: [placedBuilding, blocker],
            definitionsById,
            instanceId: placedBuilding.instanceId,
            origin: { x: 2, y: 2 }
        });

        expect(result).toMatchObject({
            moved: false,
            reason: 'invalid_placement',
            validation: {
                valid: false,
                reason: 'occupied',
                blockingInstanceId: 'blocker'
            }
        });
    });

    it('cycles logical orientation without changing definition or asset data', () => {
        expect(getNextBuildingOrientation(0)).toBe(1);
        expect(getNextBuildingOrientation(3)).toBe(0);
        expect(rotatePlacedBuilding([placedBuilding], placedBuilding.instanceId)).toEqual([
            {
                ...placedBuilding,
                orientation: 1
            }
        ]);
    });

    it('deletes only the requested placed building', () => {
        const secondBuilding = {
            ...placedBuilding,
            instanceId: 'second'
        } satisfies PlacedBuilding;

        expect(deletePlacedBuilding([placedBuilding, secondBuilding], 'placed')).toEqual([
            secondBuilding
        ]);
    });
});
