// ============================================================
//  L'ASCENSEUR DU TEMPS
//  Le défilement de la page donne un nombre entre 0 et 1,
//  ce nombre donne l'année (2006 → 2046), et l'année pilote tout :
//  la ville, les bulles de souvenir, Mémo, le portail 2026, la fin.
// ============================================================
import { ITEMS, ROOMS } from '../data/items.js';
import { MEMO_LINES, CHAPTERS } from '../data/memo.js';
import { createCity } from './city.js';
import { openDetail } from '../ui/dialog.js';

const START = 2006, END = 2046;
const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let city, section, active = false, lastYear = -1, lastCardsKey = '', lastLine = null, ended = false;
let autoplay = false, visitorWord = 'Humanité';

// Toutes les répliques de Mémo, triées par année
const LINES = [
  ...CHAPTERS.map((c) => ({ year: c.year, text: c.text })),
  ...ITEMS.map((it) => ({ year: it.year + 0.15, text: MEMO_LINES[it.title] || it.text })),
].sort((a, b) => a.year - b.year);

function el(tag, text, className) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (className) e.className = className;
  return e;
}

/* ---------- Défilement → année ---------- */
function yearFromScroll() {
  const max = section.offsetHeight - window.innerHeight;
  const p = Math.max(0, Math.min(1, (window.scrollY - section.offsetTop) / max));
  return START + p * (END - START);
}
function scrollToYear(y, smoothScroll = true) {
  const max = section.offsetHeight - window.innerHeight;
  const top = section.offsetTop + ((y - START) / (END - START)) * max;
  window.scrollTo({ top, behavior: smoothScroll && !reduceMotion ? 'smooth' : 'auto' });
}

/* ---------- Bulles de souvenir ---------- */
function renderCards(y) {
  // Au maximum 3 souvenirs à l'écran : les plus récents
  const visible = ITEMS.filter((it) => y >= it.year - 0.2 && y < it.year + 1.7).slice(-3);
  const key = visible.map((v) => v.title).join('|');
  if (key === lastCardsKey) return;
  lastCardsKey = key;
  const box = $('voyCards');
  box.innerHTML = '';
  visible.forEach((it, i) => {
    const room = ROOMS[it.room];
    const card = el('button', undefined, `voy-card ${it.future ? 'future' : 'past'}`);
    card.style.animationDelay = `${i * 0.08}s`;
    const head = el('div', undefined, 'vc-head');
    head.append(el('span', String(it.year), 'vc-year'), el('span', `${room.symbol} ${room.name}`, 'vc-room'));
    card.append(head, el('strong', it.title, 'vc-title'));
    if (it.solves) card.append(el('span', `↳ Résout : ${it.solves}`, 'vc-solves'));
    card.append(el('span', 'Ouvrir le souvenir →', 'vc-open'));
    card.addEventListener('click', () => openDetail(it));
    box.appendChild(card);
  });
}

/* ---------- Mémo ---------- */
function renderMemo(y) {
  let line = LINES[0];
  for (const l of LINES) { if (l.year <= y) line = l; else break; }
  if (line === lastLine) return;
  lastLine = line;
  const bubble = $('memoBubble');
  bubble.classList.remove('pop');
  void bubble.offsetWidth;
  bubble.textContent = line.text;
  bubble.classList.add('pop');
}

/* ---------- Barre du temps ---------- */
function buildTimebar() {
  const bar = $('voyTimebar');
  ITEMS.forEach((it) => {
    const dot = el('span', undefined, `tb-dot ${it.future ? 'future' : 'past'}`);
    dot.style.left = `${((it.year - START) / (END - START)) * 100}%`;
    bar.appendChild(dot);
  });
  [2006, 2016, 2026, 2036, 2046].forEach((yr) => {
    const b = el('button', String(yr), 'tb-tick');
    b.style.left = `${((yr - START) / (END - START)) * 100}%`;
    b.setAttribute('aria-label', `Aller en ${yr}`);
    b.addEventListener('click', () => { stopAutoplay(); scrollToYear(yr === 2046 ? 2046 : yr + 0.01); });
    bar.appendChild(b);
  });
}

