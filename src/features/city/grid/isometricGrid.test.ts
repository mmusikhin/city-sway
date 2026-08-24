import { describe, expect, it } from 'vitest';
import {
    getCenteredGridOrigin,
    getGridScreenBounds,
    getTileCenter,
    gridToScreen,
    type IsometricGridConfig,
    isGridCellInsideBounds,
    screenToGrid,
    screenToGridCell
} from './isometricGrid';

const testGrid = {
    columns: 4,
    rows: 3,
    tileWidth: 128,
    tileHeight: 64
} satisfies IsometricGridConfig;

describe('isometric grid projection', () => {
    it('projects logical grid coordinates into 2:1 isometric screen space', () => {
        const origin = { x: 100, y: 50 };

        expect(gridToScreen(testGrid, { x: 0, y: 0 }, origin)).toEqual({ x: 100, y: 50 });
        expect(gridToScreen(testGrid, { x: 1, y: 0 }, origin)).toEqual({ x: 164, y: 82 });
        expect(gridToScreen(testGrid, { x: 0, y: 1 }, origin)).toEqual({ x: 36, y: 82 });
        expect(gridToScreen(testGrid, { x: 2, y: 3 }, origin)).toEqual({ x: 36, y: 210 });
    });

    it('inverts projected tile top coordinates without losing logical coordinates', () => {
        const origin = { x: 300, y: 120 };
        const coordinate = { x: 3, y: 2 };
        const point = gridToScreen(testGrid, coordinate, origin);

        expect(screenToGrid(testGrid, point, origin).x).toBeCloseTo(coordinate.x);
        expect(screenToGrid(testGrid, point, origin).y).toBeCloseTo(coordinate.y);
    });

    it('finds the cell below a screen point inside a diamond tile', () => {
        const origin = { x: 240, y: 80 };
        const center = getTileCenter(testGrid, { x: 2, y: 1 }, origin);

        expect(screenToGridCell(testGrid, center, origin)).toEqual({ x: 2, y: 1 });
    });

    it('checks logical grid bounds without using screen pixels', () => {
        expect(isGridCellInsideBounds(testGrid, { x: 0, y: 0 })).toBe(true);
        expect(isGridCellInsideBounds(testGrid, { x: 3, y: 2 })).toBe(true);
        expect(isGridCellInsideBounds(testGrid, { x: -1, y: 0 })).toBe(false);
        expect(isGridCellInsideBounds(testGrid, { x: 4, y: 0 })).toBe(false);
        expect(isGridCellInsideBounds(testGrid, { x: 0, y: 3 })).toBe(false);
    });

    it('centers the full grid bounds around a requested screen point', () => {
        const requestedCenter = { x: 640, y: 360 };
        const origin = getCenteredGridOrigin(testGrid, requestedCenter);
        const bounds = getGridScreenBounds(testGrid, origin);

        expect(bounds.left + bounds.width / 2).toBeCloseTo(requestedCenter.x);
        expect(bounds.top + bounds.height / 2).toBeCloseTo(requestedCenter.y);
    });
});
