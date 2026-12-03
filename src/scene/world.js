// Galerie "néon futuriste" : sol miroir, néons au plafond/murs/sol, portail 2026, brume
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { COLORS, GALLERY, QUALITY } from '../config.js';
import { makeLabel, makePanel } from './labels.js';
import { neonBar, neonMaterial } from './neon.js';

const HEIGHT = 6;

// room : la salle affichée (ou null pour toute la galerie)
export function createWorld(scene, items, room = null) {
  const { spacing, startZ, halfWidth, entranceZ } = GALLERY;
  const W = halfWidth * 2;

  const zEnd = startZ - (items.length - 1) * spacing - 8;
  const firstFuture = items.findIndex((i) => i.future);
  const zNow = firstFuture >= 0 ? startZ - (firstFuture - 0.5) * spacing : zEnd;
  const length = entranceZ - zEnd;
  const zMid = (entranceZ + zEnd) / 2;
  const colorAt = (z) => (z > zNow ? COLORS.past : COLORS.future);

  // Ambiance : fond sombre + brume
  scene.background = new THREE.Color(COLORS.bg);
  scene.fog = new THREE.FogExp2(COLORS.bg, 0.022);

  scene.add(new THREE.HemisphereLight(0x8fb8ff, 0x0a1020, 1.1));
  const key = new THREE.DirectionalLight(0xbfe9ff, 0.35);
  key.position.set(3, 10, 6);
  scene.add(key);

  // ---------- Sol miroir ----------
  if (QUALITY.reflections) {
    const mirror = new Reflector(new THREE.PlaneGeometry(W, length), {
      textureWidth: Math.floor(window.innerWidth * QUALITY.reflectionScale),
      textureHeight: Math.floor(window.innerHeight * QUALITY.reflectionScale),
      color: 0x3a4656,
    });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(0, -0.001, zMid);
    scene.add(mirror);
  }
  // Voile teinté au-dessus du miroir (passé doré, futur bleu) : reflets doux et sombres
  const tint = (z1, z2, color, opacity) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(W, z1 - z2),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.6, transparent: true, opacity }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0, (z1 + z2) / 2);
    scene.add(m);
  };
  const veil = QUALITY.reflections ? 0.88 : 1;
  tint(entranceZ, zNow, COLORS.floorPast, veil);
  tint(zNow, zEnd, COLORS.floorFuture, veil);

  // ---------- Murs et plafond ----------
  const wallMat = new THREE.MeshStandardMaterial({ color: COLORS.wall, roughness: 0.85, metalness: 0.2 });
  [-halfWidth, halfWidth].forEach((x) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, HEIGHT, length), wallMat);
    w.position.set(x, HEIGHT / 2, zMid);
    scene.add(w);
  });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, HEIGHT, 0.3), wallMat);
  back.position.set(0, HEIGHT / 2, zEnd);
  scene.add(back);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, length), new THREE.MeshStandardMaterial({ color: 0x03050b, roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, HEIGHT, zMid);
  scene.add(ceiling);

  // ---------- Néons ----------
  // Lignes au sol, le long des murs
  [-halfWidth + 0.5, halfWidth - 0.5].forEach((x) => {
    const strip = (z1, z2, color) => {
      const s = neonBar(0.05, 0.02, z1 - z2, color, 1.5);
      s.position.set(x, 0.02, (z1 + z2) / 2);
      scene.add(s);
    };
    strip(entranceZ, zNow, COLORS.past);
    strip(zNow, zEnd, COLORS.future);
  });

  // Deux lignes au plafond (passé : lumière tamisée de musée)
  [-2.6, 2.6].forEach((x) => {
    const strip = (z1, z2, color) => {
      const s = neonBar(0.06, 0.04, z1 - z2, color, color === COLORS.past ? 0.9 : 1.7);
      s.position.set(x, HEIGHT - 0.05, (z1 + z2) / 2);
      scene.add(s);
    };
    strip(entranceZ, zNow, COLORS.past);
    strip(zNow, zEnd, COLORS.future);
  });

  // Arches régulières : barre au plafond + nervures verticales sur les murs
  for (let z = entranceZ - 2; z > zEnd + 1; z -= spacing) {
    const c = colorAt(z);
    const glow = c === COLORS.past ? 0.45 : 0.9;
    const beam = neonBar(W - 0.4, 0.04, 0.04, c, glow);
    beam.position.set(0, HEIGHT - 0.08, z);
    scene.add(beam);
    [-halfWidth + 0.17, halfWidth - 0.17].forEach((x) => {
      const rib = neonBar(0.03, HEIGHT - 0.4, 0.03, c, glow);
      rib.position.set(x, HEIGHT / 2, z);
      scene.add(rib);
    });
  }

  // Ligne lumineuse au fond
  const endLine = neonBar(W - 0.6, 0.05, 0.05, COLORS.future, 1.8);
  endLine.position.set(0, 0.6, zEnd + 0.2);
  scene.add(endLine);

  // ---------- Portail 2026 ----------
  const portalMat = neonMaterial(COLORS.future, 2.2);
  const portal = new THREE.Group();
  [[-3, 2.5, 0.18, 5], [3, 2.5, 0.18, 5], [0, 5, 6.18, 0.18]].forEach(([x, y, w, h]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), portalMat);
    b.position.set(x, y, 0);
    portal.add(b);
  });
  // Halo intérieur du portail
  const veilPortal = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 4.9),
    new THREE.MeshBasicMaterial({ color: COLORS.future, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false }),
  );
  veilPortal.position.set(0, 2.5, 0);
  portal.add(veilPortal);
  portal.position.z = zNow;
  scene.add(portal);

  const nowText = room ? room.arc[2026] : 'Le présent · au-delà : souvenirs du futur';
  const nowLabel = makeLabel({ year: 2026, title: nowText, future: true }, 3.6);
  nowLabel.position.set(0, 4.15, zNow);
  scene.add(nowLabel);

  // Panneau au fond de la galerie : la grande question pour 2046
  const question = room ? room.arc[2046] : 'Et vous, quel futur allez-vous construire ?';
  const endPanel = makePanel('2046 ?', question, { width: 6 });
  endPanel.position.set(0, 3.1, zEnd + 0.6);
  scene.add(endPanel);

  // Poussière lumineuse qui flotte dans la zone du futur
  const pos = [];
  for (let i = 0; i < 300; i++) {
    pos.push((Math.random() - 0.5) * W * 0.9, Math.random() * (HEIGHT - 0.5) + 0.3, zNow - Math.random() * (zNow - zEnd));
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: new THREE.Color(COLORS.future).multiplyScalar(1.4), size: 0.035, transparent: true, opacity: 0.8, toneMapped: false,
  }));
  scene.add(stars);

  return {
    zEnd, zNow, stars, portal,
    bounds: { minX: -halfWidth + 1, maxX: halfWidth - 1, minZ: zEnd + 1.5, maxZ: entranceZ - 0.5 },
  };
}
