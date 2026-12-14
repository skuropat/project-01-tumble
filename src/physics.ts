import * as CANNON from 'cannon-es';

// Physics world: an invisible simulation that moves bodies with gravity,
// collisions and friction. Three.js only *draws* — this file decides *where* things are.

const FIXED_STEP = 1 / 60; // simulate in equal 1/60s slices so behaviour is identical on every device

export class Physics {
  readonly world: CANNON.World;
  // Materials describe how two surfaces behave when they touch (grip, bounce).
  readonly ballMaterial = new CANNON.Material('ball');
  readonly tileMaterial = new CANNON.Material('tile');

  constructor() {
    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -20, 0) }); // stronger than real (-9.8) = snappier feel
    this.world.allowSleep = false;

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.ballMaterial, this.tileMaterial, {
        friction: 0.6, // grip so the ball rolls instead of sliding
        restitution: 0.1, // a tiny bounce on landing
      }),
    );
  }

  add(body: CANNON.Body): void {
    this.world.addBody(body);
  }

  remove(body: CANNON.Body): void {
    this.world.removeBody(body);
  }

  /** Advance the simulation by real elapsed time `dt` (seconds). */
  step(dt: number): void {
    this.world.step(FIXED_STEP, dt, 5);
  }
}
