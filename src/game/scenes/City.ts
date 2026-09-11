import type { Cameras, GameObjects, Input } from 'phaser';
import { Scale, Scene } from 'phaser';
import {
    buildingDefinitionsById,
    getDefaultBuildingDefinitionForCategory
} from '../../features/city/buildings/buildingContent';
import {
    deletePlacedBuilding,
    findPlacedBuildingAtCell,
    movePlacedBuildingDraft,
    rotatePlacedBuilding
} from '../../features/city/buildings/buildingEditing';
import {
    createBuildingPlacementValidator,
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
    BuildingCategory,
    BuildingDefinition,
    PlacedBuilding
} from '../../features/city/buildings/buildingTypes';
import { cityCameraConfig } from '../../features/city/camera/cityCamera';
import { CityCameraInputController } from '../../features/city/camera/phaserCityCameraInput';
import {
    debugGridDepth,
    debugGridGroundColor,
    drawIsometricDebugGrid,
    type GridCellRange,
    getVisibleGridCellRange
} from '../../features/city/grid/debugGridRenderer';
import {
    cityGridConfig,
    type GridCoordinate,
    getCenteredGridOrigin,
    getGridCoordinateKey,
    getGridScreenBounds,
    getTileCenter,
    isGridCellInsideBounds,
    type ScreenBounds,
    type ScreenCoordinate,
    screenToGridCell
} from '../../features/city/grid/isometricGrid';
import { addRoad, clonePlacedRoads, removeRoad } from '../../features/city/roads/roadEditing';
import { renderPlacedRoads } from '../../features/city/roads/roadRenderer';
import type { PlacedRoad, RoadEditTool } from '../../features/city/roads/roadTypes';
import {
    advanceCityEconomy,
    canPurchaseBuilding,
    collectCityIncome,
    commitCityBuildings,
    createInitialEconomy,
    getCityStatistics
} from '../../features/city/simulation/cityEconomy';
import {
    type CityState,
    clonePlacedBuildings,
    createBuildingInstanceId,
    createInitialCityState
} from '../../features/city/state/cityState';
import {
    CityEconomyUi,
    formatCityNumber,
    getBuildingPurchaseMessage
} from '../../features/city/ui/cityEconomyUi';
import {
    type CityEditUiAction,
    cityBuildingCategoryByAction,
    cityEditUiIconDefinitionByAction
} from '../../features/city/ui/cityEditUiContent';
import { createBrowserSaveStorage } from '../../persistence/browserSaveStorage';
import { loadGameStateFromSerializedSave, serializeGameState } from '../../persistence/gameSave';
import type { SaveStorage } from '../../persistence/saveStorage';
import { getViewportLayout } from '../responsive';
import { SceneKey } from './sceneKeys';

type CityEditMode =
    | 'idle'
    | 'buildingCatalog'
    | 'buildingSelected'
    | 'buildingEditing'
    | 'roadEditing';

type BuildingDragState = {
    readonly originOffset: GridCoordinate;
};

type CityEditUiButton = {
    readonly action: CityEditUiAction;
    readonly sprite: GameObjects.Image;
};

export class City extends Scene {
    private static readonly editIconDisplaySize = 56;
    private static readonly editIconSpacing = 68;
    private static readonly editIconBottomInset = 24;
    private static readonly editUiDepth = 10_000;
    private static readonly maximumPlacementClickDistance = 8;
    private static readonly groundVisualLineMarginCells = 4;

