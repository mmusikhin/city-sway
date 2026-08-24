import { Scene } from 'phaser';
import { buildingDefinitions } from '../../features/city/buildings/buildingContent';
import { buildingEditUiIconDefinitions } from '../../features/city/buildings/buildingEditUiContent';
import { SceneKey } from './sceneKeys';

export class Preloader extends Scene {
    constructor() {
        super(SceneKey.Preloader);
    }

    preload() {
        for (const definition of buildingDefinitions) {
            this.load.image(definition.asset.key, definition.asset.path);
        }

        for (const iconDefinition of buildingEditUiIconDefinitions) {
            this.load.image(iconDefinition.key, iconDefinition.path);
        }
    }

    create() {
        this.scene.start(SceneKey.City);
    }
}
