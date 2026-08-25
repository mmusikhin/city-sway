import { buildingDefinitionsById } from '../features/city/buildings/buildingContent';
import {
    type BuildingDefinitionsById,
    validateBuildingPlacement
} from '../features/city/buildings/buildingPlacement';
import type { BuildingOrientation, PlacedBuilding } from '../features/city/buildings/buildingTypes';
import { cityGridConfig } from '../features/city/grid/isometricGrid';
import {
    type CityState,
    cloneCityState,
    createInitialCityState,
    getMinimumNextBuildingIndex
} from '../features/city/state/cityState';

export const currentSaveVersion = 1;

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

    if (rawSave.saveVersion !== currentSaveVersion) {
        return {
            status: 'invalid',
            reason:
                typeof rawSave.saveVersion === 'number'
                    ? 'unsupported_save_version'
                    : 'invalid_shape'
        };
    }

    return {
        status: 'migrated',
        saveData: rawSave,
        migrated: false
    };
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
    if (!isRecord(value) || !Array.isArray(value.placedBuildings)) {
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

    return {
        placedBuildings,
        nextBuildingIndex
    };
};

const parsePlacedBuilding = (value: unknown): PlacedBuilding | undefined => {
    if (!isRecord(value) || !isRecord(value.origin)) {
        return undefined;
    }

    const { definitionId, instanceId, orientation, origin } = value;
    const { x, y } = origin;

    if (
        typeof instanceId !== 'string' ||
        instanceId.length === 0 ||
        typeof definitionId !== 'string' ||
        definitionId.length === 0 ||
        !isBuildingOrientation(orientation) ||
        typeof x !== 'number' ||
        typeof y !== 'number' ||
        !Number.isInteger(x) ||
        !Number.isInteger(y)
    ) {
        return undefined;
    }

    return {
        instanceId,
        definitionId,
        origin: {
            x,
            y
        },
        orientation
    };
};

const isBuildingOrientation = (value: unknown): value is BuildingOrientation =>
    value === 0 || value === 1 || value === 2 || value === 3;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
