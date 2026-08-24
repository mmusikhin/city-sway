import type { GameObjects, Input } from 'phaser';
import { Scale, Scene } from 'phaser';
import { cityCameraConfig } from '../../features/city/camera/cityCamera';
import { CityCameraInputController } from '../../features/city/camera/phaserCityCameraInput';
import { drawIsometricDebugGrid } from '../../features/city/grid/debugGridRenderer';
import {
    cityGridConfig,
    type GridCoordinate,
    getCenteredGridOrigin,
    getGridScreenBounds,
    isGridCellInsideBounds,
    type ScreenCoordinate,
    screenToGridCell
} from '../../features/city/grid/isometricGrid';
import { getViewportLayout } from '../responsive';
import { SceneKey } from './sceneKeys';

export class City extends Scene {
    private debugGrid?: GameObjects.Graphics;
    private cameraInput?: CityCameraInputController;
    private hasCenteredCamera = false;
    private readonly gridOrigin: ScreenCoordinate = getCenteredGridOrigin(cityGridConfig, {
        x: 0,
        y: 0
    });
    private highlightedCell?: GridCoordinate;

    constructor() {
        super(SceneKey.City);
    }

    create() {
        this.cameras.main.setBackgroundColor(0x87c7d8);

        this.debugGrid = this.add.graphics();
        this.cameraInput = new CityCameraInputController({
            scene: this,
            camera: this.cameras.main,
            onCameraChanged: (pointer) => {
                this.updateHighlightedCell(pointer ?? this.input.activePointer);
            }
        });
        this.cameraInput.attach();

        this.scale.on(Scale.Events.RESIZE, this.layoutScene, this);
        this.input.on('pointermove', this.updateHighlightedCell, this);
        this.input.on('pointerdown', this.updateHighlightedCell, this);
        this.events.once('shutdown', () => {
            this.scale.off(Scale.Events.RESIZE, this.layoutScene, this);
            this.input.off('pointermove', this.updateHighlightedCell, this);
            this.input.off('pointerdown', this.updateHighlightedCell, this);
            this.cameraInput?.destroy();
        });

        this.layoutScene();
    }

    private layoutScene() {
        const layout = getViewportLayout(this.scale.width, this.scale.height);
        const camera = this.cameras.main;

        camera.setViewport(0, 0, layout.width, layout.height);
        this.configureCameraBounds(layout);

        if (!this.hasCenteredCamera) {
            camera.setZoom(cityCameraConfig.initialZoom);
            camera.centerOn(0, 0);
            this.hasCenteredCamera = true;
        } else if (camera.useBounds) {
            camera.setScroll(camera.clampX(camera.scrollX), camera.clampY(camera.scrollY));
        }

        this.drawGrid();
        this.updateHighlightedCell(this.input.activePointer);
    }

    private configureCameraBounds(layout: ReturnType<typeof getViewportLayout>) {
        const camera = this.cameras.main;
        const gridBounds = getGridScreenBounds(cityGridConfig, this.gridOrigin);
        const paddingX = Math.max(layout.width, cityGridConfig.tileWidth * 2);
        const paddingY = Math.max(layout.height, cityGridConfig.tileHeight * 2);

        camera.setBounds(
            gridBounds.left - paddingX,
            gridBounds.top - paddingY,
            gridBounds.width + paddingX * 2,
            gridBounds.height + paddingY * 2
        );
    }

    private updateHighlightedCell(pointer?: Input.Pointer) {
        if (!pointer) {
            return;
        }

        const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const cell = screenToGridCell(
            cityGridConfig,
            { x: worldPoint.x, y: worldPoint.y },
            this.gridOrigin
        );

        this.highlightedCell = isGridCellInsideBounds(cityGridConfig, cell) ? cell : undefined;
        this.drawGrid();
    }

    private drawGrid() {
        const debugGrid = this.debugGrid;

        if (!debugGrid) {
            return;
        }

        drawIsometricDebugGrid(debugGrid, {
            grid: cityGridConfig,
            origin: this.gridOrigin,
            highlightedCell: this.highlightedCell
        });
    }
}
