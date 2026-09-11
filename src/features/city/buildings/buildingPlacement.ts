import {
    type GridCoordinate,
    getGridCoordinateKey,
    type IsometricGridConfig,
    isGridCellInsideBounds
} from '../grid/isometricGrid';
import type { BuildingDefinition, BuildingOrientation, PlacedBuilding } from './buildingTypes';

export type BuildingDefinitionsById = ReadonlyMap<string, BuildingDefinition>;

export type PlacementFailureReason = 'missing_definition' | 'out_of_bounds' | 'occupied';

export type PlacementValidationResult =
    | {
          readonly valid: true;
          readonly footprintCells: readonly GridCoordinate[];
      }
    | {
          readonly valid: false;
          readonly reason: PlacementFailureReason;
          readonly footprintCells: readonly GridCoordinate[];
          readonly blockingCell?: GridCoordinate;
          readonly blockingInstanceId?: string;
      };

type ValidateBuildingPlacementOptions = {
    readonly grid: IsometricGridConfig;
    readonly definition?: BuildingDefinition;
    readonly origin: GridCoordinate;
    readonly placedBuildings: readonly PlacedBuilding[];
    readonly definitionsById: BuildingDefinitionsById;
    readonly ignoredInstanceId?: string;
    readonly blockedCells?: readonly GridCoordinate[];
};

type CreatePlacedBuildingOptions = {
    readonly instanceId: string;
    readonly definitionId: string;
    readonly origin: GridCoordinate;
    readonly orientation?: BuildingOrientation;
};

export const getBuildingFootprintCells = (
    definition: Pick<BuildingDefinition, 'footprint'>,
    origin: GridCoordinate
): GridCoordinate[] =>
    definition.footprint.map((cell) => ({
        x: origin.x + cell.x,
        y: origin.y + cell.y
    }));

export const getOccupiedCellsForBuildings = (
    placedBuildings: readonly PlacedBuilding[],
    definitionsById: BuildingDefinitionsById
): GridCoordinate[] => {
    const occupiedCells = new Map<string, GridCoordinate>();

    for (const placedBuilding of placedBuildings) {
        const definition = definitionsById.get(placedBuilding.definitionId);

        if (!definition) {
            continue;
        }

        for (const cell of getBuildingFootprintCells(definition, placedBuilding.origin)) {
            occupiedCells.set(getGridCoordinateKey(cell), cell);
        }
    }

    return [...occupiedCells.values()];
};

export const validateBuildingPlacement = (
    options: ValidateBuildingPlacementOptions
): PlacementValidationResult => createBuildingPlacementValidator(options)(options.origin);

// Reuse this snapshot only while the buildings and blocked cells remain unchanged.
export const createBuildingPlacementValidator = (
    options: Omit<ValidateBuildingPlacementOptions, 'origin'>
): ((origin: GridCoordinate) => PlacementValidationResult) => {
    const {
        definition,
        grid,
        placedBuildings,
        definitionsById,
        ignoredInstanceId,
        blockedCells = []
    } = options;

    const occupiedCells = new Map<string, string | undefined>();

    for (const placedBuilding of placedBuildings) {
        if (placedBuilding.instanceId === ignoredInstanceId) {
            continue;
        }

        const placedDefinition = definitionsById.get(placedBuilding.definitionId);

        if (!placedDefinition) {
            continue;
        }

        for (const cell of getBuildingFootprintCells(placedDefinition, placedBuilding.origin)) {
            occupiedCells.set(getGridCoordinateKey(cell), placedBuilding.instanceId);
        }
    }

    for (const cell of blockedCells) {
        occupiedCells.set(getGridCoordinateKey(cell), undefined);
    }

    return (origin) => {
        if (!definition) {
            return {
                valid: false,
                reason: 'missing_definition',
                footprintCells: []
            };
        }

        const footprintCells = getBuildingFootprintCells(definition, origin);
        const outOfBoundsCell = footprintCells.find((cell) => !isGridCellInsideBounds(grid, cell));

        if (outOfBoundsCell) {
            return {
                valid: false,
                reason: 'out_of_bounds',
                footprintCells,
                blockingCell: outOfBoundsCell
            };
        }

        const blockedCell = footprintCells.find((cell) =>
            occupiedCells.has(getGridCoordinateKey(cell))
        );

        if (blockedCell) {
            return {
                valid: false,
                reason: 'occupied',
                footprintCells,
                blockingCell: blockedCell,
                blockingInstanceId: occupiedCells.get(getGridCoordinateKey(blockedCell))
            };
        }

        return {
            valid: true,
            footprintCells
        };
    };
};

export const createPlacedBuilding = (options: CreatePlacedBuildingOptions): PlacedBuilding => ({
    instanceId: options.instanceId,
    definitionId: options.definitionId,
    origin: {
        x: options.origin.x,
        y: options.origin.y
    },
    orientation: options.orientation ?? 0
});