    private buildingDragState?: BuildingDragState;
    private buildingSprites: GameObjects.Image[] = [];
    private cameraInput?: CityCameraInputController;
    private debugGrid?: GameObjects.Graphics;
    private debugGridRangeKey?: string;
    private debugGridRenderKey?: string;
    private editDraftBuildings?: PlacedBuilding[];
    private editDraftRoads?: PlacedRoad[];
    private editMode: CityEditMode = 'idle';
    private editUiButtons: CityEditUiButton[] = [];
    private editUiCamera?: Cameras.Scene2D.Camera;
    private editUiHighlights: GameObjects.Graphics[] = [];
    private economyUi?: CityEconomyUi;
    private lastUiUpdateAt = 0;
    private hasCenteredCamera = false;
    private ignoreNextWorldPointerUp = false;
    private isEditUiPointerActive = false;
    private isMultiPointerGesture = false;
    private nextBuildingIndex = 1;
    private economy = createInitialEconomy();
    private saveBlocked = false;
    private lastEconomySaveAt = 0;
    private placedBuildings: PlacedBuilding[] = [];
    private placedRoads: PlacedRoad[] = [];
    private readonly gridOrigin: ScreenCoordinate = getCenteredGridOrigin(cityGridConfig, {
        x: 0,
        y: 0
    });
    private roadEditTool: RoadEditTool = 'add';
    private roadSprites: GameObjects.Image[] = [];
    private readonly saveStorage: SaveStorage = createBrowserSaveStorage();
    private selectedBuildCategory: BuildingCategory = 'residential';
    private selectedInstanceId?: string;

    constructor() {
        super(SceneKey.City);
    }

    create() {
        this.cameras.main.setBackgroundColor(debugGridGroundColor);
        this.economyUi = new CityEconomyUi({
            build: (id) => this.buildSelectedBuildingAtViewportCenter(id),
            collect: (id) => this.collectIncome(id),
            close: () => {
                if (this.editMode === 'buildingEditing') this.cancelBuildingEditMode();
                else if (this.editMode === 'roadEditing') this.cancelRoadEditMode();
                else this.clearSelection();
            }
        });
        this.loadPersistedGameState();
        this.applyCityState(advanceCityEconomy(this.getCurrentCityState(), Date.now()));
        this.saveCurrentGameState();
        document.addEventListener('visibilitychange', this.handleVisibilityChange);
        window.addEventListener('pagehide', this.handlePageHide);

        this.debugGrid = this.add.graphics().setDepth(debugGridDepth);
        this.cameraInput = new CityCameraInputController({
            scene: this,
            camera: this.cameras.main,
            onCameraChanged: () => this.drawGrid(),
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
            this.saveCurrentGameState();
            document.removeEventListener('visibilitychange', this.handleVisibilityChange);
            window.removeEventListener('pagehide', this.handlePageHide);
            this.scale.off(Scale.Events.RESIZE, this.layoutScene, this);
            this.input.off('pointerdown', this.handlePointerDown, this);
            this.input.off('pointermove', this.handlePointerMove, this);
            this.input.off('pointerup', this.handlePointerUp, this);
            this.input.keyboard?.off('keydown', this.handleKeyDown, this);
            this.cameraInput?.destroy();
            this.destroyEditUi();
            this.economyUi?.destroy();
            this.economyUi = undefined;
        });

        this.layoutScene();
    }

    update() {
        this.drawGrid();
        const now = Date.now();
        if (now - this.lastEconomySaveAt >= 15_000) this.saveCurrentGameState();
        if (now - this.lastUiUpdateAt >= 250) this.updateEconomyUi();
        this.economyUi?.positionMarkers(this.buildingSprites, this.cameras.main);
    }

    private updateEconomyUi() {
        const selected = this.getSelectedPlacedBuilding(this.getActivePlacedBuildings());
        this.economyUi?.update({
            stats: this.getCityStatistics(),
            mode: this.editMode,
            category: this.selectedBuildCategory,
            selected,
            selectedDefinition: this.getBuildingDefinition(selected),
            validPlacement: this.editMode !== 'buildingEditing' || this.canConfirmBuildingEditMode()
        });
        this.lastUiUpdateAt = Date.now();
    }

    private readonly handleVisibilityChange = () => this.saveCurrentGameState();
    private readonly handlePageHide = () => this.saveCurrentGameState();

    getCityStatistics() {
        return getCityStatistics(advanceCityEconomy(this.getCurrentCityState(), Date.now()));
    }

    collectIncome(instanceId?: string) {
        const result = collectCityIncome(this.getCurrentCityState(), Date.now(), instanceId);
        this.applyCityState(result.city);
        this.saveCurrentGameState();
        this.economyUi?.showMessage(
            result.collected > 0
                ? `Собрано ${formatCityNumber(result.collected)} монет`
                : 'Доход пока недоступен для сбора'
        );
        this.updateEconomyUi();
        return result.collected;
    }

