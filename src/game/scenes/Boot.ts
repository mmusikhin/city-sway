import { Scene } from 'phaser';
import { SceneKey } from './sceneKeys';

export class Boot extends Scene {
    constructor() {
        super(SceneKey.Boot);
    }

    create() {
        this.scene.start(SceneKey.Preloader);
    }
}
