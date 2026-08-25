export type BuildingEditUiAction =
    | 'build'
    | 'enterEdit'
    | 'confirm'
    | 'rotate'
    | 'delete'
    | 'cancel';

export type BuildingEditUiIconDefinition = {
    readonly action: BuildingEditUiAction;
    readonly key: string;
    readonly path: string;
};

export const buildingEditUiIconDefinitions = [
    {
        action: 'build',
        key: 'ui.city.build',
        path: 'assets/ui/city/build.png'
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
] as const satisfies readonly BuildingEditUiIconDefinition[];

export const buildingEditUiIconDefinitionByAction = new Map(
    buildingEditUiIconDefinitions.map((definition) => [definition.action, definition])
);
