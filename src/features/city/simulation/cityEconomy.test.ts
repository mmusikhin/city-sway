import { describe, expect, it } from 'vitest';
import { buildingDefinitionsById, businessCafeSmallDefinition } from '../buildings/buildingContent';
import type { PlacedBuilding } from '../buildings/buildingTypes';
import { type CityState, createInitialCityState } from '../state/cityState';
import {
    advanceCityEconomy,
    canPurchaseBuilding,
    collectCityIncome,
    commitCityBuildings,
    getCityLevel,
    getCityStatistics
} from './cityEconomy';

const building = (instanceId: string, definitionId: string, x: number): PlacedBuilding => ({
    instanceId,
    definitionId,
    origin: { x, y: 2 },
    orientation: 0
});
const cityFixture = (): CityState => ({
    ...createInitialCityState(),
    placedBuildings: [
        building('house_1', 'residential_house_small', 2),
        building('clinic_2', 'civic_clinic_small', 5),
        building('cafe_3', 'business_cafe_small', 8)
    ],
    placedRoads: [
        { x: 2, y: 1 },
        { x: 5, y: 1 },
        { x: 8, y: 1 }
    ],
    nextBuildingIndex: 4
});

describe('city economy', () => {
    it('uses edge access, quality and shared worker utilization; retains progression after disconnecting', () => {
        let city = cityFixture();
        city = {
            ...city,
            placedBuildings: [
                ...city.placedBuildings,
                { ...building('cafe_4', 'business_cafe_small', 11), quality: 1 }
            ],
            placedRoads: [...city.placedRoads, { x: 11, y: 1 }]
        };
        const stats = getCityStatistics(city);
        expect(stats.population).toBe(40);
        expect(stats.capacity).toBe(80);
        expect(stats.workers).toBe(64);
        expect(stats.utilization).toBe(0.625);
        expect(stats.incomePerMinute).toBe(10);
        city = advanceCityEconomy(
            { ...city, economy: { ...city.economy, populationRecord: 200 } },
            0
        );
        const disconnected = getCityStatistics({ ...city, placedRoads: [{ x: 1, y: 1 }] });
        expect(disconnected.population).toBe(0);
        expect(disconnected.incomePerMinute).toBe(0);
        expect(disconnected.utilization).toBe(0);
        expect(disconnected.level).toBe(3);
        expect([0, 59, 60, 199, 200, 599, 600].map(getCityLevel)).toEqual([1, 1, 2, 2, 3, 3, 4]);
    });

    it('accrues offline, caps at four hours, respects collection delay and prevents double collection', () => {
        const initial = advanceCityEconomy(cityFixture(), 1_000);
        expect(collectCityIncome(initial, 31_000).collected).toBe(0);
        expect(advanceCityEconomy(initial, 31_000).economy.businesses[0].coins).toBe(5);
        const full = advanceCityEconomy(initial, 24 * 60 * 60_000);
        expect(full.economy.businesses[0].coins).toBe(2400);
        const collected = collectCityIncome(full, 24 * 60 * 60_000, 'cafe_3');
        expect(collected.collected).toBe(2400);
        expect(collected.city.economy.coins).toBe(3000);
        expect(collectCityIncome(collected.city, 24 * 60 * 60_000).collected).toBe(0);
        expect(advanceCityEconomy(initial, 0)).toEqual(initial);
    });

    it('settles old rates before layout changes and preserves stored coins through disconnection', () => {
        const initial = advanceCityEconomy(cityFixture(), 0);
        const settled = advanceCityEconomy(initial, 60_000);
        const disconnected = advanceCityEconomy({ ...settled, placedRoads: [] }, 60_000);
        const later = advanceCityEconomy(disconnected, 600_000);
        expect(later.economy.businesses[0].coins).toBe(10);
        const connected = advanceCityEconomy(
            { ...later, placedRoads: initial.placedRoads },
            600_000
        );
        expect(advanceCityEconomy(connected, 660_000).economy.businesses[0].coins).toBe(20);
        expect(collectCityIncome(later, 600_000).collected).toBe(10);
    });

    it('charges confirmed additions once, rejects shortages/locks and removes deleted cashboxes', () => {
        const city = advanceCityEconomy(cityFixture(), 0);
        const added = [...city.placedBuildings, building('cafe_4', 'business_cafe_small', 11)];
        const bought = commitCityBuildings(city, added, 60_000);
        expect(bought?.economy.coins).toBe(400);
        expect(bought?.economy.businesses.find((b) => b.instanceId === 'cafe_4')?.coins).toBe(0);
        expect(commitCityBuildings(bought as CityState, added, 60_000)?.economy.coins).toBe(400);
        expect(
            commitCityBuildings({ ...city, economy: { ...city.economy, coins: 199 } }, added, 0)
        ).toBeUndefined();
        expect(
            canPurchaseBuilding(city, {
                ...businessCafeSmallDefinition,
                economy: { ...businessCafeSmallDefinition.economy, level: 2 }
            })
        ).toBe(false);
        expect(
            commitCityBuildings(
                city,
                city.placedBuildings.filter((b) => b.instanceId !== 'cafe_3'),
                60_000
            )?.economy.businesses
        ).toEqual([]);
    });

    it('applies quality to housing, capacity, demand and fractional income', () => {
        const city = cityFixture();
        const definitions = new Map(buildingDefinitionsById);
        definitions.set('business_cafe_small', {
            ...businessCafeSmallDefinition,
            economy: { ...businessCafeSmallDefinition.economy, incomePerMinute: 62.5 }
        });
        const adjusted = {
            ...city,
            placedBuildings: city.placedBuildings.map((b) => ({ ...b, quality: 2 as const }))
        };
        const stats = getCityStatistics(adjusted, definitions);
        expect(stats.population).toBe(32);
        expect(stats.capacity).toBe(64);
        expect(stats.workers).toBe(32);
        const start = advanceCityEconomy(adjusted, 0, definitions);
        expect(advanceCityEconomy(start, 30_000, definitions).economy.businesses[0].coins).toBe(25);
    });
});
