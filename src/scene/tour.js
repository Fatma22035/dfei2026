// Visite guidée : la caméra va d'œuvre en œuvre par ordre chronologique,
// s'arrête devant chacune et Mémo la commente (src/data/memo.js).
// Commandes : Pause / Reprendre, Suivante, Voir la fiche, Quitter (ou Échap).
import { MEMO_LINES } from '../data/memo.js';
import { viewpointFor } from './travel.js';

const $ = (id) => document.getElementById(id);

// Temps d'arrêt : au moins 5 s, davantage si la réplique est longue (≈ 15 caractères / s)
const holdFor = (text) => Math.max(5, text.length / 15);

export function createTour({ getExhibits, travel, openDetail, isDialogOpen, onEnd }) {
  let active = false, paused = false;
  let order = [], i = 0, phase = 'move', hold = 0, holdDur = 5, token = 0;
  let line = '';

  const bar = $('tourBar');
  const pauseBtn = $('tourPause');
  const progress = $('tourProgress');

  function render() {
    const ex = order[i];
    const it = ex.item;
    line = MEMO_LINES[it.title] || it.text;
    $('tourStep').textContent = `Œuvre ${i + 1} sur ${order.length}`;
    $('tourYear').textContent = it.year;
    $('tourTitle').textContent = it.title;
    $('tourKind').textContent = it.future ? '✧ Souvenir du futur (imaginaire)' : '◆ Événement réel';
    $('tourKind').classList.toggle('future', !!it.future);
    $('tourYear').classList.toggle('future', !!it.future);
    $('tourLine').textContent = line;
    const last = i >= order.length - 1;
    if (last && document.activeElement === $('tourNext')) pauseBtn.focus();   // ne pas perdre le focus
    $('tourNext').hidden = last;
    progress.style.transform = 'scaleX(0)';
  }

  function go(index) {
    i = index;
    phase = 'move';
    hold = 0;
    render();
    holdDur = holdFor(line);
    const my = ++token;
    travel.goTo(viewpointFor(order[i]), 1.4).then(() => {
      if (!active || my !== token) return;   // visite quittée ou étape déjà changée
      phase = 'hold';
    });
  }

  function setPaused(p) {
    paused = p;
    pauseBtn.textContent = p ? '▶ Reprendre' : '❚❚ Pause';
    pauseBtn.setAttribute('aria-label', p ? 'Reprendre la visite' : 'Mettre la visite en pause');
    bar.classList.toggle('paused', p);
  }

  function start() {
    const exhibits = getExhibits();
    if (!exhibits.length) return;
    // Ordre chronologique (à année égale : ordre de la galerie)
    order = exhibits.map((ex, k) => ({ ex, k })).sort((a, b) => a.ex.item.year - b.ex.item.year || a.k - b.k).map((o) => o.ex);
    active = true;
    setPaused(false);
    bar.hidden = false;
    document.body.classList.add('touring');
    go(0);
    pauseBtn.focus();
  }

  function quit({ silent = false } = {}) {
    if (!active) return;
    active = false;
    token++;
    travel.cancel();
    bar.hidden = true;
    document.body.classList.remove('touring');
    if (!silent && onEnd) onEnd();
  }

  function next() {
    if (i < order.length - 1) go(i + 1);
    else quit();
  }

  // Appelée à chaque image par la boucle principale
  function update(dt) {
    if (!active || paused || isDialogOpen() || phase !== 'hold') return;
    hold += dt;
    progress.style.transform = `scaleX(${Math.min(1, hold / holdDur)})`;
    if (hold >= holdDur) next();
  }

  pauseBtn.addEventListener('click', () => setPaused(!paused));
  $('tourNext').addEventListener('click', next);
  $('tourQuit').addEventListener('click', () => quit());
  $('tourDetail').addEventListener('click', () => {
    setPaused(true);                 // la visite attend pendant la lecture de la fiche
    openDetail(order[i].item);
  });
  window.addEventListener('keydown', (e) => {
    if (active && e.key === 'Escape' && !isDialogOpen()) { e.preventDefault(); quit(); }
  });

  return { start, quit, update, isActive: () => active, isPaused: () => active && paused };
}
