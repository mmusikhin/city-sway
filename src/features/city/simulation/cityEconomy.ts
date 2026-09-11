import { buildingDefinitionsById } from '../buildings/buildingContent';
import {
    type BuildingDefinitionsById,
    getBuildingFootprintCells
} from '../buildings/buildingPlacement';
import type { BuildingDefinition, PlacedBuilding } from '../buildings/buildingTypes';
import { getGridCoordinateKey } from '../grid/isometricGrid';
import type { CityState } from '../state/cityState';

export type BusinessCashbox = {
    readonly instanceId: string;
    readonly coins: number;
    readonly collectionStartedAt: number;
};

export type CityEconomy = {
    readonly coins: number;
    readonly populationRecord: number;
    // null means a new/migrated city has not started its clock yet.
    readonly updatedAt: number | null;
    readonly businesses: readonly BusinessCashbox[];
};

export const createInitialEconomy = (): CityEconomy => ({
    coins: 600,
    populationRecord: 0,
    updatedAt: null,
    businesses: []
});

export const cityLevels = [
    { level: 1, populationRecord: 0, towerSections: 10 },
    { level: 2, populationRecord: 60, towerSections: 15 },
    { level: 3, populationRecord: 200, towerSections: 20 },
    { level: 4, populationRecord: 600, towerSections: 25 }
] as const;

export const getCityLevel = (record: number) =>
    cityLevels.reduce(
        (level, entry) => (record >= entry.populationRecord ? entry.level : level),
        1
    );

export const getQualityEfficiency = (quality: 1 | 2 | 3 = 3) => ({ 1: 0.6, 2: 0.8, 3: 1 })[quality];

export const getCityStatistics = (
    city: CityState,
    definitions: BuildingDefinitionsById = buildingDefinitionsById
) => {
    const roads = new Set(city.placedRoads.map(getGridCoordinateKey));
    const buildings = city.placedBuildings.map((building) => {
        const definition = definitions.get(building.definitionId);
        const hasRoadAccess =
            !!definition &&
            getBuildingFootprintCells(definition, building.origin).some(
                ({ x, y }) =>
                    roads.has(getGridCoordinateKey({ x: x - 1, y })) ||
                    roads.has(getGridCoordinateKey({ x: x + 1, y })) ||
                    roads.has(getGridCoordinateKey({ x, y: y - 1 })) ||
                    roads.has(getGridCoordinateKey({ x, y: y + 1 }))
            );
        const efficiency = hasRoadAccess ? getQualityEfficiency(building.quality) : 0;
        return {
            instanceId: building.instanceId,
            hasRoadAccess,
            population: (definition?.economy?.population ?? 0) * efficiency,
            capacity: (definition?.economy?.capacity ?? 0) * efficiency,
            workers: (definition?.economy?.workers ?? 0) * efficiency,
            incomePerMinute: (definition?.economy?.incomePerMinute ?? 0) * efficiency,
            isBusiness: definition?.category === 'business',
            collectDelayMinutes: definition?.economy?.collectDelayMinutes ?? 0
        };
    });
    const potentialPopulation = buildings.reduce((sum, b) => sum + b.population, 0);
    const capacity = buildings.reduce((sum, b) => sum + b.capacity, 0);
    const population = Math.min(potentialPopulation, capacity);
    const populationRecord = Math.max(city.economy.populationRecord, population);
    const workers = buildings.reduce((sum, b) => sum + b.workers, 0);
    const utilization = workers > 0 ? Math.min(1, population / workers) : 0;
    const now = city.economy.updatedAt ?? 0;
    const cashboxes = new Map(city.economy.businesses.map((b) => [b.instanceId, b]));
    const buildingStatistics = buildings.map((b) => {
        const cashbox = cashboxes.get(b.instanceId);
        const incomePerMinute = b.incomePerMinute * utilization;
        return {
            ...b,
            incomePerMinute,
            cashboxCap: incomePerMinute * 240,
            storedCoins: cashbox?.coins ?? 0,
            canCollect:
                !!cashbox &&
                cashbox.coins > 0 &&
                now - cashbox.collectionStartedAt >= b.collectDelayMinutes * 60_000
        };
    });
    return {
        coins: city.economy.coins,
        population,
        potentialPopulation,
        capacity,
        populationRecord,
        level: getCityLevel(populationRecord),
        workers,
        utilization,
        incomePerMinute: buildingStatistics.reduce((sum, b) => sum + b.incomePerMinute, 0),
        buildings: buildingStatistics
    };
};

