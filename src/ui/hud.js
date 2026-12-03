// Affichage de l'année courante et de l'indice "Appuyez sur E"
const yearEl = document.getElementById('year');
const hintEl = document.getElementById('hint');
let lastHint = null;

export function setYear(year) {
  if (yearEl.textContent === String(year)) return;
  yearEl.textContent = year;
  yearEl.classList.toggle('future', year > 2026);
}

export function setHint(title) {
  if (title === lastHint) return;
  lastHint = title;
  hintEl.style.display = title ? 'block' : 'none';
  if (title) hintEl.textContent = `Appuyez sur E ou cliquez pour voir : ${title}`;
}

// Sur petit écran, la mémoire et les boutons se replient derrière un bouton « ⋯ »
const menuBtn = document.getElementById('hudMenu');
const menuPanel = document.getElementById('hudMemory');
menuBtn.addEventListener('click', () => {
  const open = menuBtn.getAttribute('aria-expanded') !== 'true';
  menuBtn.setAttribute('aria-expanded', String(open));
  menuPanel.classList.toggle('open', open);
});
