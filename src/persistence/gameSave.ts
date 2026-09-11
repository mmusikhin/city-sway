import {
    buildingDefinitionsById,
    getCurrentBuildingDefinitionId
} from '../features/city/buildings/buildingContent';
import {
    type BuildingDefinitionsById,
    getOccupiedCellsForBuildings,
    validateBuildingPlacement
} from '../features/city/buildings/buildingPlacement';
import type { BuildingOrientation, PlacedBuilding } from '../features/city/buildings/buildingTypes';
import {
    cityGridConfig,
    cityGridSubdivision,
    type GridCoordinate,
    getGridCoordinateKey,
    isGridCellInsideBounds
} from '../features/city/grid/isometricGrid';
import { clonePlacedRoads } from '../features/city/roads/roadEditing';
import type { PlacedRoad } from '../features/city/roads/roadTypes';
import { type CityEconomy, createInitialEconomy } from '../features/city/simulation/cityEconomy';
import {
    type CityState,
    cloneCityState,
    createInitialCityState,
    getMinimumNextBuildingIndex
} from '../features/city/state/cityState';

export const currentSaveVersion = 4;

export type GameState = {
    readonly city: CityState;
};

export type GameSaveData = {
    readonly saveVersion: typeof currentSaveVersion;
    readonly city: CityState;
};

export type LoadGameStateFailureReason =
    | 'invalid_json'
    | 'invalid_shape'
    | 'unsupported_save_version';

export type LoadGameStateResult =
    | {
          readonly status: 'loaded';
          readonly state: GameState;
          readonly migrated: boolean;
      }
    | {
          readonly status: 'missing';
      }
    | {
          readonly status: 'invalid';
          readonly reason: LoadGameStateFailureReason;
      };

type MigrationResult =
    | {
          readonly status: 'migrated';
          readonly saveData: unknown;
          readonly migrated: boolean;
      }
    | {
          readonly status: 'invalid';
          readonly reason: LoadGameStateFailureReason;
      };

export const createInitialGameState = (): GameState => ({
    city: createInitialCityState()
});

export const createGameSaveData = (state: GameState): GameSaveData => ({
    saveVersion: currentSaveVersion,
    city: cloneCityState(state.city)
});

export const serializeGameState = (state: GameState) => JSON.stringify(createGameSaveData(state));

export const loadGameStateFromSerializedSave = (
    serializedSave: string | null | undefined
): LoadGameStateResult => {
    if (!serializedSave) {
        return { status: 'missing' };
    }

    let rawSave: unknown;

    try {
        rawSave = JSON.parse(serializedSave);
    } catch {
        return {
            status: 'invalid',
            reason: 'invalid_json'
        };
    }

    return loadGameStateFromRawSave(rawSave);
};

export const loadGameStateFromRawSave = (rawSave: unknown): LoadGameStateResult => {
    const migration = migrateGameSaveData(rawSave);

    if (migration.status === 'invalid') {
        return migration;
    }

    const saveData = parseCurrentGameSaveData(migration.saveData);

    if (!saveData) {
        return {
            status: 'invalid',
            reason: 'invalid_shape'
        };
    }

    return {
        status: 'loaded',
        state: {
            city: cloneCityState(saveData.city)
        },
        migrated: migration.migrated
    };
};

const migrateGameSaveData = (rawSave: unknown): MigrationResult => {
    if (!isRecord(rawSave)) {
        return {
            status: 'invalid',
            reason: 'invalid_shape'
        };
    }

    let saveData: Record<string, unknown> = rawSave;
    let migrated = false;

    if (saveData.saveVersion === 1) {
        saveData = migrateVersion1To2(saveData);
        migrated = true;
    }

    if (saveData.saveVersion === 2) {
        saveData = migrateVersion2To3(saveData);
        migrated = true;
    }

    if (saveData.saveVersion === 3) {
        saveData = {
            ...saveData,
            saveVersion: 4,
            city: isRecord(saveData.city)
                ? { ...saveData.city, economy: createInitialEconomy() }
                : saveData.city
        };
        migrated = true;
    }

    if (saveData.saveVersion !== currentSaveVersion) {
        return {
            status: 'invalid',
            reason:
                typeof saveData.saveVersion === 'number'
                    ? 'unsupported_save_version'
                    : 'invalid_shape'
        };
    }

    return {
        status: 'migrated',
        saveData,
        migrated
    };
};

