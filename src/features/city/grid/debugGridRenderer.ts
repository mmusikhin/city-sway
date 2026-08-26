import type { GameObjects } from 'phaser';
import {
    type GridCoordinate,
    getTileCorners,
    gridToScreen,
    type IsometricGridConfig,
    isGridCellInsideBounds,
    type ScreenCoordinate,
    type ScreenBounds,
    screenToGrid,
    type TileCorners
} from './isometricGrid';

const playableFillColors = [0x6fae68, 0x75b86e] as const;
const playableGridLineColor = 0x3f7f5a;
const nonPlayableGridLineColor = 0x356b43;
export const debugGridGroundColor = 0x4f8f58;
export const debugGridDepth = -100_000;

type DrawDebugGridOptions = {
    readonly grid: IsometricGridConfig;
    readonly origin: ScreenCoordinate;
    readonly occupiedCells?: readonly GridCoordinate[];
    readonly selectedCells?: readonly GridCoordinate[];
    readonly visualBounds?: ScreenBounds;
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

const drawContinuousGrid = (
    graphics: GameObjects.Graphics,
    grid: IsometricGridConfig,
    origin: ScreenCoordinate,
    bounds: ScreenBounds,
    visualMarginCells: number
) => {
    const boundsCorners = [
        { x: bounds.left, y: bounds.top },
        { x: bounds.right, y: bounds.top },
        { x: bounds.right, y: bounds.bottom },
        { x: bounds.left, y: bounds.bottom }
    ];
    const gridCorners = boundsCorners.map((corner) => screenToGrid(grid, corner, origin));
    const minX = Math.floor(Math.min(...gridCorners.map((corner) => corner.x))) - visualMarginCells;
    const maxX = Math.ceil(Math.max(...gridCorners.map((corner) => corner.x))) + visualMarginCells;
    const minY = Math.floor(Math.min(...gridCorners.map((corner) => corner.y))) - visualMarginCells;
    const maxY = Math.ceil(Math.max(...gridCorners.map((corner) => corner.y))) + visualMarginCells;

    graphics.fillStyle(debugGridGroundColor, 1);
    graphics.fillRect(bounds.left, bounds.top, bounds.width, bounds.height);
    graphics.lineStyle(1, nonPlayableGridLineColor, 0.64);

    for (let x = minX; x <= maxX; x += 1) {
        const start = gridToScreen(grid, { x, y: minY }, origin);
        const end = gridToScreen(grid, { x, y: maxY }, origin);

        graphics.lineBetween(start.x, start.y, end.x, end.y);
    }

    for (let y = minY; y <= maxY; y += 1) {
        const start = gridToScreen(grid, { x: minX, y }, origin);
        const end = gridToScreen(grid, { x: maxX, y }, origin);

        graphics.lineBetween(start.x, start.y, end.x, end.y);
    }

    for (let y = 0; y < grid.rows; y += 1) {
        for (let x = 0; x < grid.columns; x += 1) {
            const coordinate = { x, y };
            const corners = getTileCorners(grid, coordinate, origin);

            graphics.fillStyle(getPlayableFillColor(coordinate), 0.82);
            drawDiamond(graphics, corners);
            graphics.lineStyle(1, playableGridLineColor, 0.72);
            strokeDiamond(graphics, corners);
        }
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
        visualMarginCells = 0
    } = options;

    graphics.clear();

    if (visualBounds) {
        drawContinuousGrid(graphics, grid, origin, visualBounds, visualMarginCells);
    } else {
        const gridMin = -visualMarginCells;
        const gridMaxX = grid.columns + visualMarginCells;
        const gridMaxY = grid.rows + visualMarginCells;

        for (let y = gridMin; y < gridMaxY; y += 1) {
            for (let x = gridMin; x < gridMaxX; x += 1) {
                const coordinate = { x, y };
                const corners = getTileCorners(grid, coordinate, origin);
                const isPlayableCell = isGridCellInsideBounds(grid, coordinate);

                graphics.fillStyle(
                    isPlayableCell ? getPlayableFillColor(coordinate) : debugGridGroundColor,
                    isPlayableCell ? 0.82 : 1
                );
                drawDiamond(graphics, corners);
                graphics.lineStyle(
                    1,
                    isPlayableCell ? playableGridLineColor : nonPlayableGridLineColor,
                    isPlayableCell ? 0.72 : 0.64
                );
                strokeDiamond(graphics, corners);
            }
        }
    }

    for (const occupiedCell of occupiedCells) {
        if (!isGridCellInsideBounds(grid, occupiedCell)) {
            continue;
        }

        const corners = getTileCorners(grid, occupiedCell, origin);

        graphics.fillStyle(0x3a6fa2, 0.3);
        drawDiamond(graphics, corners);
        graphics.lineStyle(2, 0x1c4e73, 0.86);
        strokeDiamond(graphics, corners);
    }

    for (const selectedCell of selectedCells) {
        if (!isGridCellInsideBounds(grid, selectedCell)) {
            continue;
        }

        const corners = getTileCorners(grid, selectedCell, origin);

        graphics.fillStyle(0xffffff, 0.18);
        drawDiamond(graphics, corners);
        graphics.lineStyle(4, 0xffffff, 0.95);
        strokeDiamond(graphics, corners);
    }

};
