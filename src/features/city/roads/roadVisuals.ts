import { getGridCoordinateKey, type GridCoordinate } from '../grid/isometricGrid';
import { roadTileAssetKeys } from './roadContent';

export type RoadVisual = {
    readonly textureKey: string;
    readonly flipX: boolean;
    readonly flipY: boolean;
};

const roadNeighborMasks = {
    n: 1,
    e: 2,
    s: 4,
    w: 8
} as const;

export const resolveRoadVisual = (
    cell: GridCoordinate,
    roadCellKeys: ReadonlySet<string>
): RoadVisual => {
    const mask = getRoadNeighborMask(cell, roadCellKeys);

    switch (mask) {
        case 0:
            return visual(roadTileAssetKeys.isolated);
        case roadNeighborMasks.w:
            return visual(roadTileAssetKeys.endW);
        case roadNeighborMasks.n:
            return visual(roadTileAssetKeys.endW, true);
        case roadNeighborMasks.s:
            return visual(roadTileAssetKeys.endW, false, true);
        case roadNeighborMasks.e:
            return visual(roadTileAssetKeys.endW, true, true);
        case roadNeighborMasks.w | roadNeighborMasks.e:
            return visual(roadTileAssetKeys.straightWE);
        case roadNeighborMasks.n | roadNeighborMasks.s:
            return visual(roadTileAssetKeys.straightWE, true);
        case roadNeighborMasks.w | roadNeighborMasks.n:
            return visual(roadTileAssetKeys.cornerWN);
        case roadNeighborMasks.s | roadNeighborMasks.e:
            return visual(roadTileAssetKeys.cornerWN, false, true);
        case roadNeighborMasks.w | roadNeighborMasks.s:
            return visual(roadTileAssetKeys.cornerWS);
        case roadNeighborMasks.n | roadNeighborMasks.e:
            return visual(roadTileAssetKeys.cornerWS, true);
        case roadNeighborMasks.n | roadNeighborMasks.s | roadNeighborMasks.w:
            return visual(roadTileAssetKeys.tNoE);
        case roadNeighborMasks.w | roadNeighborMasks.n | roadNeighborMasks.e:
            return visual(roadTileAssetKeys.tNoE, true);
        case roadNeighborMasks.e | roadNeighborMasks.s | roadNeighborMasks.w:
            return visual(roadTileAssetKeys.tNoE, false, true);
        case roadNeighborMasks.n | roadNeighborMasks.e | roadNeighborMasks.s:
            return visual(roadTileAssetKeys.tNoE, true, true);
        case roadNeighborMasks.n |
            roadNeighborMasks.e |
            roadNeighborMasks.s |
            roadNeighborMasks.w:
            return visual(roadTileAssetKeys.cross);
        default:
            return visual(roadTileAssetKeys.isolated);
    }
};

const getRoadNeighborMask = (cell: GridCoordinate, roadCellKeys: ReadonlySet<string>) => {
    let mask = 0;

    if (roadCellKeys.has(getGridCoordinateKey({ x: cell.x, y: cell.y - 1 }))) {
        mask |= roadNeighborMasks.n;
    }

    if (roadCellKeys.has(getGridCoordinateKey({ x: cell.x + 1, y: cell.y }))) {
        mask |= roadNeighborMasks.e;
    }

    if (roadCellKeys.has(getGridCoordinateKey({ x: cell.x, y: cell.y + 1 }))) {
        mask |= roadNeighborMasks.s;
    }

    if (roadCellKeys.has(getGridCoordinateKey({ x: cell.x - 1, y: cell.y }))) {
        mask |= roadNeighborMasks.w;
    }

    return mask;
};

const visual = (textureKey: string, flipX = false, flipY = false): RoadVisual => ({
    textureKey,
    flipX,
    flipY
});
