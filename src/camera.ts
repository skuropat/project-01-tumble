import * as THREE from 'three';

// Camera: a tilted top-down view that glides after the ball instead of snapping to it.

const OFFSET = new THREE.Vector3(0, 17, 11); // up and behind the ball → ~57° tilt
const FOLLOW = 4; // higher = tighter follow, lower = floatier
const FOV = 45;

export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  private focus = new THREE.Vector3(); // the point we look at (smoothed)
  private zoom = 1;

  constructor() {
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    this.resize(window.innerWidth, window.innerHeight);
    this.snap(new THREE.Vector3());
  }

  resize(w: number, h: number): void {
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Portrait phones are narrow, so pull the camera back so the platform still fits sideways.
    this.zoom = aspect < 1 ? Math.min(2.4, 1.1 / aspect) : 1;
    this.camera.updateProjectionMatrix();
  }

  /** Jump straight to a target (used on restart). */
  snap(target: THREE.Vector3): void {
    this.focus.copy(target);
    this.place();
  }

  /** Ease toward the target. Frame-rate independent smoothing: same feel at 30 or 144 fps. */
  update(target: THREE.Vector3, dt: number): void {
    const t = 1 - Math.exp(-FOLLOW * dt);
    // Follow horizontally; don't chase the ball downward when it falls off (dramatic fall view).
    const goal = new THREE.Vector3(target.x, Math.max(target.y, 0), target.z);
    this.focus.lerp(goal, t);
    this.place();
  }

  private place(): void {
    this.camera.position.copy(this.focus).addScaledVector(OFFSET, this.zoom);
    this.camera.lookAt(this.focus);
  }
}
