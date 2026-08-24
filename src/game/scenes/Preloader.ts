import { Scene } from 'phaser';
import { SceneKey } from './sceneKeys';

export class Preloader extends Scene {
    constructor() {
        super(SceneKey.Preloader);
    }

    create() {
        this.scene.start(SceneKey.City);
    }
}
