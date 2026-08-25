import type { Cameras, GameObjects, Input } from 'phaser';
import { Scale, Scene } from 'phaser';
import {
    buildingDefinitionsById,
    testHouseDefinition
} from '../../features/city/buildings/buildingContent';
import {
    deletePlacedBuilding,
    findPlacedBuildingAtCell,
    movePlacedBuilding,
    rotatePlacedBuilding
} from '../../features/city/buildings/buildingEditing';
import {
    type BuildingEditUiAction,
    buildingEditUiIconDefinitionByAction
} from '../../features/city/buildings/buildingEditUiContent';
import {
    createPlacedBuilding,
    getBuildingFootprintCells,
    getOccupiedCellsForBuildings,
    validateBuildingPlacement
} from '../../features/city/buildings/buildingPlacement';
import {
    getBuildingWorldAnchorPoint,
    renderPlacedBuildings
} from '../../features/city/buildings/buildingRenderer';
import type {
    BuildingDefinition,
    PlacedBuilding
} from '../../features/city/buildings/buildingTypes';
import { cityCameraConfig } from '../../features/city/camera/cityCamera';
import { CityCameraInputController } from '../../features/city/camera/phaserCityCameraInput';
import { drawIsometricDebugGrid } from '../../features/city/grid/debugGridRenderer';
import {
    cityGridConfig,
    type GridCoordinate,
    getCenteredGridOrigin,
    getGridScreenBounds,
    getTileCenter,
    isGridCellInsideBounds,
    type ScreenCoordinate,
    screenToGridCell
} from '../../features/city/grid/isometricGrid';
import {
    type CityState,
    clonePlacedBuildings,
    createBuildingInstanceId,
    createInitialCityState
} from '../../features/city/state/cityState';
import { createBrowserSaveStorage } from '../../persistence/browserSaveStorage';
import {
    loadGameStateFromSerializedSave,
    serializeGameState
} from '../../persistence/gameSave';
import type { SaveStorage } from '../../persistence/saveStorage';
import { getViewportLayout } from '../responsive';
import { SceneKey } from './sceneKeys';

type CityBuildingEditMode = 'idle' | 'selected' | 'editing';

type BuildingDragState = {
    readonly originOffset: GridCoordinate;
};

export class City extends Scene {
    private static readonly editIconDisplaySize = 56;
    private static readonly editIconSpacing = 68;
    private static readonly editIconBottomInset = 24;
    private static readonly editUiDepth = 10_000;
    private static readonly maximumPlacementClickDistance = 8;

    private buildingDragState?: BuildingDragState;
    private buildingSprites: GameObjects.Image[] = [];
    private cameraInput?: CityCameraInputController;
    private debugGrid?: GameObjects.Graphics;
    private editDraftBuildings?: PlacedBuilding[];
    private editMode: CityBuildingEditMode = 'idle';
    private editUiCamera?: Cameras.Scene2D.Camera;
    private editUiSprites: GameObjects.Image[] = [];
    private hasCenteredCamera = false;
    private ignoreNextWorldPointerUp = false;
    private isEditUiPointerActive = false;
    private isMultiPointerGesture = false;
    private nextBuildingIndex = 1;
    private placedBuildings: PlacedBuilding[] = [];
    private readonly gridOrigin: ScreenCoordinate = getCenteredGridOrigin(cityGridConfig, {
        x: 0,
        y: 0
    });
    private readonly saveStorage: SaveStorage = createBrowserSaveStorage();
    private selectedInstanceId?: string;

    constructor() {
        super(SceneKey.City);
    }

    create() {
        this.cameras.main.setBackgroundColor(0x87c7d8);
        this.loadPersistedGameState();

        this.debugGrid = this.add.graphics();
        this.cameraInput = new CityCameraInputController({
            scene: this,
            camera: this.cameras.main,
            shouldHandlePointer: () =>
                this.buildingDragState === undefined && !this.isEditUiPointerActive
        });
        this.cameraInput.attach();

        this.scale.on(Scale.Events.RESIZE, this.layoutScene, this);
        this.input.on('pointerdown', this.handlePointerDown, this);
        this.input.on('pointermove', this.handlePointerMove, this);
        this.input.on('pointerup', this.handlePointerUp, this);
        this.input.keyboard?.on('keydown', this.handleKeyDown, this);
        this.events.once('shutdown', () => {
            this.scale.off(Scale.Events.RESIZE, this.layoutScene, this);
            this.input.off('pointerdown', this.handlePointerDown, this);
            this.input.off('pointermove', this.handlePointerMove, this);
            this.input.off('pointerup', this.handlePointerUp, this);
            this.input.keyboard?.off('keydown', this.handleKeyDown, this);
            this.cameraInput?.destroy();
            this.destroyEditUi();
        });

        this.layoutScene();
    }

