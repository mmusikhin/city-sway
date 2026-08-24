import type { GameObjects, Input } from 'phaser';
import { Scale, Scene } from 'phaser';
import { drawIsometricDebugGrid } from '../../features/city/grid/debugGridRenderer';
import {
    cityGridConfig,
    type GridCoordinate,
    getCenteredGridOrigin,
    isGridCellInsideBounds,
    type ScreenCoordinate,
    screenToGridCell
} from '../../features/city/grid/isometricGrid';
import { getViewportLayout } from '../responsive';
import { SceneKey } from './sceneKeys';

export class City extends Scene {
    private debugGrid?: GameObjects.Graphics;
    private gridOrigin: ScreenCoordinate = { x: 0, y: 0 };
    private highlightedCell?: GridCoordinate;

    constructor() {
        super(SceneKey.City);
    }

    create() {
        this.cameras.main.setBackgroundColor(0x87c7d8);

        this.debugGrid = this.add.graphics();

        this.scale.on(Scale.Events.RESIZE, this.layoutScene, this);
        this.input.on('pointermove', this.updateHighlightedCell, this);
        this.input.on('pointerdown', this.updateHighlightedCell, this);
        this.events.once('shutdown', () => {
            this.scale.off(Scale.Events.RESIZE, this.layoutScene, this);
            this.input.off('pointermove', this.updateHighlightedCell, this);
            this.input.off('pointerdown', this.updateHighlightedCell, this);
        });

        this.layoutScene();
    }

    private layoutScene() {
        const layout = getViewportLayout(this.scale.width, this.scale.height);

        this.cameras.main.setViewport(0, 0, layout.width, layout.height);
        this.cameras.main.setScroll(0, 0);
        this.gridOrigin = getCenteredGridOrigin(cityGridConfig, {
            x: layout.centerX,
            y: layout.centerY + (layout.orientation === 'portrait' ? layout.safeMargin : 0)
        });
        this.drawGrid();
    }

    private updateHighlightedCell(pointer: Input.Pointer) {
        const cell = screenToGridCell(
            cityGridConfig,
            { x: pointer.x, y: pointer.y },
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
