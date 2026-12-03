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

// Orbite des salles autour du cœur (mêmes valeurs pour les boutons et les lignes SVG)
const ORBIT = { cy: 300, ry: 240, rx: 41, height: 660 };   // cy, ry en px ; rx en % de la largeur
const SVG_NS = 'http://www.w3.org/2000/svg';

function buildMap(onVisit) {
  const map = $('coreMap');

  // Lignes de l'orbite (décor) : une ellipse + un rayon par salle
  const lines = document.createElementNS(SVG_NS, 'svg');
  lines.setAttribute('class', 'orbit-lines');
  lines.setAttribute('aria-hidden', 'true');
  lines.setAttribute('viewBox', `0 0 1000 ${ORBIT.height}`);
  lines.setAttribute('preserveAspectRatio', 'none');
  const ring = document.createElementNS(SVG_NS, 'ellipse');
  Object.entries({ cx: 500, cy: ORBIT.cy, rx: ORBIT.rx * 10, ry: ORBIT.ry, class: 'orbit-ring' }).forEach(([k, v]) => ring.setAttribute(k, v));
  lines.appendChild(ring);
  map.prepend(lines);

  ROOM_IDS.forEach((id, i) => {
    const r = ROOMS[id];
    const items = ITEMS.filter((it) => it.room === id);
    const future = items.filter((it) => it.future).length;
    const real = items.length - future;
    const angle = (-90 + i * (360 / ROOM_IDS.length)) * (Math.PI / 180);
    const x = 50 + ORBIT.rx * Math.cos(angle);
    const y = ORBIT.cy + ORBIT.ry * Math.sin(angle);

    const btn = document.createElement('button');
    btn.className = `room r${i + 1}`;
    btn.dataset.room = id;
    btn.style.left = `${x}%`;
    btn.style.top = `${y}px`;
    // L'anneau montre la part d'œuvres réelles (or) et imaginaires (cyan) ; le texte le dit aussi
    btn.style.setProperty('--real', `${(real / items.length) * 100}%`);
    btn.innerHTML = `<span class="orb" aria-hidden="true"><span class="symbol">${r.symbol}</span></span>
      <span class="node-text"><span class="num">${r.num}</span><span class="room-name"></span><span class="room-short"></span>
      <span class="room-count">${real} réelles · ${future} imaginaires</span><span class="room-check">✦ Restaurée</span></span>`;
    btn.querySelector('.room-name').textContent = r.name;
    btn.querySelector('.room-short').textContent = r.short;
    btn.addEventListener('click', () => openRoom(id));
    map.insertBefore(btn, $('allGalleryBtn'));

    const spoke = document.createElementNS(SVG_NS, 'line');
    Object.entries({ x1: 500, y1: ORBIT.cy, x2: x * 10, y2: y, class: 'spoke', 'data-room': id }).forEach(([k, v]) => spoke.setAttribute(k, v));
    lines.appendChild(spoke);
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
    document.querySelector(`.spoke[data-room="${selectedRoom}"]`).classList.add('on');
    $('restoreBtn').textContent = 'Souvenir restauré ✓';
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
  $('roomNum').textContent = `Dossier d'exposition · ${r.num}`;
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
    const li = el('li', undefined, i.future ? 'future' : 'past');
    const body = el('div');
    body.append(el('span', i.title, 'it-title'));
    body.append(el('small', i.future ? 'Souvenir du futur (imaginaire)' : 'Événement réel', 'it-kind'));
    if (i.solves) body.append(el('small', `Résout : ${i.solves}`, 'it-solves'));
    li.append(el('b', i.year), body);
    list.appendChild(li);
  });

  // Défis encore ouverts
  const ch = $('roomChallenges');
  ch.innerHTML = '';
  r.challenges.forEach((c) => ch.appendChild(el('li', c)));

  $('restoreBtn').textContent = restored.has(id) ? 'Souvenir restauré ✓' : `Restaurer ce souvenir +${MEMORY.restoreGain} %`;
  const detail = $('roomDetail');
  detail.classList.remove('show');
  void detail.offsetWidth; // relance l'animation d'apparition
  detail.classList.add('show');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  detail.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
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
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let autoTimer = null;
  // Toute interaction du visiteur annule la suite automatique : il garde la main.
  const cancelAuto = () => {
    clearTimeout(autoTimer);
    autoTimer = null;
    transition.classList.remove('auto');
  };
  ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => transition.addEventListener(ev, (e) => {
    if (e.target && e.target.id === 'continueBtn') return;
    cancelAuto();
  }, { passive: true }));

  $('startForm').addEventListener('submit', (e) => {
    e.preventDefault();
    word = $('visitorWord').value.trim() || 'Humanité';
    $('transitionWord').textContent = word;
    transition.classList.add('active');
    setTimeout(() => $('continueBtn').focus({ preventScroll: true }), 300);
    // Suite automatique après l'animation (sauf mouvement réduit)
    if (!reduce) {
      transition.classList.add('auto');
      autoTimer = setTimeout(() => { if (autoTimer) $('continueBtn').click(); }, 6200);
    }
  });

  $('continueBtn').addEventListener('click', () => {
    cancelAuto();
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
