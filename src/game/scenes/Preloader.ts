import { Scene } from 'phaser';
import { buildingDefinitions } from '../../features/city/buildings/buildingContent';
import { roadTileAssetDefinitions } from '../../features/city/roads/roadContent';
import { cityEditUiIconDefinitions } from '../../features/city/ui/cityEditUiContent';
import { SceneKey } from './sceneKeys';

export class Preloader extends Scene {
    constructor() {
        super(SceneKey.Preloader);
    }

    preload() {
        for (const definition of buildingDefinitions) {
            this.load.image(definition.asset.key, definition.asset.path);
        }

        for (const definition of roadTileAssetDefinitions) {
            this.load.image(definition.key, definition.path);
        }

        for (const iconDefinition of cityEditUiIconDefinitions) {
            this.load.image(iconDefinition.key, iconDefinition.path);
        }
    }

    create() {
        this.scene.start(SceneKey.City);
    }
}
