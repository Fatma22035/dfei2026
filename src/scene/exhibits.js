// Les œuvres : socle sombre à liseré néon + vitrine de verre aux arêtes lumineuses + objet qui brille + étiquette
import * as THREE from 'three';
import { COLORS, GALLERY } from '../config.js';
import { makeLabel } from './labels.js';
import { neonMaterial, neonLineMaterial } from './neon.js';

// Forme de l'objet selon la salle (remplaçable par de vrais modèles 3D .glb)
const SHAPES = {
  tech:      () => new THREE.BoxGeometry(0.6, 0.6, 0.6),
  sante:     () => new THREE.TorusKnotGeometry(0.3, 0.1, 100, 16),
  espace:    () => new THREE.ConeGeometry(0.35, 0.9, 24),
  planete:   () => new THREE.IcosahedronGeometry(0.45, 1),
  transport: () => new THREE.CapsuleGeometry(0.22, 0.5, 8, 16),
  agri:      () => new THREE.DodecahedronGeometry(0.45),
  apprendre: () => new THREE.OctahedronGeometry(0.5),
  societe:   () => new THREE.TorusGeometry(0.35, 0.13, 16, 48),
};

const pedestalMat = new THREE.MeshStandardMaterial({ color: 0x0a1222, roughness: 0.3, metalness: 0.8 });

// Dégradé vertical pour les faisceaux de projecteur : lumineux près du plafond, nul au sol
let beamTexture = null;
function getBeamTexture() {
  if (beamTexture) return beamTexture;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 128);
  // alphaMap lit le canal vert : dégradé opaque du blanc (visible) au noir (invisible)
  grad.addColorStop(0, '#e6e6e6');
  grad.addColorStop(0.45, '#4d4d4d');
  grad.addColorStop(1, '#000000');
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 128);
  beamTexture = new THREE.CanvasTexture(c);
  return beamTexture;
}
const glassGeo = new THREE.BoxGeometry(1.5, 1.7, 1.5);
const glassEdges = new THREE.EdgesGeometry(glassGeo);

export function createExhibits(scene, items) {
  const exhibits = [];
  const pickables = [];

  items.forEach((item, i) => {
    const x = i % 2 === 0 ? -4.3 : 4.3;
    const z = GALLERY.startZ - i * GALLERY.spacing;
    const color = item.future ? COLORS.future : COLORS.past;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);

    // Socle carré sombre + liseré néon en haut et en bas
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.5), pedestalMat);
    ped.position.y = 0.45;
    group.add(ped);
    [0.9, 0.02].forEach((y) => {
      const rim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.52, 1.52)), neonLineMaterial(color, 1.6));
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = y;
      group.add(rim);
    });

    // Halo au sol (plus marqué sous les projecteurs du passé)
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(1.4, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: item.future ? 0.08 : 0.14, depthWrite: false }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.015;
    group.add(halo);

    // Vitrine de verre + arêtes néon
    const glassMat = new THREE.MeshStandardMaterial({
      color, transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0.9, depthWrite: false, side: THREE.DoubleSide,
    });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.y = 0.9 + 0.85;
    group.add(glass);
    const edgesMat = neonLineMaterial(color, 1.1, { transparent: true, opacity: 0.85 });
    const edges = new THREE.LineSegments(glassEdges, edgesMat);
    edges.position.copy(glass.position);
    group.add(edges);

    // L'objet qui brille
    const mat = new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.25, transparent: !!item.future,
    });
    const obj = new THREE.Mesh((SHAPES[item.room] || SHAPES.planete)(), mat);
    obj.position.y = 1.75;
    group.add(obj);

    // Petit faisceau de lumière qui monte du socle
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.45, 0.8, 24, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }),
    );
    beam.position.y = 1.3;
    group.add(beam);

    // Passé réel : cône de projecteur venu du plafond, comme dans un musée
    if (!item.future) {
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 1.25, 4.3, 32, 1, true),
        new THREE.MeshBasicMaterial({
          color, alphaMap: getBeamTexture(), transparent: true, opacity: 0.14, depthWrite: false,
          side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        }),
      );
      cone.position.y = 3.85;
      group.add(cone);
    }

    const label = makeLabel(item, 2.6);
    label.position.set(x, 3.35, z);
    scene.add(label);

    [ped, obj, glass, label].forEach((o) => { o.userData.idx = i; pickables.push(o); });
    exhibits.push({ item, obj, mat, label, edgesMat, glassMat, pos: new THREE.Vector3(x, 0, z) });
  });

  return { exhibits, pickables };
}

// Animation : rotation + souvenirs du futur qui s'effacent selon la mémoire (0 à 1)
export function updateExhibits(exhibits, t, memory, reduceMotion) {
  exhibits.forEach((ex, i) => {
    if (!reduceMotion) {
      ex.obj.rotation.y = t * 0.6 + i;
      ex.obj.rotation.x = Math.sin(t * 0.4 + i) * 0.2;
      ex.obj.position.y = 1.75 + Math.sin(t * 1.5 + i) * 0.07;
    }
    if (ex.item.future) {
      let op = 0.15 + 0.85 * memory;
      if (!reduceMotion && memory < 0.5 && Math.random() < (0.5 - memory) * 0.3) op *= 0.2; // glitch
      ex.mat.opacity = op;
      ex.mat.emissiveIntensity = 0.15 + 0.4 * op;
      ex.label.material.opacity = op;
      ex.edgesMat.opacity = 0.85 * op;
    }
  });
}
