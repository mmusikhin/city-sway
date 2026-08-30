export type GridCoordinate = {
    readonly x: number;
    readonly y: number;
};

export type ScreenCoordinate = {
    readonly x: number;
    readonly y: number;
};

export type IsometricGridConfig = {
    readonly columns: number;
    readonly rows: number;
    readonly tileWidth: number;
    readonly tileHeight: number;
};

export type IsometricCameraReference = {
    readonly azimuthDegrees: number;
    readonly elevationDegrees: number;
};

export type TileCorners = {
    readonly top: ScreenCoordinate;
    readonly right: ScreenCoordinate;
    readonly bottom: ScreenCoordinate;
    readonly left: ScreenCoordinate;
};

export type ScreenBounds = {
    readonly left: number;
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly width: number;
    readonly height: number;
};

const zeroOrigin: ScreenCoordinate = { x: 0, y: 0 };
const cityBaseGridColumns = 80;
const cityBaseGridRows = 80;
export const cityGridSubdivision = 2;
const cityBaseTileWidth = 128;
const cityBaseTileHeight = Math.round(cityBaseTileWidth * Math.SQRT1_2);
const cityTileWidth = cityBaseTileWidth / cityGridSubdivision;
const cityTileHeight = cityBaseTileHeight / cityGridSubdivision;

export const cityGridConfig = {
    columns: cityBaseGridColumns * cityGridSubdivision,
    rows: cityBaseGridRows * cityGridSubdivision,
    tileWidth: cityTileWidth,
    tileHeight: cityTileHeight
} satisfies IsometricGridConfig;

export const cityGridCameraReference = {
    azimuthDegrees: 45,
    elevationDegrees: 45
} satisfies IsometricCameraReference;

export const gridToScreen = (
    grid: IsometricGridConfig,
    coordinate: GridCoordinate,
    origin: ScreenCoordinate
): ScreenCoordinate => ({
    x: origin.x + (coordinate.x - coordinate.y) * (grid.tileWidth / 2),
    y: origin.y + (coordinate.x + coordinate.y) * (grid.tileHeight / 2)
});

export const screenToGrid = (
    grid: IsometricGridConfig,
    point: ScreenCoordinate,
    origin: ScreenCoordinate
): GridCoordinate => {
    const localX = point.x - origin.x;
    const localY = point.y - origin.y;
    const halfTileWidth = grid.tileWidth / 2;
    const halfTileHeight = grid.tileHeight / 2;

    return {
        x: (localX / halfTileWidth + localY / halfTileHeight) / 2,
        y: (localY / halfTileHeight - localX / halfTileWidth) / 2
    };
};

export const screenToGridCell = (
    grid: IsometricGridConfig,
    point: ScreenCoordinate,
    origin: ScreenCoordinate
): GridCoordinate => {
    const coordinate = screenToGrid(grid, point, origin);

    return {
        x: Math.floor(coordinate.x),
        y: Math.floor(coordinate.y)
    };
};

export const isGridCellInsideBounds = (grid: IsometricGridConfig, coordinate: GridCoordinate) =>
    coordinate.x >= 0 &&
    coordinate.y >= 0 &&
    coordinate.x < grid.columns &&
    coordinate.y < grid.rows;

export const getGridCoordinateKey = (coordinate: GridCoordinate) =>
    `${coordinate.x}:${coordinate.y}`;

export const getTileCorners = (
    grid: IsometricGridConfig,
    coordinate: GridCoordinate,
    origin: ScreenCoordinate
): TileCorners => {
    const top = gridToScreen(grid, coordinate, origin);
    const halfTileWidth = grid.tileWidth / 2;
    const halfTileHeight = grid.tileHeight / 2;

    return {
        top,
        right: {
            x: top.x + halfTileWidth,
            y: top.y + halfTileHeight
        },
        bottom: {
            x: top.x,
            y: top.y + grid.tileHeight
        },
        left: {
            x: top.x - halfTileWidth,
            y: top.y + halfTileHeight
        }
    };
};

export const getTileCenter = (
    grid: IsometricGridConfig,
    coordinate: GridCoordinate,
    origin: ScreenCoordinate
): ScreenCoordinate => {
    const top = gridToScreen(grid, coordinate, origin);

    return {
        x: top.x,
        y: top.y + grid.tileHeight / 2
    };
};

export const getGridScreenBounds = (
    grid: IsometricGridConfig,
    origin: ScreenCoordinate = zeroOrigin
): ScreenBounds => {
    const points: ScreenCoordinate[] = [];

    for (let y = 0; y < grid.rows; y += 1) {
        for (let x = 0; x < grid.columns; x += 1) {
            const corners = getTileCorners(grid, { x, y }, origin);

            points.push(corners.top, corners.right, corners.bottom, corners.left);
        }
    }

    const left = Math.min(...points.map((point) => point.x));
    const right = Math.max(...points.map((point) => point.x));
    const top = Math.min(...points.map((point) => point.y));
    const bottom = Math.max(...points.map((point) => point.y));

    return {
        left,
        top,
        right,
        bottom,
        width: right - left,
        height: bottom - top
    };
};

export const getCenteredGridOrigin = (
    grid: IsometricGridConfig,
    center: ScreenCoordinate
): ScreenCoordinate => {
    const bounds = getGridScreenBounds(grid);

    return {
        x: center.x - (bounds.left + bounds.width / 2),
        y: center.y - (bounds.top + bounds.height / 2)
    };
};
