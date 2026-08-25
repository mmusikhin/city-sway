export type CityEditUiAction =
    | 'build'
    | 'buildRoad'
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
        action: 'roadAdd',
        key: 'ui.roadEdit.add',
        path: 'assets/ui/road-edit/road-add.png'
    },
    {
        action: 'roadRemove',
        key: 'ui.roadEdit.remove',
        path: 'assets/ui/road-edit/road-remove.png'
    },
    {
        action: 'enterEdit',
        key: 'ui.buildingEdit.move',
        path: 'assets/ui/building-edit/move.png'
    },
    {
        action: 'confirm',
        key: 'ui.buildingEdit.confirm',
        path: 'assets/ui/building-edit/confirm.png'
    },
    {
        action: 'rotate',
        key: 'ui.buildingEdit.rotate',
        path: 'assets/ui/building-edit/rotate.png'
    },
    {
        action: 'delete',
        key: 'ui.buildingEdit.delete',
        path: 'assets/ui/building-edit/delete.png'
    },
    {
        action: 'cancel',
        key: 'ui.buildingEdit.cancel',
        path: 'assets/ui/building-edit/cancel.png'
    }
] as const satisfies readonly CityEditUiIconDefinition[];

export const cityEditUiIconDefinitionByAction = new Map(
    cityEditUiIconDefinitions.map((definition) => [definition.action, definition])
);
