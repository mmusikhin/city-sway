import type { Cameras, Input, Scene } from 'phaser';
import {
    type CameraPoint,
    type CityCameraConfig,
    type CityCameraState,
    cityCameraConfig,
    getDistanceBetweenPoints,
    panCameraByViewportDelta,
    zoomCameraByFactorAtViewportCenter,
    zoomCameraByWheelDeltaAtViewportCenter
} from './cityCamera';

const targetFrameMs = 1000 / 60;
const panInertiaDampingPerFrame = 0.84;
const panInertiaMinimumVelocity = 0.04;
const panInertiaMaximumVelocity = 24;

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
    private panVelocity: CameraPoint = { x: 0, y: 0 };

    constructor(options: CityCameraInputOptions) {
        this.scene = options.scene;
        this.camera = options.camera;
        this.onCameraChanged = options.onCameraChanged;
        this.shouldHandlePointer = options.shouldHandlePointer ?? (() => true);
        this.config = options.config ?? cityCameraConfig;
    }

    attach() {
        this.scene.input.on('pointerdown', this.handlePointerDown, this);
        this.scene.input.on('pointermove', this.handlePointerMove, this);
        this.scene.input.on('pointerup', this.handlePointerUp, this);
        this.scene.input.on('pointerupoutside', this.handlePointerUp, this);
        this.scene.input.on('wheel', this.handleWheel, this);
        this.scene.events.on('update', this.handleSceneUpdate, this);
    }

    destroy() {
        this.scene.input.off('pointerdown', this.handlePointerDown, this);
        this.scene.input.off('pointermove', this.handlePointerMove, this);
        this.scene.input.off('pointerup', this.handlePointerUp, this);
        this.scene.input.off('pointerupoutside', this.handlePointerUp, this);
        this.scene.input.off('wheel', this.handleWheel, this);
        this.scene.events.off('update', this.handleSceneUpdate, this);
    }

    private handlePointerDown(pointer: Input.Pointer) {
        if (this.shouldHandlePointer(pointer)) {
            this.stopPanInertia();
        }
    }

    private handlePointerMove(pointer: Input.Pointer) {
        if (!this.shouldHandlePointer(pointer)) {
            this.lastPinchDistance = undefined;
            this.stopPanInertia();
            return;
        }

        const activeTouchPointers = this.getActiveTouchPointers();

        if (activeTouchPointers.length >= 2) {
            if (
                !this.shouldHandlePointer(activeTouchPointers[0]) ||
                !this.shouldHandlePointer(activeTouchPointers[1])
            ) {
                this.lastPinchDistance = undefined;
                this.stopPanInertia();
                return;
            }

            this.stopPanInertia();
            this.handlePinch(activeTouchPointers[0], activeTouchPointers[1]);
            return;
        }

        this.lastPinchDistance = undefined;

        if (!pointer.primaryDown) {
            return;
        }

        const cameraState = this.getCameraState();
        const nextCameraState = panCameraByViewportDelta(cameraState, {
            x: pointer.x - pointer.prevPosition.x,
            y: pointer.y - pointer.prevPosition.y
        });

        this.panVelocity = {
            x: this.clampPanVelocity(nextCameraState.scrollX - cameraState.scrollX),
            y: this.clampPanVelocity(nextCameraState.scrollY - cameraState.scrollY)
        };
        this.applyCameraState(nextCameraState, pointer);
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
        this.stopPanInertia();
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

    private handleSceneUpdate(_time: number, delta: number) {
        if (this.getActivePointerCount() > 0 || this.isPanInertiaStopped()) {
            return;
        }

        const frameScale = Math.min(Math.max(delta, 0), 50) / targetFrameMs;

        this.applyCameraState({
            ...this.getCameraState(),
            scrollX: this.camera.scrollX + this.panVelocity.x * frameScale,
            scrollY: this.camera.scrollY + this.panVelocity.y * frameScale
        });

        const damping = panInertiaDampingPerFrame ** frameScale;

        this.panVelocity = {
            x: this.panVelocity.x * damping,
            y: this.panVelocity.y * damping
        };

        if (this.isPanInertiaStopped()) {
            this.stopPanInertia();
        }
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

    private getActivePointerCount() {
        return this.scene.input.manager.pointers.filter((pointer) => pointer.isDown).length;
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

    private clampPanVelocity(value: number) {
        return Math.min(Math.max(value, -panInertiaMaximumVelocity), panInertiaMaximumVelocity);
    }

    private isPanInertiaStopped() {
        return (
            getDistanceBetweenPoints(this.panVelocity, { x: 0, y: 0 }) <
            panInertiaMinimumVelocity
        );
    }

    private stopPanInertia() {
        this.panVelocity = { x: 0, y: 0 };
    }
}
