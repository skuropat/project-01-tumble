import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { CSS } from './palette';
import type { Physics } from './physics';

// Player: the ball. A physics sphere (truth) + a Three.js mesh (picture) that copies it every frame.

const RADIUS = 0.5;
const PUSH = 14; // force applied per unit of input
const MAX_SPEED = 9;
export const FALL_LIMIT = -12; // below this y the ball counts as fallen
const SPAWN = new CANNON.Vec3(0, 1.5, 0);

/** Painted ball texture so you can actually SEE it rolling (a plain sphere looks like it slides). */
function makeBallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = CSS.red;
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = CSS.yellow; // equator band
  g.fillRect(0, 54, 256, 20);
  g.fillStyle = CSS.blue; // two dots, front and back
  for (const cx of [64, 192]) {
    g.beginPath();
    g.arc(cx, 30, 14, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; // tells Three the colours are normal screen colours
  return tex;
}

export class Player {
  readonly mesh: THREE.Mesh;
  readonly body: CANNON.Body;

  constructor(scene: THREE.Scene, physics: Physics) {
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS, 48, 32),
      new THREE.MeshStandardMaterial({ map: makeBallTexture(), roughness: 0.35, color: 0xffffff }),
    );
    this.mesh.castShadow = true;
    scene.add(this.mesh);

    this.body = new CANNON.Body({
      mass: 1,
      shape: new CANNON.Sphere(RADIUS),
      material: physics.ballMaterial,
      linearDamping: 0.25, // air drag: lets go of speed when you stop pushing
      angularDamping: 0.3,
    });
    physics.add(this.body);
    this.reset();
  }

  reset(): void {
    this.body.position.copy(SPAWN);
    this.body.velocity.set(0, 0, 0);
    this.body.angularVelocity.set(0, 0, 0);
    this.body.quaternion.set(0, 0, 0, 1);
  }

  get fallen(): boolean {
    return this.body.position.y < FALL_LIMIT;
  }

  /** Push the ball. `dir` is screen-style input: x = right, y = forward (away from camera = -z). */
  applyInput(dir: { x: number; y: number }): void {
    if (dir.x === 0 && dir.y === 0) return;
    const v = this.body.velocity;
    const fx = dir.x * PUSH;
    const fz = -dir.y * PUSH;
    // Don't keep accelerating past MAX_SPEED in the direction we're pushing.
    const along = (v.x * fx + v.z * fz) / Math.hypot(fx, fz);
    if (along > MAX_SPEED) return;
    this.body.applyForce(new CANNON.Vec3(fx, 0, fz)); // force at centre; friction turns it into rolling
  }

  /** Copy physics → picture. */
  sync(): void {
    const p = this.body.position;
    const q = this.body.quaternion;
    this.mesh.position.set(p.x, p.y, p.z);
    this.mesh.quaternion.set(q.x, q.y, q.z, q.w);
  }
}
