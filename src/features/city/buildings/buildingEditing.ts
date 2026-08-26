import type { GridCoordinate, IsometricGridConfig } from '../grid/isometricGrid';
import {
    getBuildingFootprintCells,
    type PlacementValidationResult,
    validateBuildingPlacement
} from './buildingPlacement';
import type { BuildingDefinition, BuildingOrientation, PlacedBuilding } from './buildingTypes';

type BuildingDefinitionsById = ReadonlyMap<string, BuildingDefinition>;

type MovePlacedBuildingOptions = {
    readonly grid: IsometricGridConfig;
    readonly placedBuildings: readonly PlacedBuilding[];
    readonly definitionsById: BuildingDefinitionsById;
    readonly instanceId: string;
    readonly origin: GridCoordinate;
    readonly blockedCells?: readonly GridCoordinate[];
};

export type MovePlacedBuildingResult =
    | {
          readonly moved: true;
          readonly placedBuildings: readonly PlacedBuilding[];
      }
    | {
          readonly moved: false;
          readonly reason: 'not_found' | 'invalid_placement';
          readonly validation?: PlacementValidationResult;
      };

export const findPlacedBuildingAtCell = (
    placedBuildings: readonly PlacedBuilding[],
    definitionsById: BuildingDefinitionsById,
    cell: GridCoordinate
): PlacedBuilding | undefined => {
    for (let index = placedBuildings.length - 1; index >= 0; index -= 1) {
        const placedBuilding = placedBuildings[index];
        const definition = definitionsById.get(placedBuilding.definitionId);

        if (!definition) {
            continue;
        }

        const footprintCells = getBuildingFootprintCells(definition, placedBuilding.origin);
        const containsCell = footprintCells.some(
            (footprintCell) => footprintCell.x === cell.x && footprintCell.y === cell.y
        );

        if (containsCell) {
            return placedBuilding;
        }
    }

    return undefined;
};

export const getNextBuildingOrientation = (orientation: BuildingOrientation): BuildingOrientation =>
    ((orientation + 1) % 4) as BuildingOrientation;

export const movePlacedBuilding = (
    options: MovePlacedBuildingOptions
): MovePlacedBuildingResult => {
    const { grid, placedBuildings, definitionsById, instanceId, origin, blockedCells } = options;
    const placedBuilding = placedBuildings.find((building) => building.instanceId === instanceId);

    if (!placedBuilding) {
        return {
            moved: false,
            reason: 'not_found'
        };
    }

    const definition = definitionsById.get(placedBuilding.definitionId);
    const validation = validateBuildingPlacement({
        grid,
        definition,
        origin,
        placedBuildings,
        definitionsById,
        ignoredInstanceId: instanceId,
        blockedCells
    });

    if (!validation.valid) {
        return {
            moved: false,
            reason: 'invalid_placement',
            validation
        };
    }

    return {
        moved: true,
        placedBuildings: movePlacedBuildingDraft(placedBuildings, instanceId, origin)
    };
};

export const movePlacedBuildingDraft = (
    placedBuildings: readonly PlacedBuilding[],
    instanceId: string,
    origin: GridCoordinate
): readonly PlacedBuilding[] =>
    placedBuildings.map((building) =>
        building.instanceId === instanceId
            ? {
                  ...building,
                  origin: {
                      x: origin.x,
                      y: origin.y
                  }
              }
            : building
    );

export const rotatePlacedBuilding = (
    placedBuildings: readonly PlacedBuilding[],
    instanceId: string
): readonly PlacedBuilding[] =>
    placedBuildings.map((building) =>
        building.instanceId === instanceId
            ? {
                  ...building,
                  orientation: getNextBuildingOrientation(building.orientation)
              }
            : building
    );

export const deletePlacedBuilding = (
    placedBuildings: readonly PlacedBuilding[],
    instanceId: string
): readonly PlacedBuilding[] =>
    placedBuildings.filter((building) => building.instanceId !== instanceId);
