import type { Cameras, Input, Scene } from 'phaser';
import {
    type CityCameraConfig,
    type CityCameraState,
    cityCameraConfig,
    getDistanceBetweenPoints,
    panCameraByViewportDelta,
    zoomCameraByFactorAtViewportCenter,
    zoomCameraByWheelDeltaAtViewportCenter
} from './cityCamera';

type CityCameraInputOptions = {
    readonly scene: Scene;
    readonly camera: Cameras.Scene2D.Camera;
    readonly onCameraChanged?: (pointer?: Input.Pointer) => void;
    readonly shouldHandlePointer?: (pointer: Input.Pointer) => boolean;
    readonly config?: CityCameraConfig;
};

export class CityCameraInputController {
    private readonly scene: Scene;
    private readonly camera: Cameras.Scene2D.Camera;
    private readonly onCameraChanged?: (pointer?: Input.Pointer) => void;
    private readonly shouldHandlePointer: (pointer: Input.Pointer) => boolean;
    private readonly config: CityCameraConfig;
    private lastPinchDistance?: number;

    constructor(options: CityCameraInputOptions) {
        this.scene = options.scene;
        this.camera = options.camera;
        this.onCameraChanged = options.onCameraChanged;
        this.shouldHandlePointer = options.shouldHandlePointer ?? (() => true);
        this.config = options.config ?? cityCameraConfig;
    }

    attach() {
        this.scene.input.on('pointermove', this.handlePointerMove, this);
        this.scene.input.on('pointerup', this.handlePointerUp, this);
        this.scene.input.on('pointerupoutside', this.handlePointerUp, this);
        this.scene.input.on('wheel', this.handleWheel, this);
    }

    destroy() {
        this.scene.input.off('pointermove', this.handlePointerMove, this);
        this.scene.input.off('pointerup', this.handlePointerUp, this);
        this.scene.input.off('pointerupoutside', this.handlePointerUp, this);
        this.scene.input.off('wheel', this.handleWheel, this);
    }

    private handlePointerMove(pointer: Input.Pointer) {
        if (!this.shouldHandlePointer(pointer)) {
            this.lastPinchDistance = undefined;
            return;
        }

        const activeTouchPointers = this.getActiveTouchPointers();

        if (activeTouchPointers.length >= 2) {
            if (
                !this.shouldHandlePointer(activeTouchPointers[0]) ||
                !this.shouldHandlePointer(activeTouchPointers[1])
            ) {
                this.lastPinchDistance = undefined;
                return;
            }

            this.handlePinch(activeTouchPointers[0], activeTouchPointers[1]);
            return;
        }

        this.lastPinchDistance = undefined;

        if (!pointer.primaryDown) {
            return;
        }

        this.applyCameraState(
            panCameraByViewportDelta(this.getCameraState(), {
                x: pointer.x - pointer.prevPosition.x,
                y: pointer.y - pointer.prevPosition.y
            }),
            pointer
        );
    }

    private handlePointerUp() {
        this.lastPinchDistance = undefined;
    }

    private handleWheel(
        pointer: Input.Pointer,
        _currentlyOver: unknown,
        _deltaX: number,
        deltaY: number
    ) {
        this.applyCameraState(
            zoomCameraByWheelDeltaAtViewportCenter(
                this.getCameraState(),
                this.getCameraViewport(),
                deltaY,
                this.config
            ),
            pointer
        );
    }

    private handlePinch(firstPointer: Input.Pointer, secondPointer: Input.Pointer) {
        const currentDistance = getDistanceBetweenPoints(firstPointer, secondPointer);

        if (this.lastPinchDistance === undefined) {
            this.lastPinchDistance = currentDistance;
            return;
        }

        const zoomFactor = currentDistance / Math.max(1, this.lastPinchDistance);
        this.lastPinchDistance = currentDistance;

        this.applyCameraState(
            zoomCameraByFactorAtViewportCenter(
                this.getCameraState(),
                this.getCameraViewport(),
                zoomFactor,
                this.config
            ),
            firstPointer
        );
    }

    private getActiveTouchPointers() {
        return this.scene.input.manager.pointers
            .filter((pointer) => pointer.isDown && pointer.wasTouch)
            .slice(0, 2);
    }

    private getCameraState(): CityCameraState {
        return {
            scrollX: this.camera.scrollX,
            scrollY: this.camera.scrollY,
            zoom: this.camera.zoom
        };
    }

    private getCameraViewport() {
        return {
            width: this.camera.width,
            height: this.camera.height
        };
    }

    private applyCameraState(cameraState: CityCameraState, pointer?: Input.Pointer) {
        this.camera.setZoom(cameraState.zoom);
        this.camera.setScroll(
            this.camera.useBounds ? this.camera.clampX(cameraState.scrollX) : cameraState.scrollX,
            this.camera.useBounds ? this.camera.clampY(cameraState.scrollY) : cameraState.scrollY
        );
        this.camera.preRender();
        this.onCameraChanged?.(pointer);
    }
}