const migrateVersion1To2 = (saveData: Record<string, unknown>): Record<string, unknown> => ({
    ...saveData,
    saveVersion: 2,
    city: isRecord(saveData.city)
        ? {
              ...saveData.city,
              placedRoads: []
          }
        : saveData.city
});

const migrateVersion2To3 = (saveData: Record<string, unknown>): Record<string, unknown> => ({
    ...saveData,
    saveVersion: 3,
    city: migrateLegacyCityGridCoordinates(saveData.city)
});

const migrateLegacyCityGridCoordinates = (value: unknown): unknown => {
    if (!isRecord(value)) {
        return value;
    }

    return {
        ...value,
        placedBuildings: Array.isArray(value.placedBuildings)
            ? value.placedBuildings.map(migrateLegacyPlacedBuildingGridCoordinates)
            : value.placedBuildings,
        placedRoads: Array.isArray(value.placedRoads)
            ? value.placedRoads.map(migrateLegacyGridCoordinate)
            : value.placedRoads
    };
};

const migrateLegacyPlacedBuildingGridCoordinates = (value: unknown): unknown => {
    if (!isRecord(value) || !isRecord(value.origin)) {
        return value;
    }

    return {
        ...value,
        origin: migrateLegacyGridCoordinate(value.origin)
    };
};

const migrateLegacyGridCoordinate = (value: unknown): unknown => {
    if (!isRecord(value)) {
        return value;
    }

    const { x, y } = value;

    return typeof x === 'number' && typeof y === 'number'
        ? {
              ...value,
              x: x * cityGridSubdivision,
              y: y * cityGridSubdivision
          }
        : value;
};

const parseCurrentGameSaveData = (value: unknown): GameSaveData | undefined => {
    if (!isRecord(value) || value.saveVersion !== currentSaveVersion) {
        return undefined;
    }

    const city = parseCityState(value.city, buildingDefinitionsById);

    return city
        ? {
              saveVersion: currentSaveVersion,
              city
          }
        : undefined;
};

const parseCityState = (
    value: unknown,
    definitionsById: BuildingDefinitionsById
): CityState | undefined => {
    if (
        !isRecord(value) ||
        !Array.isArray(value.placedBuildings) ||
        !Array.isArray(value.placedRoads)
    ) {
        return undefined;
    }

    const nextBuildingIndex = value.nextBuildingIndex;

    if (
        typeof nextBuildingIndex !== 'number' ||
        !Number.isInteger(nextBuildingIndex) ||
        nextBuildingIndex < 1
    ) {
        return undefined;
    }

    const placedBuildings: PlacedBuilding[] = [];
    const instanceIds = new Set<string>();

    for (const item of value.placedBuildings) {
        const placedBuilding = parsePlacedBuilding(item);

        if (!placedBuilding || instanceIds.has(placedBuilding.instanceId)) {
            return undefined;
        }

        const validation = validateBuildingPlacement({
            grid: cityGridConfig,
            definition: definitionsById.get(placedBuilding.definitionId),
            origin: placedBuilding.origin,
            placedBuildings,
            definitionsById
        });

        if (!validation.valid) {
            return undefined;
        }

        instanceIds.add(placedBuilding.instanceId);
        placedBuildings.push(placedBuilding);
    }

    if (nextBuildingIndex < getMinimumNextBuildingIndex(placedBuildings)) {
        return undefined;
    }

    const placedRoads = parsePlacedRoads(
        value.placedRoads,
        getOccupiedCellsForBuildings(placedBuildings, definitionsById)
    );

    if (!placedRoads) {
        return undefined;
    }

    const economy = parseEconomy(value.economy, placedBuildings, definitionsById);
    if (!economy) return undefined;

    return { placedBuildings, placedRoads, nextBuildingIndex, economy };
};

