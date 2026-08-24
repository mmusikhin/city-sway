import type { Types } from 'phaser';
import { AUTO, Game, Scale } from 'phaser';
import { Boot } from './scenes/Boot';
import { City } from './scenes/City';
import { Preloader } from './scenes/Preloader';

const gameConfig: Types.Core.GameConfig = {
    type: AUTO,
    backgroundColor: '#028af8',
    input: {
        activePointers: 2,
        mouse: {
            preventDefaultWheel: true
        },
        touch: {
            capture: true
        }
    },
    scale: {
        mode: Scale.RESIZE,
        width: '100%',
        height: '100%',
        autoCenter: Scale.CENTER_BOTH
    },
    scene: [Boot, Preloader, City]
};

const startGame = (parent: string) =>
    new Game({
        ...gameConfig,
        scale: {
            ...gameConfig.scale,
            parent
        }
    });

export default startGame;
