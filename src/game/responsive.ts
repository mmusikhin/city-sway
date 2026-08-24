export type ViewportOrientation = 'portrait' | 'landscape';

export type ViewportLayout = {
    width: number;
    height: number;
    centerX: number;
    centerY: number;
    shortSide: number;
    longSide: number;
    orientation: ViewportOrientation;
    safeMargin: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const getViewportLayout = (width: number, height: number): ViewportLayout => {
    const normalizedWidth = Math.max(1, Math.round(width));
    const normalizedHeight = Math.max(1, Math.round(height));
    const shortSide = Math.min(normalizedWidth, normalizedHeight);
    const longSide = Math.max(normalizedWidth, normalizedHeight);

    return {
        width: normalizedWidth,
        height: normalizedHeight,
        centerX: normalizedWidth / 2,
        centerY: normalizedHeight / 2,
        shortSide,
        longSide,
        orientation: normalizedHeight >= normalizedWidth ? 'portrait' : 'landscape',
        safeMargin: Math.round(clamp(shortSide * 0.04, 12, 32))
    };
};