// Call before changing layout/quality, then once after the committed change.
export const advanceCityEconomy = (
    city: CityState,
    timestamp: number,
    definitions: BuildingDefinitionsById = buildingDefinitionsById
): CityState => {
    if (!Number.isFinite(timestamp) || timestamp < 0)
        throw new Error('Invalid simulation timestamp');
    const now = Math.max(timestamp, city.economy.updatedAt ?? timestamp);
    const elapsedMinutes = (now - (city.economy.updatedAt ?? now)) / 60_000;
    const statistics = getCityStatistics(city, definitions);
    const previous = new Map(city.economy.businesses.map((b) => [b.instanceId, b]));
    const businesses = statistics.buildings
        .filter((b) => b.isBusiness)
        .map((b) => {
            const cashbox = previous.get(b.instanceId);
            const stored = cashbox?.coins ?? 0;
            // Falling capacity/disconnection never destroys coins already earned.
            const earned = cashbox
                ? Math.min(Math.max(0, b.cashboxCap - stored), b.incomePerMinute * elapsedMinutes)
                : 0;
            return {
                instanceId: b.instanceId,
                coins: stored + earned,
                collectionStartedAt: cashbox?.collectionStartedAt ?? now
            };
        });
    return {
        ...city,
        economy: {
            ...city.economy,
            updatedAt: now,
            populationRecord: statistics.populationRecord,
            businesses
        }
    };
};

export const collectCityIncome = (
    city: CityState,
    timestamp: number,
    instanceId?: string
): { city: CityState; collected: number } => {
    const advanced = advanceCityEconomy(city, timestamp);
    const eligible = new Set(
        getCityStatistics(advanced)
            .buildings.filter(
                (b) => b.canCollect && (instanceId === undefined || b.instanceId === instanceId)
            )
            .map((b) => b.instanceId)
    );
    let collected = 0;
    const businesses = advanced.economy.businesses.map((b) => {
        if (!eligible.has(b.instanceId)) return b;
        collected += b.coins;
        return { ...b, coins: 0, collectionStartedAt: advanced.economy.updatedAt as number };
    });
    return {
        city: {
            ...advanced,
            economy: { ...advanced.economy, coins: advanced.economy.coins + collected, businesses }
        },
        collected
    };
};

export const canPurchaseBuilding = (city: CityState, definition: BuildingDefinition) =>
    !definition.economy ||
    (getCityStatistics(city).level >= definition.economy.level &&
        city.economy.coins >= definition.economy.cost);

// Placement validation belongs to the editor; charge only additions in a confirmed draft.
export const commitCityBuildings = (
    city: CityState,
    buildings: readonly PlacedBuilding[],
    timestamp: number
): CityState | undefined => {
    const advanced = advanceCityEconomy(city, timestamp);
    const owned = new Set(city.placedBuildings.map((b) => b.instanceId));
    let cost = 0;
    for (const building of buildings) {
        if (owned.has(building.instanceId)) continue;
        const definition = buildingDefinitionsById.get(building.definitionId);
        if (!definition || !canPurchaseBuilding(advanced, definition)) return undefined;
        cost += definition.economy?.cost ?? 0;
    }
    if (cost > advanced.economy.coins) return undefined;
    return advanceCityEconomy(
        {
            ...advanced,
            placedBuildings: buildings,
            economy: { ...advanced.economy, coins: advanced.economy.coins - cost }
        },
        timestamp
    );
};
