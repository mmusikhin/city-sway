export type CameraPoint = {
    readonly x: number;
    readonly y: number;
};

export type CameraViewport = {
    readonly width: number;
    readonly height: number;
};

export type CityCameraState = {
    readonly scrollX: number;
    readonly scrollY: number;
    readonly zoom: number;
};

export type CityCameraConfig = {
    readonly initialZoom: number;
    readonly minZoom: number;
    readonly maxZoom: number;
    readonly wheelZoomSensitivity: number;
};

export const cityCameraConfig = {
    initialZoom: 1,
    minZoom: 0.55,
    maxZoom: 2.25,
    wheelZoomSensitivity: 0.0015
} satisfies CityCameraConfig;

export const clampZoom = (zoom: number, config: CityCameraConfig = cityCameraConfig) =>
    Math.min(Math.max(zoom, config.minZoom), config.maxZoom);

export const getViewportCenter = (viewport: CameraViewport): CameraPoint => ({
    x: viewport.width / 2,
    y: viewport.height / 2
});

export const viewportToWorld = (
    camera: CityCameraState,
    viewport: CameraViewport,
    point: CameraPoint
): CameraPoint => {
    const center = getViewportCenter(viewport);

    return {
        x: camera.scrollX + center.x + (point.x - center.x) / camera.zoom,
        y: camera.scrollY + center.y + (point.y - center.y) / camera.zoom
    };
};

export const panCameraByViewportDelta = (
    camera: CityCameraState,
    delta: CameraPoint
): CityCameraState => ({
    ...camera,
    scrollX: camera.scrollX - delta.x / camera.zoom,
    scrollY: camera.scrollY - delta.y / camera.zoom
});

export const zoomCameraAroundViewportPoint = (
    camera: CityCameraState,
    viewport: CameraViewport,
    point: CameraPoint,
    requestedZoom: number,
    config: CityCameraConfig = cityCameraConfig
): CityCameraState => {
    const zoom = clampZoom(requestedZoom, config);
    const center = getViewportCenter(viewport);
    const worldPointBeforeZoom = viewportToWorld(camera, viewport, point);

    return {
        scrollX: worldPointBeforeZoom.x - center.x - (point.x - center.x) / zoom,
        scrollY: worldPointBeforeZoom.y - center.y - (point.y - center.y) / zoom,
        zoom
    };
};

export const zoomCameraByWheelDelta = (
    camera: CityCameraState,
    viewport: CameraViewport,
    point: CameraPoint,
    deltaY: number,
    config: CityCameraConfig = cityCameraConfig
) =>
    zoomCameraAroundViewportPoint(
        camera,
        viewport,
        point,
        camera.zoom * Math.exp(-deltaY * config.wheelZoomSensitivity),
        config
    );

export const zoomCameraByWheelDeltaAtViewportCenter = (
    camera: CityCameraState,
    viewport: CameraViewport,
    deltaY: number,
    config: CityCameraConfig = cityCameraConfig
) => zoomCameraByWheelDelta(camera, viewport, getViewportCenter(viewport), deltaY, config);

export const zoomCameraByFactorAtViewportCenter = (
    camera: CityCameraState,
    viewport: CameraViewport,
    zoomFactor: number,
    config: CityCameraConfig = cityCameraConfig
) =>
    zoomCameraAroundViewportPoint(
        camera,
        viewport,
        getViewportCenter(viewport),
        camera.zoom * zoomFactor,
        config
    );

export const getDistanceBetweenPoints = (a: CameraPoint, b: CameraPoint) =>
    Math.hypot(a.x - b.x, a.y - b.y);
