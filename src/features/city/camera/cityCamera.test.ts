import { describe, expect, it } from 'vitest';
import {
    type CityCameraConfig,
    type CityCameraState,
    clampZoom,
    getDistanceBetweenPoints,
    getViewportCenter,
    panCameraByViewportDelta,
    viewportToWorld,
    zoomCameraAroundViewportPoint,
    zoomCameraByFactorAtViewportCenter,
    zoomCameraByWheelDelta
} from './cityCamera';

const testViewport = {
    width: 800,
    height: 600
};

const testCamera = {
    scrollX: 100,
    scrollY: 200,
    zoom: 2
} satisfies CityCameraState;

const testConfig = {
    initialZoom: 1,
    minZoom: 0.5,
    maxZoom: 3,
    wheelZoomSensitivity: 0.001
} satisfies CityCameraConfig;

describe('city camera math', () => {
    it('clamps zoom to configured limits', () => {
        expect(clampZoom(0.1, testConfig)).toBe(0.5);
        expect(clampZoom(4, testConfig)).toBe(3);
        expect(clampZoom(1.5, testConfig)).toBe(1.5);
    });

    it('converts viewport points to world points with scroll and zoom', () => {
        expect(viewportToWorld(testCamera, testViewport, { x: 40, y: 80 })).toEqual({
            x: 320,
            y: 390
        });
        expect(viewportToWorld(testCamera, testViewport, getViewportCenter(testViewport))).toEqual({
            x: 500,
            y: 500
        });
    });

    it('pans so dragged content follows the pointer', () => {
        expect(panCameraByViewportDelta(testCamera, { x: 20, y: -40 })).toEqual({
            scrollX: 90,
            scrollY: 220,
            zoom: 2
        });
    });

    it('keeps the world point under the viewport point stable while zooming', () => {
        const viewportPoint = { x: 300, y: 160 };
        const worldBefore = viewportToWorld(testCamera, testViewport, viewportPoint);
        const nextCamera = zoomCameraAroundViewportPoint(
            testCamera,
            testViewport,
            viewportPoint,
            1,
            testConfig
        );

        expect(viewportToWorld(nextCamera, testViewport, viewportPoint).x).toBeCloseTo(
            worldBefore.x
        );
        expect(viewportToWorld(nextCamera, testViewport, viewportPoint).y).toBeCloseTo(
            worldBefore.y
        );
    });

    it('maps wheel direction to zoom in and out', () => {
        const zoomedIn = zoomCameraByWheelDelta(
            testCamera,
            testViewport,
            { x: 0, y: 0 },
            -100,
            testConfig
        );
        const zoomedOut = zoomCameraByWheelDelta(
            testCamera,
            testViewport,
            { x: 0, y: 0 },
            100,
            testConfig
        );

        expect(zoomedIn.zoom).toBeGreaterThan(testCamera.zoom);
        expect(zoomedOut.zoom).toBeLessThan(testCamera.zoom);
    });

    it('keeps the visible center stable for centered zoom', () => {
        const center = getViewportCenter(testViewport);
        const worldBefore = viewportToWorld(testCamera, testViewport, center);
        const nextCamera = zoomCameraByFactorAtViewportCenter(
            testCamera,
            testViewport,
            1.25,
            testConfig
        );

        expect(nextCamera.scrollX).toBeCloseTo(testCamera.scrollX);
        expect(nextCamera.scrollY).toBeCloseTo(testCamera.scrollY);
        expect(viewportToWorld(nextCamera, testViewport, center).x).toBeCloseTo(worldBefore.x);
        expect(viewportToWorld(nextCamera, testViewport, center).y).toBeCloseTo(worldBefore.y);
    });

    it('calculates pinch distance', () => {
        const a = { x: 10, y: 20 };
        const b = { x: 40, y: 60 };

        expect(getDistanceBetweenPoints(a, b)).toBe(50);
    });
});
