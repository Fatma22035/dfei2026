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
import { createTravel, viewpointFor } from './scene/travel.js';
import { createTour } from './scene/tour.js';
import { createWorkList } from './ui/worklist.js';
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
  if (workList) workList.render(exhibits);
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
let travel = null, tour = null, workList = null;

const controls = renderer && createControls({
  camera,
  canvas: renderer.domElement,
  getPickables: () => pickables,
  // Pendant un déplacement animé, le clavier ne pilote pas la caméra
  isBlocked: () => !in3D || isDialogOpen() || isTextOpen() || (travel && travel.isMoving() && !tour.isActive()),
  onInteract: () => { const n = nearest(); if (n) { controls.reset(); openDetail(n.item); } },
  onPick: (idx) => approach(exhibits[idx], { open: true }),
  // Le visiteur reprend la main : la visite guidée s'arrête
  onManualInput: () => { if (tour && tour.isActive()) tour.quit(); },
});

// S'approcher d'une œuvre (clic dans la scène ou liste des œuvres), puis ouvrir sa fiche si demandé
async function approach(ex, { open = false } = {}) {
  if (!ex || !travel) return;
  if (tour.isActive()) tour.quit({ silent: true });
  controls.reset();
  const arrived = await travel.goTo(viewpointFor(ex), 1);
  if (!arrived || !in3D) return;
  if (open) openDetail(ex.item);
  else showToast(`Devant « ${ex.item.title} » · touche E pour la fiche`);
}

if (renderer) {
  travel = createTravel({ controls, camera });
  tour = createTour({
    getExhibits: () => exhibits,
    travel,
    openDetail,
    isDialogOpen,
    onEnd: () => {
      showToast('Fin de la visite guidée. À vous de jouer !');
      document.getElementById('tourStart').focus();
    },
  });
  workList = createWorkList({
    onChoose: (ex) => {
      document.activeElement.blur();   // les touches (E, flèches) pilotent de nouveau la galerie
      approach(ex);
    },
  });
  document.getElementById('tourStart').addEventListener('click', () => {
    workList.close();
    tour.start();
  });
}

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
  if (tour) tour.quit({ silent: true });
  if (travel) travel.cancel();
  if (workList) workList.close();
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
  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);   // pas de saut brutal pour les déplacements au clavier
  if (!in3D || !renderer) return;
  const t = clock.elapsedTime;
  const memory = getMemory();

  // Déplacement animé (gelé si la visite est en pause), sinon commandes du visiteur
  // (temps réel, même sur un ordinateur lent : le glissé dure bien ≈ 1 s)
  const realDt = Math.min(rawDt, 0.5);
  const gliding = tour.isPaused() ? travel.isMoving() : travel.update(realDt);
  if (!gliding) controls.update(dt, world.bounds);
  tour.update(realDt);
  updateExhibits(exhibits, t, memory, reduceMotion);
  world.stars.material.opacity = 0.2 + 0.6 * memory;

  // Année selon la position dans la galerie
  const idx = THREE.MathUtils.clamp(Math.round((GALLERY.startZ - camera.position.z) / GALLERY.spacing), 0, galleryItems.length - 1);
  setYear(camera.position.z > GALLERY.startZ + 2 ? 2006 : galleryItems[idx].year);

  const n = nearest();
  setHint(n && !tour.isActive() ? n.item.title : null);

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
