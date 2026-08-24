import type { GameObjects } from 'phaser';
import { Scale, Scene } from 'phaser';
import { getViewportLayout, type ViewportLayout } from '../responsive';
import { SceneKey } from './sceneKeys';

export class City extends Scene {
    private ground?: GameObjects.Graphics;
    private title?: GameObjects.Text;

    constructor() {
        super(SceneKey.City);
    }

    create() {
        this.cameras.main.setBackgroundColor(0x87c7d8);

        this.ground = this.add.graphics();
        this.title = this.add
            .text(0, 0, 'City Sway', {
                fontFamily: 'Arial',
                fontSize: 42,
                color: '#ffffff',
                stroke: '#2d5c47',
                strokeThickness: 6
            })
            .setOrigin(0.5);

        this.scale.on(Scale.Events.RESIZE, this.layoutScene, this);
        this.events.once('shutdown', () => {
            this.scale.off(Scale.Events.RESIZE, this.layoutScene, this);
        });

        this.layoutScene();
    }

    private layoutScene() {
        const layout = getViewportLayout(this.scale.width, this.scale.height);

        this.cameras.main.setViewport(0, 0, layout.width, layout.height);
        this.cameras.main.setScroll(0, 0);
        this.drawTemporaryCityGround(layout);
        this.layoutTitle(layout);
    }

    private drawTemporaryCityGround(layout: ViewportLayout) {
        const ground = this.ground;

        if (!ground) {
            return;
        }

        const availableWidth = Math.max(1, layout.width - layout.safeMargin * 2);
        const availableHeight = Math.max(1, layout.height - layout.safeMargin * 3);
        const groundWidth = Math.min(availableWidth, layout.height * 1.35, 960);
        const groundHeight = Math.min(availableHeight, groundWidth * 0.56, 480);
        const halfWidth = groundWidth / 2;
        const halfHeight = groundHeight / 2;
        const centerY =
            layout.centerY + (layout.orientation === 'portrait' ? layout.height * 0.05 : 0);

        ground.clear();
        ground.fillStyle(0x6fae68, 1);
        ground.fillTriangle(
            layout.centerX,
            centerY - halfHeight,
            layout.centerX + halfWidth,
            centerY,
            layout.centerX,
            centerY + halfHeight
        );
        ground.fillTriangle(
            layout.centerX,
            centerY - halfHeight,
            layout.centerX,
            centerY + halfHeight,
            layout.centerX - halfWidth,
            centerY
        );

        ground.lineStyle(4, 0x3f7f5a, 1);
        ground.lineBetween(
            layout.centerX,
            centerY - halfHeight,
            layout.centerX + halfWidth,
            centerY
        );
        ground.lineBetween(
            layout.centerX + halfWidth,
            centerY,
            layout.centerX,
            centerY + halfHeight
        );
        ground.lineBetween(
            layout.centerX,
            centerY + halfHeight,
            layout.centerX - halfWidth,
            centerY
        );
        ground.lineBetween(
            layout.centerX - halfWidth,
            centerY,
            layout.centerX,
            centerY - halfHeight
        );
    }

    private layoutTitle(layout: ViewportLayout) {
        const title = this.title;

        if (!title) {
            return;
        }

        title.setPosition(layout.centerX, layout.centerY);
        title.setFontSize(
            Math.round(Math.min(Math.max(layout.shortSide * 0.07, 18), layout.width / 6, 52))
        );
    }
}