    private layoutScene() {
        const layout = getViewportLayout(this.scale.width, this.scale.height);
        const camera = this.cameras.main;

        camera.setViewport(0, 0, layout.width, layout.height);
        this.configureEditUiCamera(layout);
        this.configureCameraBounds(layout);

        if (!this.hasCenteredCamera) {
            camera.setZoom(cityCameraConfig.initialZoom);
            camera.centerOn(0, 0);
            this.hasCenteredCamera = true;
        } else if (camera.useBounds) {
            camera.setScroll(camera.clampX(camera.scrollX), camera.clampY(camera.scrollY));
        }

        this.refreshCityView();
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
        if (this.ignoreNextWorldPointerUp || this.isEditUiPointerActive) {
            return;
        }

        this.isMultiPointerGesture = this.getActivePointerCount() > 1;

        if (this.isMultiPointerGesture) {
            this.buildingDragState = undefined;
            return;
        }

        const cell = this.getGridCellFromPointer(pointer);

        if (this.editMode === 'editing' && cell) {
            this.tryStartBuildingDrag(cell);
            return;
        }
    }

    private handlePointerMove(pointer: Input.Pointer) {
        if (this.getActivePointerCount() > 1) {
            this.isMultiPointerGesture = true;
            this.buildingDragState = undefined;
        }

        if (this.buildingDragState) {
            this.dragSelectedBuildingToPointer(pointer);
        }
    }

    private handlePointerUp(pointer: Input.Pointer) {
        if (this.ignoreNextWorldPointerUp || this.isEditUiPointerActive) {
            this.ignoreNextWorldPointerUp = false;
            this.isEditUiPointerActive = false;
            return;
        }

        if (this.buildingDragState) {
            this.buildingDragState = undefined;
            return;
        }

        if (this.isMultiPointerGesture) {
            this.isMultiPointerGesture = this.getActivePointerCount() > 0;
            return;
        }

        if (this.getPointerTravelDistance(pointer) > City.maximumPlacementClickDistance) {
            return;
        }

        this.handleGridTap(this.getGridCellFromPointer(pointer));
    }

    private handleKeyDown(event: KeyboardEvent) {
        if (this.editMode === 'editing') {
            if (event.key === 'r' || event.key === 'R') {
                this.rotateSelectedBuilding();
                return;
            }

            if (event.key === 'Delete' || event.key === 'Backspace') {
                event.preventDefault();
                this.deleteSelectedBuilding();
                return;
            }

            if (event.key === 'Escape') {
                this.cancelBuildingEditMode();
                return;
            }

            if (event.key === 'Enter') {
                this.confirmBuildingEditMode();
                return;
            }
        }

        if (event.key === 'Escape') {
            this.clearSelection();
        }
    }

