import { describe, expect, it } from 'vitest';
import { SceneKey } from './sceneKeys';

describe('SceneKey', () => {
    it('uses stable unique Phaser scene identifiers', () => {
        const sceneKeys = Object.values(SceneKey);

        expect(new Set(sceneKeys).size).toBe(sceneKeys.length);
        expect(sceneKeys).toEqual(['Boot', 'Preloader', 'City']);
    });
});
