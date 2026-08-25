import { initialPlacedBuildings } from '../buildings/buildingContent';
import type { PlacedBuilding } from '../buildings/buildingTypes';

export type CityState = {
    readonly placedBuildings: readonly PlacedBuilding[];
    readonly nextBuildingIndex: number;
};

const buildingInstanceIndexPattern = /_(\d+)$/;

export const clonePlacedBuildings = (
    placedBuildings: readonly PlacedBuilding[]
): PlacedBuilding[] =>
    placedBuildings.map((building) => ({
        instanceId: building.instanceId,
        definitionId: building.definitionId,
        origin: { ...building.origin },
        orientation: building.orientation
    }));

export const cloneCityState = (cityState: CityState): CityState => ({
    placedBuildings: clonePlacedBuildings(cityState.placedBuildings),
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
        placedBuildings,
        nextBuildingIndex: getMinimumNextBuildingIndex(placedBuildings)
    };
};
