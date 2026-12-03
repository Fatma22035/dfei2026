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
  sky.addColorStop(0, '#071426'); sky.addColorStop(0.55, '#0b3050'); sky.addColorStop(1, '#e9cf9c');
  g.fillStyle = sky; g.fillRect(0, 0, 1200, 750);
  const sunGlow = g.createRadialGradient(930, 220, 10, 930, 220, 200);
  sunGlow.addColorStop(0, 'rgba(255,250,240,.95)'); sunGlow.addColorStop(0.3, 'rgba(246,223,168,.5)'); sunGlow.addColorStop(1, 'rgba(246,223,168,0)');
  g.fillStyle = sunGlow; g.fillRect(700, 0, 460, 460);
  // silhouette de ville végétalisée
  let x = 0; let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  while (x < 1200) {
    const w = 70 + rnd() * 60, h = 150 + rnd() * 220;
    g.fillStyle = '#0f2c3c'; g.fillRect(x, 650 - h, w, h);
    g.fillStyle = 'rgba(217,251,246,.55)';
    for (let wy = 650 - h + 18; wy < 630; wy += 24) for (let wx = x + 12; wx < x + w - 10; wx += 20) if (rnd() > 0.55) g.fillRect(wx, wy, 6, 9);
    g.fillStyle = '#2f8f74'; for (let k = 0; k < w / 22; k++) { g.beginPath(); g.arc(x + 10 + k * 22, 650 - h - 4, 12, 0, Math.PI * 2); g.fill(); }
    x += w + 12;
  }
  g.fillStyle = '#040b16'; g.fillRect(0, 650, 1200, 100);
  // Panneau de verre
  g.fillStyle = 'rgba(4,11,22,.72)';
  g.beginPath(); g.roundRect(60, 60, 660, 310, 22); g.fill();
  g.strokeStyle = 'rgba(66,217,232,.55)'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = '#42d9e8'; g.font = '500 18px "Geist Mono Variable", monospace'; g.fillText('CARTE POSTALE · MUSEUM 2046', 96, 108);
  g.fillStyle = '#f4f7fa'; g.font = '400 76px "Instrument Serif", Georgia, serif'; g.fillText('Bons baisers', 92, 196);
  g.fillStyle = '#42d9e8'; g.font = 'italic 400 76px "Instrument Serif", Georgia, serif'; g.fillText('de 2046 !', 92, 272);
  g.fillStyle = '#e8c982'; g.font = 'italic 400 32px "Instrument Serif", Georgia, serif'; g.fillText(`Fragment de mémoire : ${visitorWord}`.slice(0, 44), 96, 330);
  g.fillStyle = '#f4f7fa'; g.font = '500 22px "Geist Variable", sans-serif';
  g.fillText("J'ai traversé 40 ans de réussites humaines. À nous de construire la suite.", 60, 712);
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
  $('voyWord').textContent = visitorWord;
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
