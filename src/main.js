// Point d'entrée : accueil → carte des salles → galerie 3D (filtrée par salle)
import * as THREE from 'three';
// Polices libres (OFL), servies localement : aucun appel à un serveur externe
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles/tokens.css';
import './styles/intro.css';
import './styles/gallery.css';
import './styles/rooms.css';
import './styles/voyage.css';
import { ITEMS, ROOMS } from './data/items.js';
import { GALLERY, PLAYER, QUALITY, FONTS } from './config.js';
import { createWorld } from './scene/world.js';
import { createExhibits, updateExhibits } from './scene/exhibits.js';
import { createControls } from './scene/controls.js';
import { createPostFX } from './scene/postfx.js';
import { openDetail, isDialogOpen } from './ui/dialog.js';
import { initTextMode, showText, isTextOpen } from './ui/textmode.js';
import { initMemory, getMemory } from './ui/memory.js';
import { setYear, setHint } from './ui/hud.js';
import { initIntro, showMap, hideMapFor3D, showToast } from './ui/intro.js';
import { initVoyage, startVoyage, stopVoyage } from './voyage/voyage.js';

initTextMode(ITEMS);
initMemory();

// --- Rendu 3D (si impossible : version texte) ---
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, QUALITY.pixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;  // adoucit les lumières trop fortes
  renderer.toneMappingExposure = 0.9;
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.getElementById('scene').appendChild(renderer.domElement);
} catch (e) {
  console.warn('WebGL indisponible : version texte uniquement.', e);
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, PLAYER.height, 5);
const fx = renderer ? createPostFX(renderer, scene, camera) : null;

// Contenu de la galerie actuelle (reconstruit à chaque changement de salle)
let galleryItems = ITEMS;
let world = null;
let exhibits = [];
let pickables = [];

function buildGallery(roomId) {
  galleryItems = roomId ? ITEMS.filter((i) => i.room === roomId) : ITEMS;
  scene.traverse((o) => {
    if (o.isReflector) o.dispose();   // libère la texture du sol miroir
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      if (o.material.map) o.material.map.dispose();
      o.material.dispose();
    }
  });
  scene.clear();
  world = createWorld(scene, galleryItems, roomId ? ROOMS[roomId] : null);
  ({ exhibits, pickables } = createExhibits(scene, galleryItems));
  document.getElementById('roomName').textContent = roomId ? ROOMS[roomId].name : 'Toute la galerie';
}

function nearest() {
  let best = null, bestD = PLAYER.interactDistance;
  exhibits.forEach((ex) => {
    const d = Math.hypot(ex.pos.x - camera.position.x, ex.pos.z - camera.position.z);
    if (d < bestD) { bestD = d; best = ex; }
  });
  return best;
}

let in3D = false;
const controls = renderer && createControls({
  camera,
  canvas: renderer.domElement,
  getPickables: () => pickables,
  isBlocked: () => !in3D || isDialogOpen() || isTextOpen(),
  onInteract: () => { const n = nearest(); if (n) { controls.reset(); openDetail(n.item); } },
  onPick: (idx) => { controls.reset(); openDetail(galleryItems[idx]); },
});

// Les étiquettes 3D sont dessinées sur canvas : il faut que les polices soient prêtes avant.
const fontsReady = (document.fonts
  ? Promise.all([
    document.fonts.load(`italic 400 76px ${FONTS.display}`),
    document.fonts.load(`600 30px ${FONTS.ui}`),
    document.fonts.load(`500 17px ${FONTS.mono}`),
  ])
  : Promise.resolve()).catch(() => {});   // en cas d'échec : polices de secours

// --- Navigation : carte ⇄ galerie 3D ---
async function enterGallery(roomId) {
  if (!renderer) { showText(); return; }
  await fontsReady;
  buildGallery(roomId);
  controls.resetPose();
  hideMapFor3D();
  in3D = true;
  document.activeElement.blur();
  showToast(roomId ? `Salle : ${ROOMS[roomId].name}` : 'Galerie complète : 2006 → 2046');
}

document.getElementById('backToMap').addEventListener('click', () => {
  in3D = false;
  controls && controls.reset();
  showMap();
});

// --- L'ascenseur du temps ⇄ carte des salles ---
initVoyage({
  onExplore: () => { stopVoyage(); showMap(); window.scrollTo(0, 0); },
});
document.getElementById('backToVoyage').addEventListener('click', () => {
  document.getElementById('museum').classList.add('hidden');
  startVoyage();
});

initIntro({ onVisit: enterGallery, onEnter: (word) => startVoyage(word) });

// --- Boucle d'animation (ne dessine que quand la galerie est affichée) ---
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!in3D || !renderer) return;
  const t = clock.elapsedTime;
  const memory = getMemory();

  controls.update(dt, world.bounds);
  updateExhibits(exhibits, t, memory, reduceMotion);
  world.stars.material.opacity = 0.2 + 0.6 * memory;

  // Année selon la position dans la galerie
  const idx = THREE.MathUtils.clamp(Math.round((GALLERY.startZ - camera.position.z) / GALLERY.spacing), 0, galleryItems.length - 1);
  setYear(camera.position.z > GALLERY.startZ + 2 ? 2006 : galleryItems[idx].year);

  const n = nearest();
  setHint(n ? n.item.title : null);

  fx.render();
}
loop();

window.addEventListener('resize', () => {
  if (!renderer) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  fx.setSize(window.innerWidth, window.innerHeight);
});
