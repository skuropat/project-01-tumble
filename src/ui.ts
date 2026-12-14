import { CSS } from './palette';
import { DRAG_RADIUS, type DragState } from './input';

// UI: plain HTML on top of the 3D canvas — title, hint, and the on-screen joystick for touch.

export class UI {
  private knob: HTMLDivElement;
  private ring: HTMLDivElement;

  constructor(root: HTMLElement) {
    const style = document.createElement('style');
    style.textContent = `
      .hud { position: fixed; left: 20px; top: 16px; font: 700 22px/1 system-ui, sans-serif;
             letter-spacing: 0.18em; color: ${CSS.ink}; pointer-events: none; }
      .hud span { display: inline-block; width: 12px; height: 12px; margin-right: 6px; }
      .hint { position: fixed; left: 0; right: 0; bottom: 18px; text-align: center; pointer-events: none;
              font: 500 13px system-ui, sans-serif; color: ${CSS.ink}; opacity: 0.55; }
      .ring, .knob { position: fixed; border-radius: 50%; pointer-events: none; display: none;
                     transform: translate(-50%, -50%); }
      .ring { width: ${DRAG_RADIUS * 2}px; height: ${DRAG_RADIUS * 2}px; border: 2px solid ${CSS.ink}; opacity: 0.18; }
      .knob { width: 34px; height: 34px; background: ${CSS.blue}; opacity: 0.75; }
    `;
    document.head.appendChild(style);

    const hud = document.createElement('div');
    hud.className = 'hud';
    hud.innerHTML = `<span style="background:${CSS.red}"></span><span style="background:${CSS.yellow};border-radius:50%"></span><span style="background:${CSS.blue}"></span> TUMBLE`;

    const touch = matchMedia('(pointer: coarse)').matches;
    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = touch ? 'Drag anywhere to roll' : 'Arrow keys / WASD or drag to roll · R to restart';

    this.ring = document.createElement('div');
    this.ring.className = 'ring';
    this.knob = document.createElement('div');
    this.knob.className = 'knob';

    root.append(hud, hint, this.ring, this.knob);
  }

  /** Show the virtual joystick where the finger landed. */
  update(drag: DragState): void {
    const show = drag.active ? 'block' : 'none';
    this.ring.style.display = show;
    this.knob.style.display = show;
    if (!drag.active) return;

    let dx = drag.x - drag.originX;
    let dy = drag.y - drag.originY;
    const len = Math.hypot(dx, dy);
    if (len > DRAG_RADIUS) {
      dx = (dx / len) * DRAG_RADIUS;
      dy = (dy / len) * DRAG_RADIUS;
    }
    this.ring.style.left = `${drag.originX}px`;
    this.ring.style.top = `${drag.originY}px`;
    this.knob.style.left = `${drag.originX + dx}px`;
    this.knob.style.top = `${drag.originY + dy}px`;
  }
}
