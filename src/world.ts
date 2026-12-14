import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { PALETTE } from './palette';
import type { Physics } from './physics';

// World: the scene's static stuff — lights, the floating tile platform, and a shadow catcher far below.

export const GRID = 9; // tiles per side
export const TILE_SIZE = 2; // world units (≈ metres)
const TILE_HEIGHT = 0.6;
const VISUAL_GAP = 0.06; // meshes are slightly smaller than their bodies so you see seams, but the ball never snags

export interface Tile {
  mesh: THREE.Mesh;
  body: CANNON.Body;
  col: number;
  row: number;
}

/** Bauhaus accent pattern: a few primary-coloured tiles in an otherwise neutral grid. */
function tileColor(col: number, row: number): number {
  const c = Math.floor(GRID / 2);
  if (col === c && row === c) return PALETTE.yellow;
  if ((col + row * 3) % 11 === 0) return PALETTE.red;
  if ((col * 2 + row) % 13 === 0) return PALETTE.blue;
  return PALETTE.tile;
}

export class World {
  readonly tiles: Tile[] = [];
  readonly sun: THREE.DirectionalLight;

  constructor(scene: THREE.Scene, physics: Physics) {
    scene.background = new THREE.Color(PALETTE.paper);
    scene.fog = new THREE.Fog(PALETTE.paper, 30, 70); // fades distant things into the paper colour

    // Hemisphere light: soft ambient light, warm from above, cool from below.
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8b4, 1.6));

    // Directional light: a "sun" — parallel rays that cast the shadows.
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.sun.position.set(-10, 16, 8); // a lower sun = longer, more readable shadows
    this.sun.castShadow = true;
    const s = this.sun.shadow;
    s.mapSize.set(2048, 2048); // shadow texture resolution — higher = crisper edges
    s.radius = 6; // blur amount → soft shadow edges
    s.bias = -0.0005; // nudges shadows to avoid "shadow acne" stripes
    s.normalBias = 0.02;
    const half = (GRID * TILE_SIZE) / 2 + 4;
    Object.assign(s.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 60 });
    scene.add(this.sun, this.sun.target);

    this.buildPlatform(scene, physics);
    this.buildShadowCatcher(scene);
  }

  private buildPlatform(scene: THREE.Scene, physics: Physics): void {
    const visual = TILE_SIZE - VISUAL_GAP;
    const geo = new THREE.BoxGeometry(visual, TILE_HEIGHT, visual);
    const shape = new CANNON.Box(new CANNON.Vec3(TILE_SIZE / 2, TILE_HEIGHT / 2, TILE_SIZE / 2));
    const offset = ((GRID - 1) * TILE_SIZE) / 2; // centre the grid on (0,0)
    const materials = new Map<number, THREE.MeshStandardMaterial>();

    for (let row = 0; row < GRID; row++) {
      for (let col = 0; col < GRID; col++) {
        const color = tileColor(col, row);
        let mat = materials.get(color);
        if (!mat) {
          mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
          materials.set(color, mat);
        }
        const x = col * TILE_SIZE - offset;
        const z = row * TILE_SIZE - offset;

        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, -TILE_HEIGHT / 2, z); // top surface sits at y = 0
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);

        // Static body (mass 0) = immovable collider. M2 will switch these to falling bodies.
        const body = new CANNON.Body({ mass: 0, material: physics.tileMaterial, shape });
        body.position.set(x, -TILE_HEIGHT / 2, z);
        physics.add(body);

        this.tiles.push({ mesh, body, col, row });
      }
    }
  }

  /** An invisible floor far below that only shows shadows — sells the "floating" look. */
  private buildShadowCatcher(scene: THREE.Scene): void {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.ShadowMaterial({ color: PALETTE.ink, opacity: 0.12 }),
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -8;
    plane.receiveShadow = true;
    scene.add(plane);
  }
}
