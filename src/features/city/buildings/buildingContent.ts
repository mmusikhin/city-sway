import type { BuildingDefinition, PlacedBuilding } from './buildingTypes';

export const TEST_HOUSE_ASSET_KEY = 'city.buildings.testHouse';
export const TEST_HOUSE_ASSET_PATH = 'assets/city/buildings/test-house.png';

export const testHouseDefinition = {
    id: 'test_house',
    category: 'residential',
    footprint: [{ x: 0, y: 0 }],
    asset: {
        key: TEST_HOUSE_ASSET_KEY,
        path: TEST_HOUSE_ASSET_PATH,
        anchor: { x: 0.5, y: 1 },
        scale: 0.62,
        flipXOrientations: [1, 3]
    }
} satisfies BuildingDefinition;

export const buildingDefinitions = [
    testHouseDefinition
] as const satisfies readonly BuildingDefinition[];

export const buildingDefinitionsById = new Map<string, BuildingDefinition>(
    buildingDefinitions.map((definition) => [definition.id, definition])
);

export const initialPlacedBuildings = [
    {
        instanceId: 'test_house_001',
        definitionId: testHouseDefinition.id,
        origin: { x: 5, y: 5 },
        orientation: 0
    }
] as const satisfies readonly PlacedBuilding[];
