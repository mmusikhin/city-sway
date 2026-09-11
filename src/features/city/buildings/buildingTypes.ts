import type { GridCoordinate } from '../grid/isometricGrid';

export type BuildingCategory = 'residential' | 'business' | 'civic' | 'decor';

export type BuildingOrientation = 0 | 1 | 2 | 3;

export type SpriteAnchor = {
    readonly x: number;
    readonly y: number;
};

export type BuildingAssetReference = {
    readonly key: string;
    readonly path: string;
    readonly anchor: SpriteAnchor;
    readonly scale?: number;
    readonly flipXOrientations?: readonly BuildingOrientation[];
};

export type BuildingDefinition = {
    readonly id: string;
    readonly name?: string;
    readonly category: BuildingCategory;
    readonly footprint: readonly GridCoordinate[];
    readonly asset: BuildingAssetReference;
    readonly economy?: {
        readonly level: number;
        readonly cost: number;
        readonly population?: number;
        readonly capacity?: number;
        readonly workers?: number;
        readonly incomePerMinute?: number;
        readonly collectDelayMinutes?: number;
    };
};

export type PlacedBuilding = {
    readonly instanceId: string;
    readonly definitionId: string;
    readonly origin: GridCoordinate;
    readonly orientation: BuildingOrientation;
    readonly quality?: 1 | 2 | 3;
};
