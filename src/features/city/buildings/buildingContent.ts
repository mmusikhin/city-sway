import type { BuildingCategory, BuildingDefinition, PlacedBuilding } from './buildingTypes';

export const buildingCategoryOrder = [
    'residential',
    'business',
    'civic',
    'decor'
] as const satisfies readonly BuildingCategory[];

const smallBuildingFootprint = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 }
] as const;

export const residentialHouseSmallDefinition = {
    id: 'residential_house_small',
    economy: { level: 1, cost: 100, population: 40 },
    category: 'residential',
    footprint: smallBuildingFootprint,
    asset: {
        key: 'city.buildings.residentialHouseSmall',
        path: 'assets/city/buildings/residential_house_small.png',
        anchor: { x: 0.5, y: 1 },
        scale: 0.62,
        flipXOrientations: [1, 3]
    }
} satisfies BuildingDefinition;

export const businessCafeSmallDefinition = {
    id: 'business_cafe_small',
    economy: { level: 1, cost: 200, workers: 40, incomePerMinute: 10, collectDelayMinutes: 1 },
    category: 'business',
    footprint: smallBuildingFootprint,
    asset: {
        key: 'city.buildings.businessCafeSmall',
        path: 'assets/city/buildings/business_cafe_small.png',
        anchor: { x: 0.5, y: 1 },
        scale: 0.62,
        flipXOrientations: [1, 3]
    }
} satisfies BuildingDefinition;

export const civicClinicSmallDefinition = {
    id: 'civic_clinic_small',
    economy: { level: 1, cost: 120, capacity: 80 },
    category: 'civic',
    footprint: smallBuildingFootprint,
    asset: {
        key: 'city.buildings.civicClinicSmall',
        path: 'assets/city/buildings/civic_clinic_small.png',
        anchor: { x: 0.5, y: 1 },
        scale: 0.62,
        flipXOrientations: [1, 3]
    }
} satisfies BuildingDefinition;

export const decorFountainSmallDefinition = {
    id: 'decor_fountain_small',
    category: 'decor',
    footprint: smallBuildingFootprint,
    asset: {
        key: 'city.buildings.decorFountainSmall',
        path: 'assets/city/buildings/decor_fountain_small.png',
        anchor: { x: 0.5, y: 1 },
        scale: 0.62,
        flipXOrientations: [1, 3]
    }
} satisfies BuildingDefinition;

export const buildingDefinitions = [
    residentialHouseSmallDefinition,
    businessCafeSmallDefinition,
    civicClinicSmallDefinition,
    decorFountainSmallDefinition
] as const satisfies readonly BuildingDefinition[];

export const buildingDefinitionsById = new Map<string, BuildingDefinition>(
    buildingDefinitions.map((definition) => [definition.id, definition])
);

export const defaultBuildingDefinitionIdByCategory = {
    residential: residentialHouseSmallDefinition.id,
    business: businessCafeSmallDefinition.id,
    civic: civicClinicSmallDefinition.id,
    decor: decorFountainSmallDefinition.id
} as const satisfies Record<BuildingCategory, string>;

const legacyBuildingDefinitionIdById = new Map<string, string>([
    ['test_house', residentialHouseSmallDefinition.id]
]);

export const getCurrentBuildingDefinitionId = (definitionId: string) =>
    legacyBuildingDefinitionIdById.get(definitionId) ?? definitionId;

export const getDefaultBuildingDefinitionForCategory = (
    category: BuildingCategory
): BuildingDefinition => {
    const definitionId = defaultBuildingDefinitionIdByCategory[category];
    const definition = buildingDefinitionsById.get(definitionId);

    if (!definition) {
        throw new Error(`Missing default building definition for ${category}`);
    }

    return definition;
};

export const initialPlacedBuildings = [
    {
        instanceId: 'residential_house_small_001',
        definitionId: residentialHouseSmallDefinition.id,
        origin: { x: 80, y: 80 },
        orientation: 0
    }
] as const satisfies readonly PlacedBuilding[];
