import type { GameObjects } from 'phaser';
import {
    type GridCoordinate,
    getTileCorners,
    type IsometricGridConfig,
    isGridCellInsideBounds,
    type ScreenCoordinate,
    type TileCorners
} from './isometricGrid';

const baseFillColors = [0x6fae68, 0x75b86e] as const;

type DrawDebugGridOptions = {
    readonly grid: IsometricGridConfig;
    readonly origin: ScreenCoordinate;
    readonly occupiedCells?: readonly GridCoordinate[];
    readonly selectedCells?: readonly GridCoordinate[];
    readonly highlightedCell?: GridCoordinate;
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

export const drawIsometricDebugGrid = (
    graphics: GameObjects.Graphics,
    options: DrawDebugGridOptions
) => {
    const { grid, origin, highlightedCell, occupiedCells = [], selectedCells = [] } = options;

    graphics.clear();

    for (let y = 0; y < grid.rows; y += 1) {
        for (let x = 0; x < grid.columns; x += 1) {
            const corners = getTileCorners(grid, { x, y }, origin);

            graphics.fillStyle(baseFillColors[(x + y) % baseFillColors.length], 0.82);
            drawDiamond(graphics, corners);
            graphics.lineStyle(1, 0x3f7f5a, 0.72);
            strokeDiamond(graphics, corners);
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

    if (highlightedCell && isGridCellInsideBounds(grid, highlightedCell)) {
        const corners = getTileCorners(grid, highlightedCell, origin);

        graphics.fillStyle(0xf4d35e, 0.34);
        drawDiamond(graphics, corners);
        graphics.lineStyle(3, 0xffffff, 0.95);
        strokeDiamond(graphics, corners);
    }
};
