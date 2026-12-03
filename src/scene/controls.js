// Déplacements : clavier (AZERTY + QWERTY), boutons tactiles, glisser pour tourner, clic pour choisir
import * as THREE from 'three';
import { PLAYER } from '../config.js';

// onManualInput : appelé quand le visiteur reprend la main (touche de déplacement, flèches tactiles, glisser).
export function createControls({ camera, canvas, getPickables, isBlocked, onInteract, onPick, onManualInput = () => {} }) {
  const keys = {};
  const MOVE_KEYS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'z', 'q', 's', 'd', 'w', 'a'];
  const pad = { fwd: false, back: false, left: false, right: false };
  let yaw = 0;

  window.addEventListener('keydown', (e) => {
    if (isBlocked()) return;
    if (e.target.closest && e.target.closest('button, a, input')) return;
    const key = e.key.toLowerCase();
    if (MOVE_KEYS.includes(key)) onManualInput();
    keys[key] = true;
    if (e.key.toLowerCase() === 'e' || e.key === 'Enter') onInteract();
    if (e.key.startsWith('Arrow')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', reset);

  document.querySelectorAll('.pad button').forEach((b) => {
    const m = b.dataset.move;
    b.addEventListener('pointerdown', (e) => { onManualInput(); pad[m] = true; e.preventDefault(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => { pad[m] = false; }));
  });

  // Glisser pour tourner / cliquer pour ouvrir une œuvre
  let dragging = false, lastX = 0, moved = 0;
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = e.clientX; moved = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    if (moved >= 6 && moved - Math.abs(dx) < 6) onManualInput();   // vrai glisser, pas un clic
    if (isBlocked()) return;
    yaw -= dx * 0.005;
  });
  canvas.addEventListener('pointerup', (e) => {
    dragging = false;
    if (moved < 6) pick(e.clientX, e.clientY);
  });

  const raycaster = new THREE.Raycaster();
  function pick(cx, cy) {
    const ndc = new THREE.Vector2((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(getPickables())[0];
    if (hit && hit.distance < 20) onPick(hit.object.userData.idx);
  }

  function reset() {
    for (const k in keys) keys[k] = false;
    for (const k in pad) pad[k] = false;
  }

  const k = (...names) => names.some((n) => keys[n]);

  function update(dt, bounds) {
    if (k('arrowleft', 'q', 'a') || pad.left) yaw += PLAYER.turnSpeed * dt;
    if (k('arrowright', 'd') || pad.right) yaw -= PLAYER.turnSpeed * dt;
    let mv = 0;
    if (k('arrowup', 'z', 'w') || pad.fwd) mv += 1;
    if (k('arrowdown', 's') || pad.back) mv -= 1;

    camera.position.x += -Math.sin(yaw) * mv * PLAYER.moveSpeed * dt;
    camera.position.z += -Math.cos(yaw) * mv * PLAYER.moveSpeed * dt;
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, bounds.minX, bounds.maxX);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, bounds.minZ, bounds.maxZ);
    camera.rotation.set(0, yaw, 0);
  }

  // Remet le visiteur à l'entrée de la galerie
  function resetPose() {
    yaw = 0;
    camera.position.set(0, PLAYER.height, 5);
    reset();
  }

  // Place la caméra (utilisé par les déplacements animés et la visite guidée)
  function setPose(pos, newYaw) {
    camera.position.copy(pos);
    yaw = newYaw;
    camera.rotation.set(0, yaw, 0);
  }
  const getYaw = () => yaw;

  return { update, reset, resetPose, setPose, getYaw };
}
