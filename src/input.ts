// Input: turns arrow keys / WASD and touch-or-mouse drags into one direction vector (x, y),
// each between -1 and 1. Other systems never read keys directly — they just ask for `direction`.

const DRAG_RADIUS = 60; // px of finger travel for full speed

export interface DragState {
  active: boolean;
  originX: number;
  originY: number;
  x: number;
  y: number;
}

export class Input {
  /** x: right(+)/left(-), y: up/forward(+)/down(-). Length ≤ 1. */
  readonly direction = { x: 0, y: 0 };
  readonly drag: DragState = { active: false, originX: 0, originY: 0, x: 0, y: 0 };
  onRestart: () => void = () => {};

  private keys = new Set<string>();
  private pointerId: number | null = null;

  constructor(target: HTMLElement) {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyR' || e.code === 'Space') {
        if (!e.repeat) this.onRestart();
        e.preventDefault();
        return;
      }
      this.keys.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault(); // stop the page scrolling
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear()); // avoid "stuck" keys when tabbing away

    // Pointer events = one API for mouse, touch and pen.
    target.addEventListener('pointerdown', (e) => {
      if (this.pointerId !== null) return; // ignore extra fingers
      this.pointerId = e.pointerId;
      target.setPointerCapture(e.pointerId);
      Object.assign(this.drag, { active: true, originX: e.clientX, originY: e.clientY, x: e.clientX, y: e.clientY });
    });
    target.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.pointerId) return;
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.pointerId) return;
      this.pointerId = null;
      this.drag.active = false;
    };
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  }

  /** Call once per frame before anything reads `direction`. */
  update(): void {
    let x = 0;
    let y = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) y += 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) y -= 1;

    if (this.drag.active) {
      // Virtual joystick: distance from where the finger first landed, capped at DRAG_RADIUS.
      const dx = this.drag.x - this.drag.originX;
      const dy = this.drag.y - this.drag.originY;
      x += dx / DRAG_RADIUS;
      y -= dy / DRAG_RADIUS; // screen y grows downward, so flip it
    }

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    this.direction.x = x;
    this.direction.y = y;
  }
}

export { DRAG_RADIUS };
