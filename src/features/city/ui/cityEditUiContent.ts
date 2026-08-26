import type { BuildingCategory } from '../buildings/buildingTypes';

export type CityEditUiAction =
    | 'build'
    | 'buildRoad'
    | 'selectResidential'
    | 'selectBusiness'
    | 'selectCivic'
    | 'selectDecor'
    | 'roadAdd'
    | 'roadRemove'
    | 'enterEdit'
    | 'confirm'
    | 'rotate'
    | 'delete'
    | 'cancel';

export type CityEditUiIconDefinition = {
    readonly action: CityEditUiAction;
    readonly key: string;
    readonly path: string;
};

export const cityBuildingCategoryByAction = new Map<CityEditUiAction, BuildingCategory>([
    ['selectResidential', 'residential'],
    ['selectBusiness', 'business'],
    ['selectCivic', 'civic'],
    ['selectDecor', 'decor']
]);

export const cityEditUiIconDefinitions = [
    {
        action: 'build',
        key: 'ui.city.build',
        path: 'assets/ui/city/build.png'
    },
    {
        action: 'buildRoad',
        key: 'ui.city.buildRoad',
        path: 'assets/ui/city/build-road.png'
    },
    {
        action: 'selectResidential',
        key: 'ui.city.buildingTypes.residential',
        path: 'assets/ui/city/building-types/residential.png'
    },
    {
        action: 'selectBusiness',
        key: 'ui.city.buildingTypes.business',
        path: 'assets/ui/city/building-types/business.png'
    },
    {
        action: 'selectCivic',
        key: 'ui.city.buildingTypes.civic',
        path: 'assets/ui/city/building-types/civic.png'
    },
    {
        action: 'selectDecor',
        key: 'ui.city.buildingTypes.decor',
        path: 'assets/ui/city/building-types/decor.png'
    },
    {
        action: 'roadAdd',
        key: 'ui.roadEdit.add',
        path: 'assets/ui/city/road-edit/road-add.png'
    },
    {
        action: 'roadRemove',
        key: 'ui.roadEdit.remove',
        path: 'assets/ui/city/road-edit/road-remove.png'
    },
    {
        action: 'enterEdit',
        key: 'ui.buildingEdit.move',
        path: 'assets/ui/city/building-edit/move.png'
    },
    {
        action: 'confirm',
        key: 'ui.buildingEdit.confirm',
        path: 'assets/ui/city/building-edit/confirm.png'
    },
    {
        action: 'rotate',
        key: 'ui.buildingEdit.rotate',
        path: 'assets/ui/city/building-edit/rotate.png'
    },
    {
        action: 'delete',
        key: 'ui.buildingEdit.delete',
        path: 'assets/ui/city/building-edit/delete.png'
    },
    {
        action: 'cancel',
        key: 'ui.buildingEdit.cancel',
        path: 'assets/ui/city/building-edit/cancel.png'
    }
] as const satisfies readonly CityEditUiIconDefinition[];

export const cityEditUiIconDefinitionByAction = new Map(
    cityEditUiIconDefinitions.map((definition) => [definition.action, definition])
);