    private layoutScene() {
        const layout = getViewportLayout(this.scale.width, this.scale.height);
        const camera = this.cameras.main;

        camera.setViewport(0, 0, layout.width, layout.height);
        this.configureEditUiCamera(layout);
        this.configureCameraBounds();

        if (!this.hasCenteredCamera) {
            camera.setZoom(cityCameraConfig.initialZoom);
            const initialCameraCenter = this.getInitialCameraCenter();

            camera.centerOn(initialCameraCenter.x, initialCameraCenter.y);
            camera.setScroll(camera.clampX(camera.scrollX), camera.clampY(camera.scrollY));
            this.hasCenteredCamera = true;
        } else if (camera.useBounds) {
            camera.setScroll(camera.clampX(camera.scrollX), camera.clampY(camera.scrollY));
        }

        this.refreshCityView();
    }

    private getInitialCameraCenter(): ScreenCoordinate {
        const firstBuilding = this.placedBuildings[0];

        if (firstBuilding) {
            const definition = buildingDefinitionsById.get(firstBuilding.definitionId);

            return definition
                ? getBuildingWorldAnchorPoint(
                      definition,
                      firstBuilding,
                      cityGridConfig,
                      this.gridOrigin
                  )
                : getTileCenter(cityGridConfig, firstBuilding.origin, this.gridOrigin);
        }

        const firstRoad = this.placedRoads[0];

        return firstRoad
            ? getTileCenter(cityGridConfig, firstRoad, this.gridOrigin)
            : { x: 0, y: 0 };
    }

    private configureCameraBounds() {
        const camera = this.cameras.main;
        const gridBounds = getGridScreenBounds(cityGridConfig, this.gridOrigin);

        camera.setBounds(gridBounds.left, gridBounds.top, gridBounds.width, gridBounds.height);
    }

