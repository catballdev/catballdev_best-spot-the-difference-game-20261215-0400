/**
 * Mouse & keyboard input controller for Twin Lanterns.
 * Supports clicking either picture, Arrow/WASD brass loupe cursor,
 * Enter/Space to inspect, H for hint, P for pause, R for restart, M for mute.
 */
import { SCENE_HEIGHT, SCENE_WIDTH } from './levels.js';

const LOUPE_SPEED = 270;

export class InputController {
  constructor(leftCanvas, rightCanvas, callbacks) {
    this.leftCanvas = leftCanvas;
    this.rightCanvas = rightCanvas;
    this.callbacks = callbacks;
    this.keysHeld = new Set();
    this.bindEvents();
  }

  getSceneCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * SCENE_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * SCENE_HEIGHT;
    return {
      x: Math.max(0, Math.min(SCENE_WIDTH, x)),
      y: Math.max(0, Math.min(SCENE_HEIGHT, y)),
    };
  }

  bindEvents() {
    const attachCanvas = (canvas, side) => {
      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const pos = this.getSceneCoords(canvas, e.clientX, e.clientY);
        this.callbacks.onMoveCursor(pos.x, pos.y, side);
        this.callbacks.onInspect(pos.x, pos.y);
      });

      canvas.addEventListener('pointermove', (e) => {
        const pos = this.getSceneCoords(canvas, e.clientX, e.clientY);
        this.callbacks.onMoveCursor(pos.x, pos.y, side);
      });

      canvas.addEventListener('pointerleave', () => {
        this.callbacks.onPointerLeave();
      });
    };

    attachCanvas(this.leftCanvas, 'left');
    attachCanvas(this.rightCanvas, 'right');

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight' ||
          code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD') {
        this.keysHeld.add(code);
        this.callbacks.onActivateKeyboardCursor();
        return;
      }

      if (e.repeat) return;

      if (code === 'Enter' || code === 'Space') {
        this.callbacks.onConfirmKey();
      } else if (code === 'KeyH') {
        this.callbacks.onHint();
      } else if (code === 'KeyP' || code === 'Escape') {
        this.callbacks.onPauseToggle();
      } else if (code === 'KeyR') {
        this.callbacks.onRestart();
      } else if (code === 'KeyM') {
        this.callbacks.onMuteToggle();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysHeld.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keysHeld.clear();
    });
  }

  updateKeyboardCursor(state, dt) {
    if (state.screen !== 'playing' || state.shotFrozen) return;
    let dx = 0;
    let dy = 0;
    if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA')) dx -= 1;
    if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD')) dx += 1;
    if (this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW')) dy -= 1;
    if (this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      state.cursor.active = true;
      state.cursor.x = Math.max(12, Math.min(SCENE_WIDTH - 12, state.cursor.x + (dx / len) * LOUPE_SPEED * dt));
      state.cursor.y = Math.max(12, Math.min(SCENE_HEIGHT - 12, state.cursor.y + (dy / len) * LOUPE_SPEED * dt));
    }
  }
}
