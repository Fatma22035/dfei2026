// Accueil (terminal Obscur-IA), transition vers 2046 et carte des salles.
// Design d'origine : collègue de l'équipe — adapté pour ouvrir la galerie 3D.
import { ROOMS, ITEMS } from '../data/items.js';
import { MEMORY } from '../config.js';
import { addMemory } from './memory.js';

const $ = (id) => document.getElementById(id);
let selectedRoom = null;
const restored = new Set();
let starsRunning = true;

/* ---------- Ciel étoilé en fond ---------- */
function initStars() {
  const canvas = $('stars');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [];
  function resize() {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    stars = Array.from({ length: Math.min(150, Math.floor(innerWidth / 8)) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 1.5 + 0.3, a: Math.random() * 0.55 + 0.12, s: Math.random() * 0.25 + 0.05,
    }));
  }
  function draw() {
    if (starsRunning) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      stars.forEach((p) => {
        if (!reduce) { p.y -= p.s; if (p.y < 0) p.y = innerHeight; }
        ctx.globalAlpha = p.a * (0.7 + 0.3 * Math.sin(Date.now() * 0.001 + p.x));
        ctx.fillStyle = '#c6f7ff';
        ctx.fillRect(p.x, p.y, p.r, p.r);
      });
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  addEventListener('resize', resize);
  resize();
  draw();
}

/* ---------- Petit message en bas de l'écran ---------- */
let toastTimer;
export function showToast(text) {
  const t = $('toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ---------- Carte des salles générée depuis les données ---------- */
const ROOM_IDS = Object.keys(ROOMS);

function buildMap(onVisit) {
  const map = $('coreMap');
  ROOM_IDS.forEach((id, i) => {
    const r = ROOMS[id];
    const count = ITEMS.filter((it) => it.room === id).length;
    const btn = document.createElement('button');
    btn.className = `room r${i + 1}`;
    btn.dataset.room = id;
    btn.innerHTML = `<span class="num">${r.num}</span><span class="symbol" aria-hidden="true">${r.symbol}</span>
      <h3></h3><p></p><span class="room-count">${count} œuvres</span><span class="room-check" aria-hidden="true">✦ restaurée</span>`;
    btn.querySelector('h3').textContent = r.name;
    btn.querySelector('p').textContent = r.short;
    btn.addEventListener('click', () => openRoom(id));
    map.insertBefore(btn, $('allGalleryBtn'));
  });

  // Un tampon par salle dans le passeport
  $('stamps').innerHTML = ROOM_IDS.map(() => '<span class="stamp">·</span>').join('');

  $('visitBtn').addEventListener('click', () => selectedRoom && onVisit(selectedRoom));
  $('allGalleryBtn').addEventListener('click', () => onVisit(null));

  $('restoreBtn').addEventListener('click', () => {
    if (!selectedRoom) return;
    if (restored.has(selectedRoom)) { showToast('Ce souvenir est déjà dans les archives.'); return; }
    restored.add(selectedRoom);
    const stamp = document.querySelectorAll('.stamp')[restored.size - 1];
    stamp.textContent = ROOMS[selectedRoom].symbol;
    stamp.classList.add('on');
    document.querySelector(`.room[data-room="${selectedRoom}"]`).classList.add('restored');
    $('restoreBtn').textContent = 'SOUVENIR RESTAURÉ ✓';
    addMemory(MEMORY.restoreGain);
    showToast(`Mémoire restaurée : ${ROOMS[selectedRoom].name} ✦`);
    if (restored.size === ROOM_IDS.length) {
      setTimeout(() => showToast('Toutes les archives sont restaurées. Le futur est sauvé ✧'), 3100);
    }
  });
}

// Crée un élément avec du texte (évite d'injecter du HTML)
function el(tag, text, className) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (className) e.className = className;
  return e;
}

function openRoom(id) {
  selectedRoom = id;
  const r = ROOMS[id];
  document.querySelectorAll('.room').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.room === id)));

  $('roomSymbol').textContent = r.symbol;
  $('roomNum').textContent = `DOSSIER D'EXPOSITION · ${r.num}`;
  $('roomTitle').textContent = r.name;
  $('roomText').textContent = r.text;

  // Frise 2006 → 2026 → 2046 ?
  const arc = $('roomArc');
  arc.innerHTML = '';
  [['2006', r.arc[2006], 'past'], ['2026', r.arc[2026], 'now'], ['2046 ?', r.arc[2046], 'future']].forEach(([y, t, cls]) => {
    const li = el('li', undefined, `arc-step ${cls}`);
    li.append(el('b', y), el('span', t));
    arc.appendChild(li);
  });

  // Tableau avant / après
  const tbody = $('roomCompare');
  tbody.innerHTML = '';
  r.compare.forEach(([domain, before, after]) => {
    const tr = document.createElement('tr');
    const th = el('th', domain);
    th.scope = 'row';
    tr.append(th, el('td', before), el('td', after));
    tbody.appendChild(tr);
  });

  // Œuvres
  const list = $('roomItems');
  list.innerHTML = '';
  ITEMS.filter((i) => i.room === id).forEach((i) => {
    const li = el('li', undefined, i.future ? 'future' : '');
    const body = el('div');
    body.append(el('span', i.title, 'it-title'));
    if (i.solves) body.append(el('small', `Résout : ${i.solves}`, 'it-solves'));
    li.append(el('b', i.year), body);
    list.appendChild(li);
  });

  // Défis encore ouverts
  const ch = $('roomChallenges');
  ch.innerHTML = '';
  r.challenges.forEach((c) => ch.appendChild(el('li', c)));

  $('restoreBtn').textContent = restored.has(id) ? 'SOUVENIR RESTAURÉ ✓' : `RESTAURER CE SOUVENIR +${MEMORY.restoreGain} %`;
  const detail = $('roomDetail');
  detail.classList.remove('show');
  void detail.offsetWidth; // relance l'animation d'apparition
  detail.classList.add('show');
  detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  detail.focus({ preventScroll: true });
}

/* ---------- Navigation entre les écrans ---------- */
export function showMap() {
  document.body.classList.remove('in-3d');
  starsRunning = true;
  $('gallery3d').classList.add('hidden');
  $('museum').classList.remove('hidden');
}

export function hideMapFor3D() {
  starsRunning = false;
  $('museum').classList.add('hidden');
  $('gallery3d').classList.remove('hidden');
  document.body.classList.add('in-3d');
}

export function initIntro({ onVisit, onEnter }) {
  let word = 'Humanité';
  initStars();
  buildMap(onVisit);

  const transition = $('transition');
  $('startForm').addEventListener('submit', (e) => {
    e.preventDefault();
    word = $('visitorWord').value.trim() || 'Humanité';
    $('transitionWord').textContent = `FRAGMENT : ${word.toUpperCase()}`;
    transition.classList.add('active');
    setTimeout(() => $('continueBtn').focus(), 300);
  });

  $('continueBtn').addEventListener('click', () => {
    transition.classList.remove('active');
    $('opening').classList.add('hidden');
    document.querySelector('.topbar').classList.add('hidden');
    if (onEnter) {
      onEnter(word);            // → l'ascenseur du temps
    } else {
      $('museum').classList.remove('hidden');
      window.scrollTo(0, 0);
    }
  });
}