    private getVisibleGroundBounds(): ScreenBounds {
        const camera = this.cameras.main;
        const points = [
            camera.getWorldPoint(0, 0),
            camera.getWorldPoint(camera.width, 0),
            camera.getWorldPoint(camera.width, camera.height),
            camera.getWorldPoint(0, camera.height)
        ];
        const left = Math.min(...points.map((point) => point.x));
        const right = Math.max(...points.map((point) => point.x));
        const top = Math.min(...points.map((point) => point.y));
        const bottom = Math.max(...points.map((point) => point.y));

        return {
            left,
            top,
            right,
            bottom,
            width: right - left,
            height: bottom - top
        };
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

        if (this.editMode === 'buildingEditing' && cell) {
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
        if (event.target instanceof HTMLElement && event.target.closest('.city-ui')) return;
        if (event.key === 'Escape') {
            this.economyUi?.closePanel();
            return;
        }
        if (this.editMode === 'buildingEditing') {
            if (event.key === 'r' || event.key === 'R') {
                this.rotateSelectedBuilding();
                return;
            }

            if (event.key === 'Delete' || event.key === 'Backspace') {
                event.preventDefault();
                this.deleteSelectedBuilding();
                return;
            }

            if (event.key === 'Enter') {
                this.confirmBuildingEditMode();
                return;
            }
        }

        if (this.editMode === 'roadEditing') {
            if (event.key === 'Enter') {
                this.confirmRoadEditMode();
                return;
            }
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
        if (this.economyUi?.closeStatisticsFromWorldTap()) {
            return;
        }

        if (this.editMode === 'buildingCatalog') {
            this.clearSelection();
            return;
        }

        if (!origin) {
            if (this.editMode !== 'buildingEditing' && this.editMode !== 'roadEditing') {
                this.clearSelection();
            }

            return;
        }

        if (this.editMode === 'roadEditing') {
            this.handleRoadEditGridTap(origin);
            return;
        }

        const tappedBuilding = findPlacedBuildingAtCell(
            this.getActivePlacedBuildings(),
            buildingDefinitionsById,
            origin
        );

        if (tappedBuilding) {
            if (this.editMode !== 'buildingEditing') {
                const business = this.getCityStatistics().buildings.find(
                    (building) => building.instanceId === tappedBuilding.instanceId
                );

                if (business?.canCollect) {
                    this.collectIncome(tappedBuilding.instanceId);
                    return;
                }

                this.selectBuilding(tappedBuilding.instanceId);
            }

            return;
        }

        if (this.editMode === 'buildingEditing') {
            return;
        }

        if (this.selectedInstanceId) {
            this.clearSelection();
        }
    }

    private buildSelectedBuildingAtViewportCenter(definitionId?: string) {
        const definition = definitionId
            ? buildingDefinitionsById.get(definitionId)
            : this.getSelectedBuildDefinition();
        if (!definition || this.editMode !== 'buildingCatalog') return;
        if (!canPurchaseBuilding(this.getCurrentCityState(), definition)) {
            this.economyUi?.showMessage(
                getBuildingPurchaseMessage(definition, this.getCityStatistics())
            );
            return;
        }
        const origin = this.findAvailableBuildingOriginNearViewportCenter(definition);

        if (!origin) {
            this.economyUi?.showMessage(
                'Рядом нет свободного места. Переместите камеру и попробуйте снова.'
            );
            return;
        }

        const placedBuilding = createPlacedBuilding({
            instanceId: createBuildingInstanceId(definition.id, this.nextBuildingIndex),
            definitionId: definition.id,
            origin
        });

        this.nextBuildingIndex += 1;
        this.selectedInstanceId = placedBuilding.instanceId;
        this.editDraftBuildings = clonePlacedBuildings([...this.placedBuildings, placedBuilding]);
        this.editMode = 'buildingEditing';
        this.refreshCityView();
    }

    private findAvailableBuildingOriginNearViewportCenter(definition: BuildingDefinition) {
        const layout = getViewportLayout(this.scale.width, this.scale.height);
        const centerWorld = this.cameras.main.getWorldPoint(layout.centerX, layout.centerY);
        const validateOrigin = createBuildingPlacementValidator({
            grid: cityGridConfig,
            definition,
            placedBuildings: this.placedBuildings,
            definitionsById: buildingDefinitionsById,
            blockedCells: this.placedRoads
        });
        let bestOrigin: GridCoordinate | undefined;
        let bestDistance = Number.POSITIVE_INFINITY;

        for (let y = 0; y < cityGridConfig.rows; y += 1) {
            for (let x = 0; x < cityGridConfig.columns; x += 1) {
                const origin = { x, y };
                const validation = validateOrigin(origin);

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

    private enterBuildingCatalogMode() {
        this.buildingDragState = undefined;
        this.editDraftBuildings = undefined;
        this.editDraftRoads = undefined;
        this.editMode = 'buildingCatalog';
        this.selectedBuildCategory = 'residential';
        this.selectedInstanceId = undefined;
        this.refreshCityView();
    }

    private selectBuildCategory(category: BuildingCategory) {
        if (this.editMode !== 'buildingCatalog') {
            return;
        }

        this.selectedBuildCategory = category;
        this.refreshCityView();
    }

    private selectBuilding(instanceId: string) {
        this.editDraftBuildings = undefined;
        this.editMode = 'buildingSelected';
        this.selectedInstanceId = instanceId;
        this.refreshCityView();
        this.centerCameraOnSelectedBuilding();
    }

    private clearSelection() {
        this.buildingDragState = undefined;
        this.editDraftBuildings = undefined;
        this.editDraftRoads = undefined;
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
        const selectedDefinition = this.getBuildingDefinition(selectedBuilding);

        if (!selectedBuilding || !selectedDefinition) {
            return;
        }

        const containsSelectedBuildingCell = getBuildingFootprintCells(
            selectedDefinition,
            selectedBuilding.origin
        ).some((footprintCell) => footprintCell.x === cell.x && footprintCell.y === cell.y);

        if (!containsSelectedBuildingCell) {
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
        const selectedBuilding = this.getSelectedPlacedBuilding(this.getActivePlacedBuildings());

        if (selectedBuilding?.origin.x === origin.x && selectedBuilding.origin.y === origin.y) {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(
            movePlacedBuildingDraft(this.getActivePlacedBuildings(), selectedInstanceId, origin)
        );
        this.refreshCityView();
    }

    private rotateSelectedBuilding() {
        if (this.editMode !== 'buildingEditing' || !this.selectedInstanceId) {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(
            rotatePlacedBuilding(this.getActivePlacedBuildings(), this.selectedInstanceId)
        );
        this.refreshCityView();
    }

    private deleteSelectedBuilding() {
        if (this.editMode !== 'buildingEditing' || !this.selectedInstanceId) {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(
            deletePlacedBuilding(this.getActivePlacedBuildings(), this.selectedInstanceId)
        );
        this.refreshCityView();
    }

    private enterBuildingEditMode() {
        if (!this.selectedInstanceId || this.editMode === 'buildingEditing') {
            return;
        }

        this.editDraftBuildings = clonePlacedBuildings(this.placedBuildings);
        this.editMode = 'buildingEditing';
        this.refreshCityView();
    }

    private confirmBuildingEditMode() {
        if (
            this.editMode !== 'buildingEditing' ||
            !this.editDraftBuildings ||
            !this.canConfirmBuildingEditMode()
        ) {
            return;
        }

        const committed = commitCityBuildings(
            this.getCurrentCityState(),
            this.editDraftBuildings,
            Date.now()
        );
        if (!committed) {
            this.economyUi?.showMessage('Недостаточно монет или уровень здания ещё не открыт.');
            return;
        }
        this.applyCityState(committed);
        this.editDraftBuildings = undefined;
        this.selectedInstanceId = undefined;
        this.editMode = 'idle';
        this.saveCurrentGameState();
        this.refreshCityView();
    }

    private cancelBuildingEditMode() {
        if (this.editMode !== 'buildingEditing') {
            return;
        }

        this.buildingDragState = undefined;
        this.editDraftBuildings = undefined;
        const selectedStillExists = this.placedBuildings.some(
            (building) => building.instanceId === this.selectedInstanceId
        );

        this.editMode = selectedStillExists ? 'buildingSelected' : 'idle';
        this.selectedInstanceId = selectedStillExists ? this.selectedInstanceId : undefined;
        this.refreshCityView();
    }

    private enterRoadEditMode() {
        this.buildingDragState = undefined;
        this.editDraftBuildings = undefined;
        this.editDraftRoads = clonePlacedRoads(this.placedRoads);
        this.editMode = 'roadEditing';
        this.roadEditTool = 'add';
        this.selectedInstanceId = undefined;
        this.refreshCityView();
    }

    private confirmRoadEditMode() {
        if (this.editMode !== 'roadEditing' || !this.editDraftRoads) {
            return;
        }

        const now = Date.now();
        const advanced = advanceCityEconomy(this.getCurrentCityState(), now);
        this.applyCityState(
            advanceCityEconomy(
                { ...advanced, placedRoads: clonePlacedRoads(this.editDraftRoads) },
                now
            )
        );
        this.editDraftRoads = undefined;
        this.editMode = 'idle';
        this.roadEditTool = 'add';
        this.saveCurrentGameState();
        this.refreshCityView();
    }

    private cancelRoadEditMode() {
        if (this.editMode !== 'roadEditing') {
            return;
        }

        this.editDraftRoads = undefined;
        this.editMode = 'idle';
        this.roadEditTool = 'add';
        this.refreshCityView();
    }

    private handleRoadEditGridTap(cell: GridCoordinate) {
        const draftRoads = this.editDraftRoads ?? clonePlacedRoads(this.placedRoads);
        const result =
            this.roadEditTool === 'add'
                ? addRoad({
                      grid: cityGridConfig,
                      roads: draftRoads,
                      cell,
                      blockedCells: getOccupiedCellsForBuildings(
                          this.placedBuildings,
                          buildingDefinitionsById
                      )
                  })
                : removeRoad({
                      grid: cityGridConfig,
                      roads: draftRoads,
                      cell
                  });

        if (!result.changed) {
            return;
        }

        this.editDraftRoads = clonePlacedRoads(result.roads);
        this.refreshCityView();
    }

    private handleEditUiAction(action: CityEditUiAction) {
        const buildingCategory = cityBuildingCategoryByAction.get(action);

        if (buildingCategory) {
            this.selectBuildCategory(buildingCategory);
            return;
        }

        switch (action) {
            case 'build':
                this.enterBuildingCatalogMode();
                break;
            case 'buildRoad':
                this.enterRoadEditMode();
                break;
            case 'roadAdd':
                this.roadEditTool = 'add';
                this.refreshCityView();
                break;
            case 'roadRemove':
                this.roadEditTool = 'remove';
                this.refreshCityView();
                break;
            case 'enterEdit':
                this.enterBuildingEditMode();
                break;
            case 'confirm':
                if (this.editMode === 'roadEditing') {
                    this.confirmRoadEditMode();
                } else {
                    this.confirmBuildingEditMode();
                }
                break;
            case 'rotate':
                this.rotateSelectedBuilding();
                break;
            case 'delete':
                this.deleteSelectedBuilding();
                break;
            case 'cancel':
                if (this.editMode === 'roadEditing') {
                    this.cancelRoadEditMode();
                } else {
                    this.cancelBuildingEditMode();
                }
                break;
        }
    }

    private drawGrid(shouldCheckContent = false) {
        const debugGrid = this.debugGrid;

        if (!debugGrid) {
            return;
        }
        const visualBounds = this.getVisibleGroundBounds();
        const visibleCellRange = getVisibleGridCellRange(
            cityGridConfig,
            this.gridOrigin,
            visualBounds,
            City.groundVisualLineMarginCells
        );
        const rangeKey = this.getDebugGridRangeKey(visibleCellRange);

        if (!shouldCheckContent && rangeKey === this.debugGridRangeKey) {
            return;
        }

        const selectedCells = this.getSelectedBuildingFootprintCells();
        const renderKey = this.getDebugGridRenderKey(visibleCellRange, selectedCells);

        if (renderKey === this.debugGridRenderKey) {
            this.debugGridRangeKey = rangeKey;
            return;
        }

        this.debugGridRangeKey = rangeKey;
        this.debugGridRenderKey = renderKey;

        drawIsometricDebugGrid(debugGrid, {
            grid: cityGridConfig,
            origin: this.gridOrigin,
            visualBounds,
            visibleCellRange,
            visualMarginCells: City.groundVisualLineMarginCells,
            selectedCells
        });
    }

    private getDebugGridRangeKey(visibleCellRange: GridCellRange) {
        return [
            visibleCellRange.minX,
            visibleCellRange.maxX,
            visibleCellRange.minY,
            visibleCellRange.maxY
        ].join(':');
    }

    private getDebugGridRenderKey(
        visibleCellRange: GridCellRange,
        selectedCells: readonly GridCoordinate[]
    ) {
        return [
            visibleCellRange.minX,
            visibleCellRange.maxX,
            visibleCellRange.minY,
            visibleCellRange.maxY,
            this.getCellRenderKey(selectedCells)
        ].join('|');
    }

    private getCellRenderKey(cells: readonly GridCoordinate[]) {
        return cells
            .map((cell) => getGridCoordinateKey(cell))
            .sort()
            .join(',');
    }

    private refreshCityView() {
        this.drawGrid(true);
        this.renderRoads();
        this.renderBuildings();
        this.renderEditUi();
        this.updateEconomyUi();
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
            selectedInstanceId: this.selectedInstanceId,
            invalidInstanceId: this.getInvalidSelectedBuildingInstanceId(),
            depthTieBreakerInstanceId:
                this.editMode === 'buildingEditing' ? this.selectedInstanceId : undefined
        });
        this.ignoreWorldObjectsInEditUiCamera();
    }

    private renderRoads() {
        for (const sprite of this.roadSprites) {
            sprite.destroy();
        }

        this.roadSprites = renderPlacedRoads({
            scene: this,
            roads: this.getActivePlacedRoads(),
            grid: cityGridConfig,
            origin: this.gridOrigin
        });
        this.ignoreWorldObjectsInEditUiCamera();
    }

    private renderEditUi() {
        this.destroyEditUi();

        const actions = this.getEditUiActions();

        this.editUiButtons = actions.map((action) => ({
            action,
            sprite: this.createEditUiButton(action)
        }));
        this.layoutEditUi();
    }

    private getEditUiActions(): readonly CityEditUiAction[] {
        if (this.editMode === 'roadEditing') {
            return ['roadAdd', 'roadRemove', 'confirm', 'cancel'];
        }

        if (this.editMode === 'buildingEditing') {
            return ['confirm', 'rotate', 'delete', 'cancel'];
        }

        if (this.editMode === 'buildingCatalog') {
            return ['selectResidential', 'selectBusiness', 'selectCivic', 'selectDecor'];
        }

        return this.selectedInstanceId ? ['enterEdit'] : ['buildRoad', 'build'];
    }

    private createEditUiButton(action: CityEditUiAction) {
        const iconDefinition = cityEditUiIconDefinitionByAction.get(action);

        if (!iconDefinition) {
            throw new Error(`Missing city edit UI icon definition for ${action}`);
        }

        const isActionAvailable = this.isEditUiActionAvailable(action);
        const button = this.add
            .image(0, 0, iconDefinition.key)
            .setDepth(City.editUiDepth)
            .setVisible(isActionAvailable);

        this.cameras.main.ignore(button);

        if (!isActionAvailable) {
            return button;
        }

        button.setInteractive({ useHandCursor: true });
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

    private isEditUiActionAvailable(action: CityEditUiAction) {
        return (
            action !== 'confirm' ||
            this.editMode !== 'buildingEditing' ||
            this.canConfirmBuildingEditMode()
        );
    }

    private destroyEditUi() {
        for (const highlight of this.editUiHighlights) {
            highlight.destroy();
        }

        for (const button of this.editUiButtons) {
            button.sprite.destroy();
        }

        this.editUiHighlights = [];
        this.editUiButtons = [];
    }

    private layoutEditUi() {
        if (this.editUiButtons.length === 0) {
            return;
        }

        const layout = getViewportLayout(this.scale.width, this.scale.height);
        if (this.editMode === 'idle') {
            const centerX = layout.safeMargin + City.editIconDisplaySize / 2;
            const buildY = layout.height - layout.safeMargin - City.editIconDisplaySize / 2 - City.editIconBottomInset;

            this.editUiButtons.forEach(({ action, sprite }) => {
                sprite.setDisplaySize(City.editIconDisplaySize, City.editIconDisplaySize);
                sprite.setPosition(
                    centerX,
                    action === 'buildRoad' ? buildY - City.editIconSpacing : buildY
                );
            });
            return;
        }

        const halfGroupWidth =
            ((this.editUiButtons.length - 1) * City.editIconSpacing) / 2 +
            City.editIconDisplaySize / 2;
        const minX = layout.safeMargin + halfGroupWidth;
        const maxX = layout.width - layout.safeMargin - halfGroupWidth;
        const minY = layout.safeMargin + City.editIconDisplaySize / 2;
        const maxY = layout.height - layout.safeMargin - City.editIconDisplaySize / 2;
        const centerX = this.clamp(layout.centerX, minX, Math.max(minX, maxX));
        const centerY = this.clamp(maxY - City.editIconBottomInset, minY, Math.max(minY, maxY));
        const firstX = centerX - ((this.editUiButtons.length - 1) * City.editIconSpacing) / 2;

        this.editUiButtons.forEach(({ action, sprite }, index) => {
            sprite.setDisplaySize(City.editIconDisplaySize, City.editIconDisplaySize);
            sprite.setPosition(firstX + index * City.editIconSpacing, centerY);

            if (this.isEditUiActionActive(action)) {
                this.drawActiveEditUiHighlight(sprite);
            }
        });
    }

    private isEditUiActionActive(action: CityEditUiAction) {
        const buildingCategory = cityBuildingCategoryByAction.get(action);

        if (this.editMode === 'buildingCatalog' && buildingCategory) {
            return buildingCategory === this.selectedBuildCategory;
        }

        return (
            this.editMode === 'roadEditing' &&
            ((action === 'roadAdd' && this.roadEditTool === 'add') ||
                (action === 'roadRemove' && this.roadEditTool === 'remove'))
        );
    }

    private drawActiveEditUiHighlight(sprite: GameObjects.Image) {
        const size = City.editIconDisplaySize + 10;
        const highlight = this.add.graphics().setDepth(City.editUiDepth - 1);
        const x = sprite.x - size / 2;
        const y = sprite.y - size / 2;

        highlight.fillStyle(0xffffff, 0.12);
        highlight.fillRect(x, y, size, size);
        highlight.lineStyle(3, 0xffffff, 0.92);
        highlight.strokeRect(x, y, size, size);
        this.cameras.main.ignore(highlight);
        this.editUiHighlights.push(highlight);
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

        if (this.roadSprites.length > 0) {
            camera.ignore(this.roadSprites);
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

    private getActivePlacedRoads(): readonly PlacedRoad[] {
        return this.editDraftRoads ?? this.placedRoads;
    }

    private getSelectedPlacedBuilding(placedBuildings: readonly PlacedBuilding[]) {
        return placedBuildings.find((building) => building.instanceId === this.selectedInstanceId);
    }

    private getBuildingDefinition(placedBuilding?: PlacedBuilding): BuildingDefinition | undefined {
        return placedBuilding
            ? buildingDefinitionsById.get(placedBuilding.definitionId)
            : undefined;
    }

    private canConfirmBuildingEditMode() {
        const selectedBuilding = this.getSelectedPlacedBuilding(this.getActivePlacedBuildings());

        if (!selectedBuilding) {
            return true;
        }

        const validation = validateBuildingPlacement({
            grid: cityGridConfig,
            definition: this.getBuildingDefinition(selectedBuilding),
            origin: selectedBuilding.origin,
            placedBuildings: this.getActivePlacedBuildings(),
            definitionsById: buildingDefinitionsById,
            ignoredInstanceId: selectedBuilding.instanceId,
            blockedCells: this.placedRoads
        });

        return validation.valid;
    }

    private getInvalidSelectedBuildingInstanceId() {
        if (this.editMode !== 'buildingEditing' || this.canConfirmBuildingEditMode()) {
            return undefined;
        }

        return this.selectedInstanceId;
    }

    private getSelectedBuildDefinition() {
        return getDefaultBuildingDefinitionForCategory(this.selectedBuildCategory);
    }

    private loadPersistedGameState() {
        this.saveBlocked = false;
        try {
            const result = loadGameStateFromSerializedSave(this.saveStorage.load());

            if (result.status === 'loaded') {
                this.applyCityState(result.state.city);
                return;
            }

            if (result.status === 'invalid') {
                this.saveBlocked = true;
                this.economyUi?.showMessage(
                    'Сохранение повреждено. Исходный файл сохранён, текущая сессия не будет записана.'
                );
                console.warn(`City Sway save ignored: ${result.reason}.`);
            }
        } catch (error) {
            this.saveBlocked = true;
            this.economyUi?.showMessage(
                'Не удалось загрузить сохранение. Текущая сессия не будет записана.'
            );
            console.warn('City Sway save load failed.', error);
        }

        this.applyCityState(createInitialCityState());
    }

    private saveCurrentGameState() {
        const now = Date.now();
        this.applyCityState(advanceCityEconomy(this.getCurrentCityState(), now));
        this.lastEconomySaveAt = now;
        if (this.saveBlocked) return;
        try {
            this.saveStorage.save(
                serializeGameState({
                    city: this.getCurrentCityState()
                })
            );
        } catch (error) {
            console.warn('City Sway save failed.', error);
            this.economyUi?.showMessage(
                'Не удалось сохранить город. Прогресс пока остаётся в памяти.'
            );
        }
    }

    private applyCityState(cityState: CityState) {
        this.economy = cityState.economy;
        this.placedBuildings = clonePlacedBuildings(cityState.placedBuildings);
        this.placedRoads = clonePlacedRoads(cityState.placedRoads);
        this.nextBuildingIndex = cityState.nextBuildingIndex;
    }

    private getCurrentCityState(): CityState {
        return {
            economy: this.economy,
            placedBuildings: clonePlacedBuildings(this.placedBuildings),
            placedRoads: clonePlacedRoads(this.placedRoads),
            nextBuildingIndex: this.nextBuildingIndex
        };
    }

    private clamp(value: number, min: number, max: number) {
        return Math.min(Math.max(value, min), max);
    }
}