const parsePlacedBuilding = (value: unknown): PlacedBuilding | undefined => {
    if (!isRecord(value) || !isRecord(value.origin)) {
        return undefined;
    }

    const { definitionId, instanceId, orientation, origin, quality } = value;
    const { x, y } = origin;

    if (
        typeof instanceId !== 'string' ||
        instanceId.length === 0 ||
        typeof definitionId !== 'string' ||
        definitionId.length === 0 ||
        !isBuildingOrientation(orientation) ||
        (quality !== undefined && quality !== 1 && quality !== 2 && quality !== 3) ||
        typeof x !== 'number' ||
        typeof y !== 'number' ||
        !Number.isInteger(x) ||
        !Number.isInteger(y)
    ) {
        return undefined;
    }

    return {
        instanceId,
        ...(quality === undefined ? {} : { quality }),
        definitionId: getCurrentBuildingDefinitionId(definitionId),
        origin: {
            x,
            y
        },
        orientation
    };
};

const parsePlacedRoads = (
    value: readonly unknown[],
    blockedCells: readonly GridCoordinate[]
): PlacedRoad[] | undefined => {
    const roads: PlacedRoad[] = [];
    const roadCellKeys = new Set<string>();
    const blockedCellKeys = new Set(blockedCells.map((cell) => getGridCoordinateKey(cell)));

    for (const item of value) {
        const road = parsePlacedRoad(item);

        if (!road) {
            return undefined;
        }

        const roadCellKey = getGridCoordinateKey(road);

        if (roadCellKeys.has(roadCellKey) || blockedCellKeys.has(roadCellKey)) {
            return undefined;
        }

        roadCellKeys.add(roadCellKey);
        roads.push(road);
    }

    return clonePlacedRoads(roads);
};

const parsePlacedRoad = (value: unknown): PlacedRoad | undefined => {
    if (!isRecord(value)) {
        return undefined;
    }

    const { x, y } = value;

    if (
        typeof x !== 'number' ||
        typeof y !== 'number' ||
        !Number.isInteger(x) ||
        !Number.isInteger(y)
    ) {
        return undefined;
    }

    const road = { x, y };

    return isGridCellInsideBounds(cityGridConfig, road) ? road : undefined;
};

const isBuildingOrientation = (value: unknown): value is BuildingOrientation =>
    value === 0 || value === 1 || value === 2 || value === 3;

const isNonnegativeNumber = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0;

const parseEconomy = (
    value: unknown,
    buildings: readonly PlacedBuilding[],
    definitions: BuildingDefinitionsById
): CityEconomy | undefined => {
    if (
        !isRecord(value) ||
        !isNonnegativeNumber(value.coins) ||
        !isNonnegativeNumber(value.populationRecord) ||
        (value.updatedAt !== null && !isNonnegativeNumber(value.updatedAt)) ||
        !Array.isArray(value.businesses)
    )
        return undefined;
    const businessIds = new Set(
        buildings
            .filter((b) => definitions.get(b.definitionId)?.category === 'business')
            .map((b) => b.instanceId)
    );
    const businesses: CityEconomy['businesses'][number][] = [];
    const seen = new Set<string>();
    for (const item of value.businesses) {
        if (
            !isRecord(item) ||
            typeof item.instanceId !== 'string' ||
            !businessIds.has(item.instanceId) ||
            seen.has(item.instanceId) ||
            !isNonnegativeNumber(item.coins) ||
            !isNonnegativeNumber(item.collectionStartedAt) ||
            value.updatedAt === null ||
            item.collectionStartedAt > value.updatedAt
        )
            return undefined;
        seen.add(item.instanceId);
        businesses.push({
            instanceId: item.instanceId,
            coins: item.coins,
            collectionStartedAt: item.collectionStartedAt
        });
    }
    if (value.updatedAt !== null && seen.size !== businessIds.size) return undefined;
    return {
        coins: value.coins,
        populationRecord: value.populationRecord,
        updatedAt: value.updatedAt,
        businesses
    };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
