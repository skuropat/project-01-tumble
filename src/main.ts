import * as THREE from 'three';
import { Physics } from './physics';
import { World } from './world';
import { Player } from './player';
import { CameraRig } from './camera';
import { Input } from './input';
import { UI } from './ui';

// main: creates every system once, then runs the game loop (update → render, ~60 times a second).

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // cap at 2× so phones stay fast
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // filtered shadows; softness comes from light.shadow.radius
renderer.toneMapping = THREE.NeutralToneMapping; // maps bright light to screen colours while keeping brand hues true
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const physics = new Physics();
new World(scene, physics);
const player = new Player(scene, physics);
const rig = new CameraRig();
const input = new Input(renderer.domElement);
const ui = new UI(document.body);

function restart(): void {
  player.reset();
  player.sync();
  rig.snap(player.mesh.position);
}
input.onRestart = restart;

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  rig.resize(window.innerWidth, window.innerHeight);
});

const timer = new THREE.Timer();
timer.connect(document); // pauses time while the tab is hidden
renderer.setAnimationLoop((now) => {
  timer.update(now);
  const dt = Math.min(timer.getDelta(), 0.1); // clamp so a background tab doesn't cause a huge jump

  input.update();
  player.applyInput(input.direction);
  physics.step(dt);
  player.sync();
  if (player.fallen) restart(); // M1: auto-respawn; M2 turns this into game over

  rig.update(player.mesh.position, dt);
  ui.update(input.drag);
  renderer.render(scene, rig.camera);
});
