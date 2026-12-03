// Déplacements animés de la caméra : « s'approcher d'une œuvre ».
// La caméra glisse (≈ 1 s, accélération douce) jusqu'à un point de vue devant l'œuvre.
// Mouvement réduit : téléportation immédiate.
import * as THREE from 'three';
import { PLAYER } from '../config.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Accélère puis ralentit (0 → 1)
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Plus court chemin entre deux angles (évite de faire un tour complet sur soi-même)
function angleDelta(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Point de vue devant une œuvre : dans l'allée, un peu en retrait, tourné vers la vitrine
export function viewpointFor(exhibit) {
  const { x, z } = exhibit.pos;
  const side = Math.sign(x) || 1;
  // ≈ 4,9 m de l'œuvre : la vitrine et son étiquette tiennent dans l'écran
  const pos = new THREE.Vector3(x - side * 4.6, PLAYER.height, z + 1.6);
  const yaw = Math.atan2(-(x - pos.x), -(z - pos.z));   // regarde vers l'œuvre
  return { pos, yaw };
}

export function createTravel({ controls, camera }) {
  let anim = null;   // { from, to, yaw0, dYaw, t, duration, resolve }

  // Lance un déplacement ; la promesse est tenue à l'arrivée (ou si un autre déplacement le remplace)
  function goTo({ pos, yaw }, duration = 1) {
    if (anim) anim.resolve(false);
    if (reduceMotion || duration <= 0) {
      controls.setPose(pos, yaw);
      anim = null;
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const yaw0 = controls.getYaw();
      anim = { from: camera.position.clone(), to: pos.clone(), yaw0, dYaw: angleDelta(yaw0, yaw), t: 0, duration, resolve };
    });
  }

  // Avance l'animation ; renvoie true tant que la caméra est en mouvement
  function update(dt) {
    if (!anim) return false;
    anim.t = Math.min(1, anim.t + dt / anim.duration);
    const k = easeInOutCubic(anim.t);
    const p = anim.from.clone().lerp(anim.to, k);
    controls.setPose(p, anim.yaw0 + anim.dYaw * k);
    if (anim.t >= 1) {
      const done = anim;
      anim = null;
      done.resolve(true);
    }
    return true;
  }

  function cancel() {
    if (anim) { anim.resolve(false); anim = null; }
  }

  return { goTo, update, cancel, isMoving: () => anim !== null };
}
