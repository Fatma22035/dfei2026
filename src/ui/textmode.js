// Version texte : accessibilité + secours si l'ordinateur ne gère pas la 3D.
// Elle contient TOUT le contenu : comparatifs, œuvres, défis et questions 2046.
import { ROOMS } from '../data/items.js';

const panel = document.getElementById('textmode');
let returnFocus = null;

export const isTextOpen = () => panel.style.display === 'block';

export function showText() {
  returnFocus = document.activeElement;
  panel.style.display = 'block';
  document.getElementById('close-text').focus();
}

function el(tag, text, className) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (className) e.className = className;
  return e;
}

export function initTextMode(items) {
  const list = document.getElementById('tm-list');
  list.innerHTML = '';

  Object.entries(ROOMS).forEach(([id, room]) => {
    const section = el('section', undefined, 'tm-room');
    section.append(el('h3', `${room.num} · ${room.name.toUpperCase()}`, 'room-title'));
    section.append(el('p', room.text, 'tm-intro'));

    // 2006 → 2026 → 2046 ?
    const arc = el('ul', undefined, 'tm-arc');
    [['2006', room.arc[2006]], ['2026', room.arc[2026]], ['2046 ?', room.arc[2046]]].forEach(([y, t]) => {
      const li = el('li');
      li.append(el('b', `${y} : `), document.createTextNode(t));
      arc.appendChild(li);
    });
    section.append(arc);

    // Œuvres
    items.filter((i) => i.room === id).forEach((i) => {
      const art = el('article', undefined, i.future ? 'future' : '');
      art.append(el('div', String(i.year), 'y'), el('h4', i.title));
      art.append(el('span', i.future ? 'Souvenir du futur (imaginaire)' : 'Événement réel', 'tag'));
      art.append(el('p', i.text));
      if (i.solves) art.append(el('p', `Résout le défi : ${i.solves}`, 'tm-solves'));
      section.append(art);
    });

    // Défis
    section.append(el('p', `Défis encore ouverts : ${room.challenges.join(' · ')}.`, 'tm-challenges'));
    list.appendChild(section);
  });

  document.querySelectorAll('[data-open-text]').forEach((b) => b.addEventListener('click', showText));
  document.getElementById('close-text').addEventListener('click', () => {
    panel.style.display = 'none';
    if (returnFocus) returnFocus.focus();
  });
}
