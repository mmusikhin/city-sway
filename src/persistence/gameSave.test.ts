import { describe, expect, it } from 'vitest';
import { createInitialEconomy } from '../features/city/simulation/cityEconomy';
import {
    createGameSaveData,
    createInitialGameState,
    currentSaveVersion,
    loadGameStateFromRawSave,
    loadGameStateFromSerializedSave,
    serializeGameState
} from './gameSave';

describe('game save persistence', () => {
    it('migrates version 3 without changing its grid or granting retroactive income', () => {
        const { economy: _economy, ...legacyCity } = createInitialGameState().city;
        const result = loadGameStateFromRawSave({ saveVersion: 3, city: legacyCity });
        expect(result).toEqual({
            status: 'loaded',
            migrated: true,
            state: { city: { ...legacyCity, economy: createInitialEconomy() } }
        });
    });

    it('preserves quality, currency and business timestamps and rejects malformed economy', () => {
        const state = createInitialGameState();
        const city = {
            ...state.city,
            placedBuildings: [
                {
                    instanceId: 'cafe_001',
                    definitionId: 'business_cafe_small',
                    origin: { x: 5, y: 5 },
                    orientation: 0 as const,
                    quality: 2 as const
                }
            ],
            economy: {
                coins: 123.5,
                populationRecord: 200,
                updatedAt: 120_000,
                businesses: [{ instanceId: 'cafe_001', coins: 12.5, collectionStartedAt: 60_000 }]
            }
        };
        expect(loadGameStateFromSerializedSave(serializeGameState({ city }))).toEqual({
            status: 'loaded',
            migrated: false,
            state: { city }
        });
        for (const economy of [
            { ...city.economy, coins: -1 },
            { ...city.economy, populationRecord: Number.NaN },
            { ...city.economy, updatedAt: -1 },
            { ...city.economy, businesses: [] },
            {
                ...city.economy,
                businesses: [{ instanceId: 'missing', coins: 1, collectionStartedAt: 0 }]
            },
            {
                ...city.economy,
                businesses: [{ instanceId: 'cafe_001', coins: 1, collectionStartedAt: 120_001 }]
            }
        ]) {
            expect(
                loadGameStateFromRawSave({
                    saveVersion: currentSaveVersion,
                    city: { ...city, economy }
                }).status
            ).toBe('invalid');
        }
        expect(
            loadGameStateFromRawSave({
                saveVersion: currentSaveVersion,
                city: { ...city, placedBuildings: [{ ...city.placedBuildings[0], quality: 4 }] }
            }).status
        ).toBe('invalid');
    });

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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
                    placedBuildings: [],
                    nextBuildingIndex: 1
                }
            })
        ).toEqual({
            status: 'loaded',
            state: {
                city: {
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
                    economy: createInitialEconomy(),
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
