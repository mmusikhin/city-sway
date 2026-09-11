import { initialPlacedBuildings } from '../buildings/buildingContent';
import type { PlacedBuilding } from '../buildings/buildingTypes';
import { clonePlacedRoads } from '../roads/roadEditing';
import type { PlacedRoad } from '../roads/roadTypes';
import { type CityEconomy, createInitialEconomy } from '../simulation/cityEconomy';

export type CityState = {
    readonly economy: CityEconomy;
    readonly placedBuildings: readonly PlacedBuilding[];
    readonly placedRoads: readonly PlacedRoad[];
    readonly nextBuildingIndex: number;
};

const buildingInstanceIndexPattern = /_(\d+)$/;

export const clonePlacedBuildings = (
    placedBuildings: readonly PlacedBuilding[]
): PlacedBuilding[] =>
    placedBuildings.map((building) => ({
        ...building,
        origin: { ...building.origin },
        orientation: building.orientation
    }));

export const cloneCityState = (cityState: CityState): CityState => ({
    economy: {
        ...cityState.economy,
        businesses: cityState.economy.businesses.map((business) => ({ ...business }))
    },
    placedBuildings: clonePlacedBuildings(cityState.placedBuildings),
    placedRoads: clonePlacedRoads(cityState.placedRoads),
    nextBuildingIndex: cityState.nextBuildingIndex
});

export const getMinimumNextBuildingIndex = (placedBuildings: readonly PlacedBuilding[]) => {
    const highestExistingIndex = placedBuildings.reduce((highestIndex, building) => {
        const match = building.instanceId.match(buildingInstanceIndexPattern);

        return match ? Math.max(highestIndex, Number(match[1])) : highestIndex;
    }, 0);

    return highestExistingIndex + 1;
};

export const createBuildingInstanceId = (definitionId: string, index: number) =>
    `${definitionId}_${String(index).padStart(3, '0')}`;

export const createInitialCityState = (): CityState => {
    const placedBuildings = clonePlacedBuildings(initialPlacedBuildings);

    return {
        economy: createInitialEconomy(),
        placedBuildings,
        placedRoads: [],
        nextBuildingIndex: getMinimumNextBuildingIndex(placedBuildings)
    };
};
