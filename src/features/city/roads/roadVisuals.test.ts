import { describe, expect, it } from 'vitest';
import { roadTileAssetKeys } from './roadContent';
import { getRoadCellKeySet } from './roadEditing';
import { resolveRoadVisual } from './roadVisuals';

describe('road visual resolution', () => {
    it('uses the isolated road when a road has no neighbours', () => {
        const roads = [{ x: 2, y: 2 }];

        expect(resolveRoadVisual(roads[0], getRoadCellKeySet(roads))).toEqual({
            textureKey: roadTileAssetKeys.isolated,
            flipX: false,
            flipY: false
        });
    });

    it('mirrors one-ended roads toward their only neighbour', () => {
        const roads = [
            { x: 2, y: 2 },
            { x: 2, y: 1 },
            { x: 3, y: 2 },
            { x: 2, y: 3 },
            { x: 1, y: 2 }
        ];
        const roadCellKeys = getRoadCellKeySet(roads);

        expect(resolveRoadVisual({ x: 2, y: 1 }, roadCellKeys)).toEqual({
            textureKey: roadTileAssetKeys.endW,
            flipX: false,
            flipY: true
        });
        expect(resolveRoadVisual({ x: 3, y: 2 }, roadCellKeys)).toEqual({
            textureKey: roadTileAssetKeys.endW,
            flipX: false,
            flipY: false
        });
    });

    it('resolves straight, corner, t, and cross tiles from cardinal neighbours', () => {
        expect(
            resolveRoadVisual(
                { x: 2, y: 2 },
                getRoadCellKeySet([
                    { x: 2, y: 2 },
                    { x: 1, y: 2 },
                    { x: 3, y: 2 }
                ])
            )
        ).toEqual({
            textureKey: roadTileAssetKeys.straightWE,
            flipX: false,
            flipY: false
        });
        expect(
            resolveRoadVisual(
                { x: 2, y: 2 },
                getRoadCellKeySet([
                    { x: 2, y: 2 },
                    { x: 1, y: 2 },
                    { x: 2, y: 1 }
                ])
            )
        ).toEqual({
            textureKey: roadTileAssetKeys.cornerWN,
            flipX: false,
            flipY: false
        });
        expect(
            resolveRoadVisual(
                { x: 2, y: 2 },
                getRoadCellKeySet([
                    { x: 2, y: 2 },
                    { x: 2, y: 1 },
                    { x: 2, y: 3 },
                    { x: 1, y: 2 }
                ])
            )
        ).toEqual({
            textureKey: roadTileAssetKeys.tNoE,
            flipX: false,
            flipY: false
        });

        const crossRoads = [
            { x: 2, y: 2 },
            { x: 2, y: 1 },
            { x: 3, y: 2 },
            { x: 2, y: 3 },
            { x: 1, y: 2 }
        ];
        const roadCellKeys = getRoadCellKeySet(crossRoads);

        expect(resolveRoadVisual({ x: 2, y: 2 }, roadCellKeys)).toEqual({
            textureKey: roadTileAssetKeys.cross,
            flipX: false,
            flipY: false
        });
    });
});
