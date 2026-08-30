import type { GameObjects } from 'phaser';
import {
    type GridCoordinate,
    getTileCorners,
    gridToScreen,
    type IsometricGridConfig,
    isGridCellInsideBounds,
    type ScreenBounds,
    type ScreenCoordinate,
    screenToGrid,
    type TileCorners
} from './isometricGrid';

const playableFillColors = [0x6fae68, 0x75b86e] as const;
const playableGroundColor = 0x69aa63;
const playableGridLineColor = 0x3f7f5a;
const playableGridBoundaryColor = 0x2f6c43;
export const debugGridGroundColor = 0x4f8f58;
export const debugGridDepth = -100_000;

export type GridCellRange = {
    readonly minX: number;
    readonly maxX: number;
    readonly minY: number;
    readonly maxY: number;
};

type DrawDebugGridOptions = {
    readonly grid: IsometricGridConfig;
    readonly origin: ScreenCoordinate;
    readonly occupiedCells?: readonly GridCoordinate[];
    readonly selectedCells?: readonly GridCoordinate[];
    readonly visualBounds?: ScreenBounds;
    readonly visibleCellRange?: GridCellRange;
    readonly visualMarginCells?: number;
};

const drawDiamond = (graphics: GameObjects.Graphics, corners: TileCorners) => {
    graphics.fillTriangle(
        corners.top.x,
        corners.top.y,
        corners.right.x,
        corners.right.y,
        corners.bottom.x,
        corners.bottom.y
    );
    graphics.fillTriangle(
        corners.top.x,
        corners.top.y,
        corners.bottom.x,
        corners.bottom.y,
        corners.left.x,
        corners.left.y
    );
};

const strokeDiamond = (graphics: GameObjects.Graphics, corners: TileCorners) => {
    graphics.lineBetween(corners.top.x, corners.top.y, corners.right.x, corners.right.y);
    graphics.lineBetween(corners.right.x, corners.right.y, corners.bottom.x, corners.bottom.y);
    graphics.lineBetween(corners.bottom.x, corners.bottom.y, corners.left.x, corners.left.y);
    graphics.lineBetween(corners.left.x, corners.left.y, corners.top.x, corners.top.y);
};

const getPlayableFillColor = (coordinate: GridCoordinate) =>
    playableFillColors[Math.abs(coordinate.x + coordinate.y) % playableFillColors.length];

export const getVisibleGridCellRange = (
    grid: IsometricGridConfig,
    origin: ScreenCoordinate,
    bounds: ScreenBounds,
    visualMarginCells: number
): GridCellRange => {
    const boundsCorners = [
        { x: bounds.left, y: bounds.top },
        { x: bounds.right, y: bounds.top },
        { x: bounds.right, y: bounds.bottom },
        { x: bounds.left, y: bounds.bottom }
    ];
    const gridCorners = boundsCorners.map((corner) => screenToGrid(grid, corner, origin));

    return {
        minX: clamp(
            Math.floor(Math.min(...gridCorners.map((corner) => corner.x))) - visualMarginCells,
            0,
            grid.columns
        ),
        maxX: clamp(
            Math.ceil(Math.max(...gridCorners.map((corner) => corner.x))) + visualMarginCells,
            0,
            grid.columns
        ),
        minY: clamp(
            Math.floor(Math.min(...gridCorners.map((corner) => corner.y))) - visualMarginCells,
            0,
            grid.rows
        ),
        maxY: clamp(
            Math.ceil(Math.max(...gridCorners.map((corner) => corner.y))) + visualMarginCells,
            0,
            grid.rows
        )
    };
};

const drawPlayableGround = (
    graphics: GameObjects.Graphics,
    grid: IsometricGridConfig,
    origin: ScreenCoordinate
) => {
    const top = gridToScreen(grid, { x: 0, y: 0 }, origin);
    const right = gridToScreen(grid, { x: grid.columns, y: 0 }, origin);
    const bottom = gridToScreen(grid, { x: grid.columns, y: grid.rows }, origin);
    const left = gridToScreen(grid, { x: 0, y: grid.rows }, origin);

    graphics.fillStyle(playableGroundColor, 1);
    graphics.beginPath();
    graphics.moveTo(top.x, top.y);
    graphics.lineTo(right.x, right.y);
    graphics.lineTo(bottom.x, bottom.y);
    graphics.lineTo(left.x, left.y);
    graphics.closePath();
    graphics.fillPath();

    graphics.lineStyle(2, playableGridBoundaryColor, 0.9);
    graphics.strokePath();
};

const drawVisibleGridLines = (
    graphics: GameObjects.Graphics,
    grid: IsometricGridConfig,
    origin: ScreenCoordinate,
    range: GridCellRange
) => {
    if (range.minX === range.maxX || range.minY === range.maxY) {
        return;
    }

    graphics.lineStyle(1, playableGridLineColor, 0.64);

    for (let x = range.minX; x <= range.maxX; x += 1) {
        const start = gridToScreen(grid, { x, y: range.minY }, origin);
        const end = gridToScreen(grid, { x, y: range.maxY }, origin);

        graphics.lineBetween(start.x, start.y, end.x, end.y);
    }

    for (let y = range.minY; y <= range.maxY; y += 1) {
        const start = gridToScreen(grid, { x: range.minX, y }, origin);
        const end = gridToScreen(grid, { x: range.maxX, y }, origin);

        graphics.lineBetween(start.x, start.y, end.x, end.y);
    }
};

export const drawIsometricDebugGrid = (
    graphics: GameObjects.Graphics,
    options: DrawDebugGridOptions
) => {
    const {
        grid,
        origin,
        occupiedCells = [],
        selectedCells = [],
        visualBounds,
        visibleCellRange,
        visualMarginCells = 0
    } = options;
    const cellRange =
        visibleCellRange ??
        (visualBounds
            ? getVisibleGridCellRange(grid, origin, visualBounds, visualMarginCells)
            : {
                  minX: 0,
                  maxX: grid.columns,
                  minY: 0,
                  maxY: grid.rows
              });

    graphics.clear();
    drawPlayableGround(graphics, grid, origin);
    drawVisibleGridLines(graphics, grid, origin, cellRange);

    for (const occupiedCell of occupiedCells) {
        if (!isDrawableCell(grid, occupiedCell, cellRange)) {
            continue;
        }

        const corners = getTileCorners(grid, occupiedCell, origin);

        graphics.fillStyle(getPlayableFillColor(occupiedCell), 0.3);
        drawDiamond(graphics, corners);
        graphics.lineStyle(2, 0x1c4e73, 0.86);
        strokeDiamond(graphics, corners);
    }

    for (const selectedCell of selectedCells) {
        if (!isDrawableCell(grid, selectedCell, cellRange)) {
            continue;
        }

        const corners = getTileCorners(grid, selectedCell, origin);

        graphics.fillStyle(0xffffff, 0.18);
        drawDiamond(graphics, corners);
        graphics.lineStyle(4, 0xffffff, 0.95);
        strokeDiamond(graphics, corners);
    }
};

const isDrawableCell = (grid: IsometricGridConfig, cell: GridCoordinate, range: GridCellRange) =>
    isGridCellInsideBounds(grid, cell) &&
    cell.x >= range.minX &&
    cell.x < range.maxX &&
    cell.y >= range.minY &&
    cell.y < range.maxY;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
