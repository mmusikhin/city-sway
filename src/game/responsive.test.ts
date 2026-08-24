import { describe, expect, it } from 'vitest';
import { getViewportLayout } from './responsive';

describe('getViewportLayout', () => {
    it('describes mobile portrait viewports', () => {
        expect(getViewportLayout(390, 844)).toEqual({
            width: 390,
            height: 844,
            centerX: 195,
            centerY: 422,
            shortSide: 390,
            longSide: 844,
            orientation: 'portrait',
            safeMargin: 16
        });
    });

    it('describes desktop landscape viewports', () => {
        expect(getViewportLayout(1280, 720)).toEqual({
            width: 1280,
            height: 720,
            centerX: 640,
            centerY: 360,
            shortSide: 720,
            longSide: 1280,
            orientation: 'landscape',
            safeMargin: 29
        });
    });

    it('keeps invalid measurements inside a usable minimum', () => {
        expect(getViewportLayout(0, -20)).toMatchObject({
            width: 1,
            height: 1,
            centerX: 0.5,
            centerY: 0.5,
            orientation: 'portrait',
            safeMargin: 12
        });
    });
});
