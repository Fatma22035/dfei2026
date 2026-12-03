// Mémoire du futur (0-100 %) : partagée entre la carte des salles et la galerie 3D.
// Elle baisse avec le temps ; "Sauvegarder" et "Restaurer un souvenir" la font remonter.
import { MEMORY } from '../config.js';

let memory = MEMORY.start;
const listeners = [];

function render() {
  const fill = document.getElementById('memory-fill');
  if (fill) fill.style.width = `${memory}%`;
  document.querySelectorAll('[data-memory-value]').forEach((el) => { el.textContent = `${memory} %`; });
  listeners.forEach((fn) => fn(memory));
}

export function initMemory() {
  render();
  setInterval(() => {
    if (memory > 0) {
      memory = Math.max(0, memory - MEMORY.lossPerTick);
      render();
    }
  }, MEMORY.tickMs);
  document.getElementById('save-btn').addEventListener('click', () => setMemory(100));
}

export function setMemory(v) {
  memory = Math.max(0, Math.min(100, Math.round(v)));
  render();
}
export const addMemory = (delta) => setMemory(memory + delta);
export const onMemoryChange = (fn) => listeners.push(fn);

// Valeur entre 0 et 1
export const getMemory = () => memory / 100;
