import {
    getGridCoordinateKey,
    type GridCoordinate,
    type IsometricGridConfig,
    isGridCellInsideBounds
} from '../grid/isometricGrid';
import type { PlacedRoad } from './roadTypes';

type EditRoadOptions = {
    readonly grid: IsometricGridConfig;
    readonly roads: readonly PlacedRoad[];
    readonly cell: GridCoordinate;
    readonly blockedCells?: readonly GridCoordinate[];
};

export type EditRoadResult =
    | {
          readonly changed: true;
          readonly roads: readonly PlacedRoad[];
      }
    | {
          readonly changed: false;
      };

export const clonePlacedRoads = (roads: readonly PlacedRoad[]): PlacedRoad[] =>
    roads.map((road) => ({ x: road.x, y: road.y }));

export const getRoadCellKeySet = (roads: readonly PlacedRoad[]) =>
    new Set(roads.map((road) => getGridCoordinateKey(road)));

export const isRoadAtCell = (roads: readonly PlacedRoad[], cell: GridCoordinate) =>
    getRoadCellKeySet(roads).has(getGridCoordinateKey(cell));

export const addRoad = (options: EditRoadOptions): EditRoadResult => {
    const { grid, roads, cell, blockedCells = [] } = options;
    const cellKey = getGridCoordinateKey(cell);

    if (
        !isGridCellInsideBounds(grid, cell) ||
        getRoadCellKeySet(roads).has(cellKey) ||
        blockedCells.some((blockedCell) => getGridCoordinateKey(blockedCell) === cellKey)
    ) {
        return { changed: false };
    }

    return {
        changed: true,
        roads: sortRoads([...clonePlacedRoads(roads), { x: cell.x, y: cell.y }])
    };
};

export const removeRoad = (options: EditRoadOptions): EditRoadResult => {
    const { roads, cell } = options;
    const cellKey = getGridCoordinateKey(cell);

    if (!getRoadCellKeySet(roads).has(cellKey)) {
        return { changed: false };
    }

    return {
        changed: true,
        roads: clonePlacedRoads(roads).filter((road) => getGridCoordinateKey(road) !== cellKey)
    };
};

const sortRoads = (roads: readonly PlacedRoad[]): PlacedRoad[] =>
    clonePlacedRoads(roads).sort((first, second) => first.y - second.y || first.x - second.x);
