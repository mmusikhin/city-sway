import { Scene } from 'phaser';
import { buildingDefinitions } from '../../features/city/buildings/buildingContent';
import { SceneKey } from './sceneKeys';

export class Preloader extends Scene {
    constructor() {
        super(SceneKey.Preloader);
    }

    preload() {
        for (const definition of buildingDefinitions) {
            this.load.image(definition.asset.key, definition.asset.path);
        }
    }

    create() {
        this.scene.start(SceneKey.City);
    }
}