    private configureEditUiCamera(layout: ReturnType<typeof getViewportLayout>) {
        if (!this.editUiCamera) {
            this.editUiCamera = this.cameras.add(
                0,
                0,
                layout.width,
                layout.height,
                false,
                'city-edit-ui'
            );
        }

        this.editUiCamera.setViewport(0, 0, layout.width, layout.height);
        this.editUiCamera.setScroll(0, 0);
        this.editUiCamera.setZoom(1);
        this.ignoreWorldObjectsInEditUiCamera();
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

    private handleGridTap(origin?: GridCoordinate) {
        if (!origin) {
            if (this.editMode !== 'editing') {
                this.clearSelection();
            }

            return;
        }

        const tappedBuilding = findPlacedBuildingAtCell(
            this.getActivePlacedBuildings(),
            buildingDefinitionsById,
            origin
        );

        if (tappedBuilding) {
            if (this.editMode !== 'editing') {
                this.selectBuilding(tappedBuilding.instanceId);
            }

            return;
        }

        if (this.editMode === 'editing') {
            return;
        }

        if (this.selectedInstanceId) {
            this.clearSelection();
        }
    }

    private buildTestHouseAtViewportCenter() {
        const origin = this.findAvailableTestHouseOriginNearViewportCenter();

        if (!origin) {
            return;
        }

        const placedBuilding = createPlacedBuilding({
            instanceId: createBuildingInstanceId(testHouseDefinition.id, this.nextBuildingIndex),
            definitionId: testHouseDefinition.id,
            origin
        });

        this.nextBuildingIndex += 1;
        this.selectedInstanceId = placedBuilding.instanceId;
        this.editDraftBuildings = clonePlacedBuildings([...this.placedBuildings, placedBuilding]);
        this.editMode = 'editing';
        this.refreshCityView();
    }

    private findAvailableTestHouseOriginNearViewportCenter() {
        const layout = getViewportLayout(this.scale.width, this.scale.height);
        const centerWorld = this.cameras.main.getWorldPoint(layout.centerX, layout.centerY);
        let bestOrigin: GridCoordinate | undefined;
        let bestDistance = Number.POSITIVE_INFINITY;

        for (let y = 0; y < cityGridConfig.rows; y += 1) {
            for (let x = 0; x < cityGridConfig.columns; x += 1) {
                const origin = { x, y };
                const validation = validateBuildingPlacement({
                    grid: cityGridConfig,
                    definition: testHouseDefinition,
                    origin,
                    placedBuildings: this.placedBuildings,
                    definitionsById: buildingDefinitionsById
                });

                if (!validation.valid) {
                    continue;
                }

                const tileCenter = getTileCenter(cityGridConfig, origin, this.gridOrigin);
                const distance =
                    (tileCenter.x - centerWorld.x) ** 2 + (tileCenter.y - centerWorld.y) ** 2;

                if (distance < bestDistance) {
                    bestOrigin = origin;
                    bestDistance = distance;
                }
            }
        }

        return bestOrigin;
    }

    private selectBuilding(instanceId: string) {
        this.editDraftBuildings = undefined;
        this.editMode = 'selected';
        this.selectedInstanceId = instanceId;
        this.refreshCityView();
        this.centerCameraOnSelectedBuilding();
    }

    private clearSelection() {
        this.buildingDragState = undefined;
        this.editDraftBuildings = undefined;
        this.editMode = 'idle';
        this.selectedInstanceId = undefined;
        this.refreshCityView();
    }

    private centerCameraOnSelectedBuilding() {
        const worldFocus = this.getSelectedBuildingFocusWorldPoint();

        if (!worldFocus) {
            return;
        }

        this.cameras.main.pan(worldFocus.x, worldFocus.y, 660, 'Cubic.easeOut', true);
    }

    private tryStartBuildingDrag(cell: GridCoordinate) {
        const selectedBuilding = this.getSelectedPlacedBuilding(this.getActivePlacedBuildings());

        if (!selectedBuilding) {
            return;
        }

        const tappedBuilding = findPlacedBuildingAtCell(
            this.getActivePlacedBuildings(),
            buildingDefinitionsById,
            cell
        );

        if (tappedBuilding?.instanceId !== selectedBuilding.instanceId) {
            return;
        }

        this.buildingDragState = {
            originOffset: {
                x: cell.x - selectedBuilding.origin.x,
                y: cell.y - selectedBuilding.origin.y
            }
        };
    }

    private dragSelectedBuildingToPointer(pointer: Input.Pointer) {
        const selectedInstanceId = this.selectedInstanceId;
        const pointerCell = this.getGridCellFromPointer(pointer);
        const dragState = this.buildingDragState;

        if (!selectedInstanceId || !pointerCell || !dragState) {
            return;
        }

        const origin = {
            x: pointerCell.x - dragState.originOffset.x,
            y: pointerCell.y - dragState.originOffset.y
        };
        const result = movePlacedBuilding({
            grid: cityGridConfig,
            placedBuildings: this.getActivePlacedBuildings(),
            definitionsById: buildingDefinitionsById,
            instanceId: selectedInstanceId,
            origin
        });

        if (!result.moved) {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(result.placedBuildings);
        this.refreshCityView();
    }

    private rotateSelectedBuilding() {
        if (this.editMode !== 'editing' || !this.selectedInstanceId) {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(
            rotatePlacedBuilding(this.getActivePlacedBuildings(), this.selectedInstanceId)
        );
        this.refreshCityView();
    }

    private deleteSelectedBuilding() {
        if (this.editMode !== 'editing' || !this.selectedInstanceId) {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(
            deletePlacedBuilding(this.getActivePlacedBuildings(), this.selectedInstanceId)
        );
        this.refreshCityView();
    }

    private enterBuildingEditMode() {
        if (!this.selectedInstanceId || this.editMode === 'editing') {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(this.placedBuildings);
        this.editMode = 'editing';
        this.refreshCityView();
    }

    private confirmBuildingEditMode() {
        if (this.editMode !== 'editing' || !this.editDraftBuildings) {
            return;
        }

        this.placedBuildings = clonePlacedBuildings(this.editDraftBuildings);
        this.editDraftBuildings = undefined;
        this.selectedInstanceId = undefined;
        this.editMode = 'idle';
        this.saveCurrentGameState();
        this.refreshCityView();
    }

    private cancelBuildingEditMode() {
        if (this.editMode !== 'editing') {
            return;
        }

        this.buildingDragState = undefined;
        this.editDraftBuildings = undefined;
        const selectedStillExists = this.placedBuildings.some(
            (building) => building.instanceId === this.selectedInstanceId
        );

        this.editMode = selectedStillExists ? 'selected' : 'idle';
        this.selectedInstanceId = selectedStillExists ? this.selectedInstanceId : undefined;
        this.refreshCityView();
    }

    private handleEditUiAction(action: BuildingEditUiAction) {
        switch (action) {
            case 'build':
                this.buildTestHouseAtViewportCenter();
                break;
            case 'enterEdit':
                this.enterBuildingEditMode();
                break;
            case 'confirm':
                this.confirmBuildingEditMode();
                break;
            case 'rotate':
                this.rotateSelectedBuilding();
                break;
            case 'delete':
                this.deleteSelectedBuilding();
                break;
            case 'cancel':
                this.cancelBuildingEditMode();
                break;
        }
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
                this.getActivePlacedBuildings(),
                buildingDefinitionsById
            ),
            selectedCells: this.getSelectedBuildingFootprintCells()
        });
    }

    private refreshCityView() {
        this.drawGrid();
        this.renderBuildings();
        this.renderEditUi();
    }

    private getSelectedBuildingFootprintCells() {
        const selectedBuilding = this.getSelectedPlacedBuilding(this.getActivePlacedBuildings());
        const definition = this.getBuildingDefinition(selectedBuilding);

        return selectedBuilding && definition
            ? getBuildingFootprintCells(definition, selectedBuilding.origin)
            : [];
    }

    private renderBuildings() {
        for (const sprite of this.buildingSprites) {
            sprite.destroy();
        }

        this.buildingSprites = renderPlacedBuildings({
            scene: this,
            placedBuildings: this.getActivePlacedBuildings(),
            definitionsById: buildingDefinitionsById,
            grid: cityGridConfig,
            origin: this.gridOrigin,
            selectedInstanceId: this.selectedInstanceId
        });
        this.ignoreWorldObjectsInEditUiCamera();
    }

    private renderEditUi() {
        this.destroyEditUi();

        const actions = this.getEditUiActions();

        this.editUiSprites = actions.map((action) => this.createEditUiButton(action));
        this.layoutEditUi();
    }

    private getEditUiActions(): readonly BuildingEditUiAction[] {
        if (this.editMode === 'editing') {
            return ['confirm', 'rotate', 'delete', 'cancel'];
        }

        return this.selectedInstanceId ? ['enterEdit'] : ['build'];
    }

    private createEditUiButton(action: BuildingEditUiAction) {
        const iconDefinition = buildingEditUiIconDefinitionByAction.get(action);

        if (!iconDefinition) {
            throw new Error(`Missing building edit UI icon definition for ${action}`);
        }

        const button = this.add
            .image(0, 0, iconDefinition.key)
            .setDepth(City.editUiDepth)
            .setInteractive({ useHandCursor: true });

        this.cameras.main.ignore(button);

        button.on('pointerdown', () => {
            this.isEditUiPointerActive = true;
            this.ignoreNextWorldPointerUp = true;
        });
        button.on('pointerup', () => {
            this.handleEditUiAction(action);
            this.isEditUiPointerActive = false;
        });
        button.on('pointerupoutside', () => {
            this.isEditUiPointerActive = false;
        });

        return button;
    }

    private destroyEditUi() {
        for (const sprite of this.editUiSprites) {
            sprite.destroy();
        }

        this.editUiSprites = [];
    }

    private layoutEditUi() {
        if (this.editUiSprites.length === 0) {
            return;
        }

        const layout = getViewportLayout(this.scale.width, this.scale.height);
        const halfGroupWidth =
            ((this.editUiSprites.length - 1) * City.editIconSpacing) / 2 +
            City.editIconDisplaySize / 2;
        const minX = layout.safeMargin + halfGroupWidth;
        const maxX = layout.width - layout.safeMargin - halfGroupWidth;
        const minY = layout.safeMargin + City.editIconDisplaySize / 2;
        const maxY = layout.height - layout.safeMargin - City.editIconDisplaySize / 2;
        const centerX = this.clamp(layout.centerX, minX, Math.max(minX, maxX));
        const centerY = this.clamp(maxY - City.editIconBottomInset, minY, Math.max(minY, maxY));
        const firstX = centerX - ((this.editUiSprites.length - 1) * City.editIconSpacing) / 2;

        this.editUiSprites.forEach((sprite, index) => {
            sprite.setDisplaySize(City.editIconDisplaySize, City.editIconDisplaySize);
            sprite.setPosition(firstX + index * City.editIconSpacing, centerY);
        });
    }

    private ignoreWorldObjectsInEditUiCamera() {
        const camera = this.editUiCamera;

        if (!camera) {
            return;
        }

        if (this.debugGrid) {
            camera.ignore(this.debugGrid);
        }

        if (this.buildingSprites.length > 0) {
            camera.ignore(this.buildingSprites);
        }
    }

    private getSelectedBuildingFocusWorldPoint(): ScreenCoordinate | undefined {
        const selectedSprite = this.buildingSprites.find(
            (sprite) => sprite.name === this.selectedInstanceId
        );

        if (selectedSprite) {
            const bounds = selectedSprite.getBounds();

            return {
                x: bounds.x + bounds.width / 2,
                y: bounds.y + bounds.height / 2
            };
        }

        const selectedBuilding = this.getSelectedPlacedBuilding(this.getActivePlacedBuildings());
        const definition = this.getBuildingDefinition(selectedBuilding);

        if (!selectedBuilding || !definition) {
            return undefined;
        }

        return getBuildingWorldAnchorPoint(
            definition,
            selectedBuilding,
            cityGridConfig,
            this.gridOrigin
        );
    }

    private getActivePlacedBuildings(): readonly PlacedBuilding[] {
        return this.editDraftBuildings ?? this.placedBuildings;
    }

    private getSelectedPlacedBuilding(placedBuildings: readonly PlacedBuilding[]) {
        return placedBuildings.find((building) => building.instanceId === this.selectedInstanceId);
    }

    private getBuildingDefinition(placedBuilding?: PlacedBuilding): BuildingDefinition | undefined {
        return placedBuilding
            ? buildingDefinitionsById.get(placedBuilding.definitionId)
            : undefined;
    }

    private loadPersistedGameState() {
        try {
            const result = loadGameStateFromSerializedSave(this.saveStorage.load());

            if (result.status === 'loaded') {
                this.applyCityState(result.state.city);
                return;
            }

            if (result.status === 'invalid') {
                console.warn(`City Sway save ignored: ${result.reason}.`);
            }
        } catch (error) {
            console.warn('City Sway save load failed.', error);
        }

        this.applyCityState(createInitialCityState());
    }

    private saveCurrentGameState() {
        try {
            this.saveStorage.save(
                serializeGameState({
                    city: this.getCurrentCityState()
                })
            );
        } catch (error) {
            console.warn('City Sway save failed.', error);
        }
    }

    private applyCityState(cityState: CityState) {
        this.placedBuildings = clonePlacedBuildings(cityState.placedBuildings);
        this.nextBuildingIndex = cityState.nextBuildingIndex;
    }

    private getCurrentCityState(): CityState {
        return {
            placedBuildings: clonePlacedBuildings(this.placedBuildings),
            nextBuildingIndex: this.nextBuildingIndex
        };
    }

    private clamp(value: number, min: number, max: number) {
        return Math.min(Math.max(value, min), max);
    }
}
