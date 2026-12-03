// Effet "bloom" : fait rayonner les néons et les objets lumineux
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { QUALITY } from '../config.js';

export function createPostFX(renderer, scene, camera) {
  if (!QUALITY.bloom) {
    return { render: () => renderer.render(scene, camera), setSize: () => {} };
  }
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const size = new THREE.Vector2(window.innerWidth, window.innerHeight);
  // force, rayon, seuil : seuls les éléments très lumineux (néons) brillent
  const bloom = new UnrealBloomPass(size, 0.55, 0.35, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  return {
    render: () => composer.render(),
    setSize: (w, h) => { composer.setSize(w, h); bloom.setSize(w, h); },
  };
}
