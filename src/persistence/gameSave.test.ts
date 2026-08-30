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
        expect(saveData.city.placedRoads).toEqual(state.city.placedRoads);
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
                    placedRoads: [],
                    nextBuildingIndex: 1
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'unsupported_save_version'
        });
    });

    it('migrates version 1 saves to the current city state shape', () => {
        expect(
            loadGameStateFromRawSave({
                saveVersion: 1,
                city: {
                    placedBuildings: [],
                    nextBuildingIndex: 1
                }
            })
        ).toEqual({
            status: 'loaded',
            state: {
                city: {
                    placedBuildings: [],
                    placedRoads: [],
                    nextBuildingIndex: 1
                }
            },
            migrated: true
        });
    });

    it('migrates version 2 saves to the current smaller city grid', () => {
        expect(
            loadGameStateFromRawSave({
                saveVersion: 2,
                city: {
                    placedBuildings: [
                        {
                            instanceId: 'test_house_001',
                            definitionId: 'test_house',
                            origin: { x: 5, y: 5 },
                            orientation: 0
                        }
                    ],
                    placedRoads: [{ x: 6, y: 5 }],
                    nextBuildingIndex: 2
                }
            })
        ).toEqual({
            status: 'loaded',
            state: {
                city: {
                    placedBuildings: [
                        {
                            instanceId: 'test_house_001',
                            definitionId: 'residential_house_small',
                            origin: { x: 10, y: 10 },
                            orientation: 0
                        }
                    ],
                    placedRoads: [{ x: 12, y: 10 }],
                    nextBuildingIndex: 2
                }
            },
            migrated: true
        });
    });

    it('normalizes old temporary building content ids in current saves', () => {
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
                        }
                    ],
                    placedRoads: [],
                    nextBuildingIndex: 2
                }
            })
        ).toEqual({
            status: 'loaded',
            state: {
                city: {
                    placedBuildings: [
                        {
                            instanceId: 'test_house_001',
                            definitionId: 'residential_house_small',
                            origin: { x: 5, y: 5 },
                            orientation: 0
                        }
                    ],
                    placedRoads: [],
                    nextBuildingIndex: 2
                }
            },
            migrated: false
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
                    placedRoads: [],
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
                    placedRoads: [],
                    nextBuildingIndex: 4
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'invalid_shape'
        });
    });

    it('rejects city saves with duplicate or invalid roads', () => {
        expect(
            loadGameStateFromRawSave({
                saveVersion: currentSaveVersion,
                city: {
                    placedBuildings: [],
                    placedRoads: [
                        { x: 1, y: 1 },
                        { x: 1, y: 1 }
                    ],
                    nextBuildingIndex: 1
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'invalid_shape'
        });

        expect(
            loadGameStateFromRawSave({
                saveVersion: currentSaveVersion,
                city: {
                    placedBuildings: [],
                    placedRoads: [{ x: 160, y: 1 }],
                    nextBuildingIndex: 1
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'invalid_shape'
        });
    });

    it('rejects roads placed on building footprint cells', () => {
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
                        }
                    ],
                    placedRoads: [{ x: 5, y: 5 }],
                    nextBuildingIndex: 2
                }
            })
        ).toEqual({
            status: 'invalid',
            reason: 'invalid_shape'
        });
    });
});
