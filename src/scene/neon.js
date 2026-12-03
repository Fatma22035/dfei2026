// Matériaux "néon" : couleurs plus fortes que 1.0 pour que l'effet bloom les fasse briller
import * as THREE from 'three';

export function neonMaterial(hex, intensity = 2.5, opts = {}) {
  const color = new THREE.Color(hex).multiplyScalar(intensity);
  return new THREE.MeshBasicMaterial({ color, toneMapped: false, ...opts });
}

export function neonLineMaterial(hex, intensity = 2.5, opts = {}) {
  const color = new THREE.Color(hex).multiplyScalar(intensity);
  return new THREE.LineBasicMaterial({ color, toneMapped: false, ...opts });
}

// Petite barre lumineuse (néon) entre deux tailles
export function neonBar(w, h, d, hex, intensity) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), neonMaterial(hex, intensity));
}
