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
    name: 'Жилой дом',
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
    name: 'Кафе',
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
    name: 'Поликлиника',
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
    name: 'Фонтан',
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

// The supplied generation placeholders retain their category's footprint and projection.
const economicBuilding = (
    base: BuildingDefinition,
    id: string,
    name: string,
    economy: NonNullable<BuildingDefinition['economy']>
): BuildingDefinition => ({
    ...base,
    id,
    name,
    economy,
    asset: { ...base.asset, key: `city.buildings.${id}`, path: `assets/city/buildings/${id}.png` }
});

export const buildingDefinitions: readonly BuildingDefinition[] = [
    residentialHouseSmallDefinition,
    businessCafeSmallDefinition,
    civicClinicSmallDefinition,
    decorFountainSmallDefinition,
    economicBuilding(
        residentialHouseSmallDefinition,
        'residential_apartments',
        'Многоквартирный дом',
        { level: 2, cost: 250, population: 100 }
    ),
    economicBuilding(residentialHouseSmallDefinition, 'residential_complex', 'Жилой комплекс', {
        level: 3,
        cost: 625,
        population: 250
    }),
    economicBuilding(residentialHouseSmallDefinition, 'residential_tower', 'Жилая башня', {
        level: 4,
        cost: 1500,
        population: 600
    }),
    economicBuilding(businessCafeSmallDefinition, 'business_shop', 'Магазин', {
        level: 2,
        cost: 500,
        workers: 100,
        incomePerMinute: 25,
        collectDelayMinutes: 2
    }),
    economicBuilding(businessCafeSmallDefinition, 'business_office_center', 'Офисный центр', {
        level: 3,
        cost: 1250,
        workers: 250,
        incomePerMinute: 62.5,
        collectDelayMinutes: 3
    }),
    economicBuilding(businessCafeSmallDefinition, 'business_center', 'Бизнес-центр', {
        level: 4,
        cost: 3000,
        workers: 600,
        incomePerMinute: 150,
        collectDelayMinutes: 4
    }),
    economicBuilding(civicClinicSmallDefinition, 'civic_school', 'Школа', {
        level: 2,
        cost: 300,
        capacity: 200
    }),
    economicBuilding(civicClinicSmallDefinition, 'civic_hospital', 'Больница', {
        level: 3,
        cost: 750,
        capacity: 500
    }),
    economicBuilding(civicClinicSmallDefinition, 'civic_city_center', 'Городской центр', {
        level: 4,
        cost: 1800,
        capacity: 1200
    })
];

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
