import { describe, expect, it } from 'vitest';
import { getVisibleGridCellRange } from './debugGridRenderer';
import type { IsometricGridConfig } from './isometricGrid';

const testGrid = {
    columns: 4,
    rows: 3,
    tileWidth: 128,
    tileHeight: 91
} satisfies IsometricGridConfig;

describe('debug grid rendering bounds', () => {
    it('converts a world viewport into a small visible cell range', () => {
        expect(
            getVisibleGridCellRange(
                testGrid,
                { x: 100, y: 50 },
                {
                    left: 36,
                    top: 50,
                    right: 164,
                    bottom: 141,
                    width: 128,
                    height: 91
                },
                0
            )
        ).toEqual({
            minX: 0,
            maxX: 2,
            minY: 0,
            maxY: 2
        });
    });

    it('clamps the visible cell range to playable grid bounds', () => {
        expect(
            getVisibleGridCellRange(
                testGrid,
                { x: 100, y: 50 },
                {
                    left: -10_000,
                    top: -10_000,
                    right: -9_000,
                    bottom: -9_000,
                    width: 1_000,
                    height: 1_000
                },
                2
            )
        ).toEqual({
            minX: 0,
            maxX: 0,
            minY: 0,
            maxY: 0
        });
    });
});
