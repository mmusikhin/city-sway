import { describe, expect, it } from 'vitest';
import {
    createGameSaveData,
    createInitialGameState,
    currentSaveVersion,
    loadGameStateFromRawSave,
    loadGameStateFromSerializedSave,
    serializeGameState
} from './gameSave';

describe('game save persistence', () => {
    it('serializes the current save version and city state', () => {
        const state = createInitialGameState();
        const saveData = createGameSaveData(state);

        expect(saveData.saveVersion).toBe(currentSaveVersion);
        expect(saveData.city.placedBuildings).toEqual(state.city.placedBuildings);
        expect(saveData.city).not.toBe(state.city);
    });

    it('loads a serialized current save', () => {
        const state = createInitialGameState();
        const result = loadGameStateFromSerializedSave(serializeGameState(state));

        expect(result).toEqual({
            status: 'loaded',
            state,
            migrated: false
        });
    });

    it('treats a missing save as a valid empty storage state', () => {
        expect(loadGameStateFromSerializedSave(undefined)).toEqual({
            status: 'missing'
        });
    });

    it('rejects invalid JSON', () => {
        expect(loadGameStateFromSerializedSave('{bad json')).toEqual({
            status: 'invalid',
            reason: 'invalid_json'
        });
    });

    it('rejects unsupported save versions', () => {
        expect(
            loadGameStateFromRawSave({
                saveVersion: 999,
                city: {
                    placedBuildings: [],
                    nextBuildingIndex: 1
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'unsupported_save_version'
        });
    });

    it('rejects city saves with overlapping buildings', () => {
        expect(
            loadGameStateFromRawSave({
                saveVersion: currentSaveVersion,
                city: {
                    placedBuildings: [
                        {
                            instanceId: 'test_house_001',
                            definitionId: 'test_house',
                            origin: { x: 5, y: 5 },
                            orientation: 0
                        },
                        {
                            instanceId: 'test_house_002',
                            definitionId: 'test_house',
                            origin: { x: 5, y: 5 },
                            orientation: 0
                        }
                    ],
                    nextBuildingIndex: 3
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'invalid_shape'
        });
    });

    it('rejects city saves that would reuse an existing building instance index', () => {
        expect(
            loadGameStateFromRawSave({
                saveVersion: currentSaveVersion,
                city: {
                    placedBuildings: [
                        {
                            instanceId: 'test_house_004',
                            definitionId: 'test_house',
                            origin: { x: 4, y: 4 },
                            orientation: 0
                        }
                    ],
                    nextBuildingIndex: 4
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'invalid_shape'
        });
    });
});