/* ---------- Image par image ---------- */
function frame() {
  if (!active) return;
  if (autoplay) window.scrollBy(0, Math.max(1, window.innerHeight * 0.006));

  const y = yearFromScroll();
  if (Math.abs(y - lastYear) > 0.004) {
    lastYear = y;
    city.update(y);

    const yr = Math.floor(y + 0.001);
    $('voyYear').textContent = yr;
    const future = y >= 2026;
    $('voyStage').classList.toggle('is-future', future);
    $('voyEra').textContent = future ? 'SOUVENIRS DU FUTUR · MÉMOIRE INSTABLE' : 'PASSÉ RÉEL · ARCHIVES VÉRIFIÉES';
    $('voyCursor').style.left = `${((y - START) / (END - START)) * 100}%`;

    // Traversée du portail 2026 : effet glitch
    $('voyStage').classList.toggle('glitching', y > 2025.5 && y < 2026.6);
    $('voyHint').classList.toggle('gone', y > 2006.6);

    renderCards(y);
    renderMemo(y);

    const isEnd = y >= 2045.85;
    if (isEnd !== ended) {
      ended = isEnd;
      $('voyEnd').classList.toggle('show', isEnd);
      $('voyStage').classList.toggle('ended', isEnd);
      if (isEnd) stopAutoplay();
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- Lecture automatique (pratique pour la présentation !) ---------- */
function startAutoplay() {
  if (lastYear >= 2045.8) scrollToYear(START, false);
  autoplay = true;
  $('voyPlay').textContent = '❚❚ Pause';
  $('voyPlay').setAttribute('aria-pressed', 'true');
}
function stopAutoplay() {
  autoplay = false;
  $('voyPlay').textContent = '▶ Voyage automatique';
  $('voyPlay').setAttribute('aria-pressed', 'false');
}

/* ---------- Carte postale de 2046 (image téléchargeable) ---------- */
function downloadPostcard() {
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 750;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 750);
  sky.addColorStop(0, '#0b2f4f'); sky.addColorStop(1, '#f2c98a');
  g.fillStyle = sky; g.fillRect(0, 0, 1200, 750);
  g.fillStyle = 'rgba(255,241,201,.9)'; g.beginPath(); g.arc(930, 200, 60, 0, Math.PI * 2); g.fill();
  // silhouette de ville verte
  let x = 0; let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  while (x < 1200) {
    const w = 70 + rnd() * 60, h = 150 + rnd() * 220;
    g.fillStyle = '#12384a'; g.fillRect(x, 650 - h, w, h);
    g.fillStyle = '#3fbf7f'; for (let k = 0; k < w / 22; k++) { g.beginPath(); g.arc(x + 10 + k * 22, 650 - h - 4, 12, 0, Math.PI * 2); g.fill(); }
    x += w + 12;
  }
  g.fillStyle = '#0d1220'; g.fillRect(0, 650, 1200, 100);
  g.fillStyle = 'rgba(3,6,15,.55)'; g.fillRect(60, 60, 640, 300);
  g.strokeStyle = '#69f2ed'; g.lineWidth = 3; g.strokeRect(60, 60, 640, 300);
  g.fillStyle = '#69f2ed'; g.font = '500 20px monospace'; g.fillText('CARTE POSTALE · MUSEUM 2046', 90, 105);
  g.fillStyle = '#ffffff'; g.font = 'bold 64px sans-serif'; g.fillText('Bons baisers', 90, 185); g.fillText('de 2046 !', 90, 255);
  g.fillStyle = '#f5ca78'; g.font = '500 24px monospace'; g.fillText(`FRAGMENT : ${visitorWord.toUpperCase()}`.slice(0, 40), 90, 315);
  g.fillStyle = '#eff7ff'; g.font = '22px sans-serif';
  g.fillText("J'ai traversé 40 ans de réussites humaines. À nous de construire la suite.", 60, 715);
  const a = document.createElement('a');
  a.download = 'carte-postale-2046.png';
  a.href = c.toDataURL('image/png');
  a.click();
}

/* ---------- Démarrage ---------- */
export function initVoyage({ onExplore }) {
  section = $('voyage');
  city = createCity($('voyCity'));
  buildTimebar();

  $('voyPlay').addEventListener('click', () => (autoplay ? stopAutoplay() : startAutoplay()));
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, (e) => {
    if (autoplay && !(e.target && e.target.id === 'voyPlay')) stopAutoplay();
  }, { passive: true }));

  $('voyRestart').addEventListener('click', () => { scrollToYear(START, false); });
  $('voyPostcard').addEventListener('click', downloadPostcard);
  document.querySelectorAll('[data-explore]').forEach((b) => b.addEventListener('click', () => {
    stopAutoplay();
    onExplore();
  }));
}

export function startVoyage(word) {
  if (word) visitorWord = word;
  $('voyWord').textContent = visitorWord.toUpperCase();
  section.classList.remove('hidden');
  active = true;
  lastYear = -1;
  window.scrollTo(0, section.offsetTop);
  requestAnimationFrame(frame);
}

export function stopVoyage() {
  active = false;
  stopAutoplay();
  section.classList.add('hidden');
}
