import type { GameObjects, Input } from 'phaser';
import { Scale, Scene } from 'phaser';
import {
    buildingDefinitionsById,
    initialPlacedBuildings,
    testHouseDefinition
} from '../../features/city/buildings/buildingContent';
import {
    createPlacedBuilding,
    getOccupiedCellsForBuildings,
    validateBuildingPlacement
} from '../../features/city/buildings/buildingPlacement';
import { renderPlacedBuildings } from '../../features/city/buildings/buildingRenderer';
import type { PlacedBuilding } from '../../features/city/buildings/buildingTypes';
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
    private static readonly maximumPlacementClickDistance = 8;

    private debugGrid?: GameObjects.Graphics;
    private buildingSprites: GameObjects.Image[] = [];
    private cameraInput?: CityCameraInputController;
    private hasCenteredCamera = false;
    private isMultiPointerGesture = false;
    private readonly gridOrigin: ScreenCoordinate = getCenteredGridOrigin(cityGridConfig, {
        x: 0,
        y: 0
    });
    private highlightedCell?: GridCoordinate;
    private nextBuildingIndex = initialPlacedBuildings.length + 1;
    private placedBuildings: PlacedBuilding[] = initialPlacedBuildings.map((building) => ({
        instanceId: building.instanceId,
        definitionId: building.definitionId,
        origin: { ...building.origin },
        orientation: building.orientation
    }));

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
        this.input.on('pointerdown', this.handlePointerDown, this);
        this.input.on('pointermove', this.handlePointerMove, this);
        this.input.on('pointerup', this.handlePointerUp, this);
        this.events.once('shutdown', () => {
            this.scale.off(Scale.Events.RESIZE, this.layoutScene, this);
            this.input.off('pointerdown', this.handlePointerDown, this);
            this.input.off('pointermove', this.handlePointerMove, this);
            this.input.off('pointerup', this.handlePointerUp, this);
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
        this.renderBuildings();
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

    private handlePointerDown(pointer: Input.Pointer) {
        this.isMultiPointerGesture = this.getActivePointerCount() > 1;
        this.updateHighlightedCell(pointer);
    }

    private handlePointerMove(pointer: Input.Pointer) {
        if (this.getActivePointerCount() > 1) {
            this.isMultiPointerGesture = true;
        }

        this.updateHighlightedCell(pointer);
    }

    private handlePointerUp(pointer: Input.Pointer) {
        if (this.isMultiPointerGesture) {
            this.isMultiPointerGesture = this.getActivePointerCount() > 0;
            return;
        }

        if (this.getPointerTravelDistance(pointer) > City.maximumPlacementClickDistance) {
            return;
        }

        this.tryPlaceTestHouse(pointer);
    }

    private updateHighlightedCell(pointer?: Input.Pointer) {
        this.highlightedCell = this.getGridCellFromPointer(pointer);
        this.drawGrid();
    }

    private getGridCellFromPointer(pointer?: Input.Pointer) {
        if (!pointer) {
            return undefined;
        }

        const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const cell = screenToGridCell(
            cityGridConfig,
            { x: worldPoint.x, y: worldPoint.y },
            this.gridOrigin
        );

        return isGridCellInsideBounds(cityGridConfig, cell) ? cell : undefined;
    }

    private getActivePointerCount() {
        return this.input.manager.pointers.filter((pointer) => pointer.isDown).length;
    }

    private getPointerTravelDistance(pointer: Input.Pointer) {
        return Math.hypot(pointer.x - pointer.downX, pointer.y - pointer.downY);
    }

    private tryPlaceTestHouse(pointer: Input.Pointer) {
        const origin = this.getGridCellFromPointer(pointer);

        if (!origin) {
            return;
        }

        const validation = validateBuildingPlacement({
            grid: cityGridConfig,
            definition: testHouseDefinition,
            origin,
            placedBuildings: this.placedBuildings,
            definitionsById: buildingDefinitionsById
        });

        if (!validation.valid) {
            return;
        }

        this.placedBuildings = [
            ...this.placedBuildings,
            createPlacedBuilding({
                instanceId: `test_house_${String(this.nextBuildingIndex).padStart(3, '0')}`,
                definitionId: testHouseDefinition.id,
                origin
            })
        ];
        this.nextBuildingIndex += 1;
        this.highlightedCell = origin;
        this.drawGrid();
        this.renderBuildings();
    }

    private drawGrid() {
        const debugGrid = this.debugGrid;

        if (!debugGrid) {
            return;
        }

        drawIsometricDebugGrid(debugGrid, {
            grid: cityGridConfig,
            origin: this.gridOrigin,
            occupiedCells: getOccupiedCellsForBuildings(
                this.placedBuildings,
                buildingDefinitionsById
            ),
            highlightedCell: this.highlightedCell
        });
    }

    private renderBuildings() {
        for (const sprite of this.buildingSprites) {
            sprite.destroy();
        }

        this.buildingSprites = renderPlacedBuildings({
            scene: this,
            placedBuildings: this.placedBuildings,
            definitionsById: buildingDefinitionsById,
            grid: cityGridConfig,
            origin: this.gridOrigin
        });
    }
}
