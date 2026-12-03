// ============================================================
//  LA VILLE QUI ÉVOLUE DE 2006 À 2046 (dessin SVG)
//  Tout dépend d'un seul nombre : l'année (ex. 2017.4).
//  Chaque élément a sa règle : « apparaît entre telle et telle année ».
// ============================================================

const NS = 'http://www.w3.org/2000/svg';
const W = 1600, H = 700, GROUND = 590;

// ---------- Petits outils ----------
const clamp01 = (v) => Math.max(0, Math.min(1, v));
// 0 avant a, 1 après b, transition douce entre les deux
export const smooth = (a, b, y) => { const t = clamp01((y - a) / (b - a)); return t * t * (3 - 2 * t); };

function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}
// Couleur selon l'année, à partir de "clés" [[année, couleur], ...]
function colorAt(keys, y) {
  if (y <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (y <= keys[i][0]) {
      const [y0, c0] = keys[i - 1], [y1, c1] = keys[i];
      return mix(c0, c1, (y - y0) / (y1 - y0));
    }
  }
  return keys[keys.length - 1][1];
}

// Mélange de deux couleurs déjà calculées ("#rrggbb" ou "rgb(r,g,b)")
const toRgb = (c) => (c[0] === '#' ? hexToRgb(c) : c.match(/\d+/g).map(Number));
function mixCss(a, b, t) {
  const A = toRgb(a), B = toRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}

function svg(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

// Générateur pseudo-aléatoire stable (la ville est la même à chaque visite)
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

// ---------- Palettes par époque ----------
const SKY_TOP = [[2006, '#070d18'], [2016, '#08111f'], [2026, '#071426'], [2036, '#06203a'], [2046, '#0b3050']];
const SKY_BOTTOM = [[2006, '#3b2f27'], [2016, '#3a3030'], [2026, '#1a2c55'], [2036, '#1f6f86'], [2046, '#e9cf9c']];
const BUILDING = [[2006, '#0d1119'], [2020, '#0d1424'], [2030, '#0c1a2e'], [2046, '#0f2c3c']];
const FAR = [[2006, '#1c1b20'], [2026, '#13203a'], [2046, '#1d4a5a']];
const FAR2 = [[2006, '#2a2623'], [2026, '#1b2c4c'], [2046, '#4d8a92']];
const WINDOW = [[2006, '#f0c27a'], [2025, '#f2d49a'], [2027, '#9eeef6'], [2046, '#d9fbf6']];
const HORIZON = [[2006, '#5a4632'], [2026, '#24427a'], [2036, '#2f98a8'], [2046, '#f4dcaa']];

export function createCity(container) {
  const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMax slice', class: 'city', 'aria-hidden': 'true' });
  container.appendChild(root);
  const defs = svg('defs', {}, root);

  // Dégradé du ciel (modifié à chaque image)
  const skyGrad = svg('linearGradient', { id: 'skyGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  const skyTop = svg('stop', { offset: '0%' }, skyGrad);
  const skyBottom = svg('stop', { offset: '100%' }, skyGrad);
  const glow = svg('radialGradient', { id: 'sunGlow' }, defs);
  svg('stop', { offset: '0%', 'stop-color': '#fff6d8', 'stop-opacity': 1 }, glow);
  svg('stop', { offset: '100%', 'stop-color': '#e8c982', 'stop-opacity': 0 }, glow);
  const disk = svg('radialGradient', { id: 'sunDisk', cx: '42%', cy: '40%' }, defs);
  svg('stop', { offset: '0%', 'stop-color': '#fffaf0' }, disk);
  const diskEdge = svg('stop', { offset: '100%' }, disk);
  const vine = svg('linearGradient', { id: 'vine', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  svg('stop', { offset: '0%', 'stop-color': '#55bfaf', 'stop-opacity': 0.9 }, vine);
  svg('stop', { offset: '100%', 'stop-color': '#1f6b5c', 'stop-opacity': 0.15 }, vine);
  // Brume au ras de l'horizon : donne la profondeur (perspective atmosphérique)
  const hazeGrad = svg('linearGradient', { id: 'haze', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  const hazeTop = svg('stop', { offset: '0%', 'stop-opacity': 0 }, hazeGrad);
  const hazeBottom = svg('stop', { offset: '100%', 'stop-opacity': 0.75 }, hazeGrad);
  // Façades : arête gauche éclairée par le ciel
  const bodyGrad = svg('linearGradient', { id: 'bodyGrad', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  const bodyEdge = svg('stop', { offset: '0%' }, bodyGrad);
  const bodyMid = svg('stop', { offset: '16%' }, bodyGrad);
  const bodyEnd = svg('stop', { offset: '100%' }, bodyGrad);

  svg('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#skyGrad)' }, root);

  // Étoiles (ciel pur à la fin)
  const stars = svg('g', {}, root);
  const r = rng(7);
  for (let i = 0; i < 70; i++) svg('circle', { cx: r() * W, cy: r() * 260, r: r() * 1.6 + 0.4, fill: '#e8fbff' }, stars);

  // Soleil
  const sunHalo = svg('circle', { cx: 1250, cy: 190, r: 170, fill: 'url(#sunGlow)' }, root);
  const sun = svg('circle', { cx: 1250, cy: 190, r: 52, fill: 'url(#sunDisk)' }, root);

  // Collines + éoliennes
  const hills = svg('path', { d: `M0 470 Q200 400 420 450 T850 440 T1250 430 T1600 450 V${GROUND} H0 Z` }, root);
  const turbines = [[170, 432], [330, 445], [1330, 428], [1470, 440]].map(([x, y], i) => {
    const g = svg('g', { transform: `translate(${x} ${y})` }, root);
    const inner = svg('g', {}, g);
    svg('rect', { x: -2.5, y: -110, width: 5, height: 110, fill: '#d8e6ee' }, inner);
    const rotor = svg('g', { transform: 'translate(0 -110)' }, inner);
    const spin = svg('g', {}, rotor);
    for (let k = 0; k < 3; k++) svg('rect', { x: -2, y: -48, width: 4, height: 48, rx: 2, fill: '#eef6fa', transform: `rotate(${k * 120})` }, spin);
    // Rotation des pales (animation SVG native, autour du moyeu)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      svg('animateTransform', { attributeName: 'transform', type: 'rotate', from: '0', to: '360', dur: `${5 + i}s`, repeatCount: 'indefinite' }, spin);
    }
    svg('circle', { r: 5, fill: '#eef6fa' }, rotor);
    return { inner, start: 2010 + i * 1.5 };
  });

  // Pollution (smog)
  const smog = svg('rect', { x: 0, y: 0, width: W, height: GROUND, fill: '#4a3d30' }, root);

  // Ville très lointaine (plus claire, dans la brume)
  const far2 = svg('g', { opacity: 0.55 }, root);
  const far2R = rng(23);
  for (let x = -30; x < W; x += 34 + far2R() * 30) {
    const h = 70 + far2R() * 120;
    svg('rect', { x, y: GROUND - 60 - h, width: 26 + far2R() * 30, height: h + 60 }, far2);
  }

  // Immeubles lointains
  const far = svg('g', {}, root);
  const farR = rng(11);
  for (let x = -20; x < W; x += 60 + farR() * 40) {
    const h = 120 + farR() * 170;
    svg('rect', { x, y: GROUND - h, width: 50 + farR() * 40, height: h }, far);
  }

  svg('rect', { x: 0, y: GROUND - 260, width: W, height: 260, fill: 'url(#haze)' }, root);

  // Immeubles principaux
  const R = rng(42);
  const buildings = [];
  const SPOTS = [[40, 120], [190, 150], [370, 110], [510, 170], [710, 130], [880, 160], [1070, 120], [1220, 150], [1400, 140]];
  SPOTS.forEach(([x, w], i) => {
    const base = 170 + R() * 230;
    const grow = i % 3 === 1 ? 90 : 0;             // certaines tours grandissent après 2030
    const g = svg('g', {}, root);
    const body = svg('rect', { x, width: w, fill: 'url(#bodyGrad)' }, g);
    const rim = svg('rect', { x, width: w, height: 1.5, opacity: 0.55 }, g);
    // Fenêtres
    const wins = svg('g', {}, g);
    const winList = [];
    for (let wy = 0; wy < 22; wy++) {
      for (let wx = 0; wx < Math.floor((w - 20) / 22); wx++) {
        const lit = R() > 0.5;
        const rect = svg('rect', { x: x + 14 + wx * 22, width: 7, height: 10, rx: 1, opacity: lit ? 0.35 + R() * 0.6 : 0.05 }, wins);
        winList.push({ rect, row: wy });
      }
    }
    // Écran publicitaire (apparaît vers 2010)
    const screen = svg('g', {}, g);
    svg('rect', { x: x + 14, width: w - 28, height: 46, rx: 2, fill: '#071426', stroke: '#42d9e8', 'stroke-width': 1, 'stroke-opacity': 0.6 }, screen);
    svg('rect', { x: x + 22, y: 12, width: (w - 44) * 0.6, height: 4, rx: 2, fill: '#42d9e8', opacity: 0.85, class: 'screen-line' }, screen);
    svg('rect', { x: x + 22, y: 26, width: (w - 44) * 0.85, height: 4, rx: 2, fill: '#e8c982', opacity: 0.7, class: 'screen-line' }, screen);
    // Toit : panneaux solaires + jardin
    const roof = svg('g', {}, g);
    const solar = svg('g', {}, roof);
    for (let k = 0; k < Math.floor(w / 34); k++) svg('rect', { x: x + 6 + k * 34, y: -14, width: 28, height: 12, fill: '#12305a', stroke: '#42d9e8', 'stroke-width': 0.8, 'stroke-opacity': 0.6, transform: `skewX(-20)`, 'transform-origin': `${x + 20 + k * 34} -8` }, solar);
    const garden = svg('g', {}, roof);
    const trees = [];
    for (let k = 0; k < Math.floor(w / 26); k++) {
      const r0 = 13 + R() * 6;
      const t = svg('circle', { cx: x + 14 + k * 26, cy: -6, r: r0, fill: k % 2 ? '#3aa58a' : '#2f8f74' }, garden);
      trees.push({ t, r0 });
    }
    const vines = svg('rect', { x, width: w, fill: 'url(#vine)' }, g);
    buildings.push({ x, w, base, grow, body, rim, winList, screen, roof, solar, garden, trees, vines, i });
  });

  // Rue
  svg('rect', { x: 0, y: GROUND, width: W, height: H - GROUND, fill: '#050a14' }, root);
  const sidewalk = svg('rect', { x: 0, y: GROUND, width: W, height: 12 }, root);
  svg('line', { x1: 0, y1: GROUND + 62, x2: W, y2: GROUND + 62, stroke: '#a9b7c7', 'stroke-width': 2, 'stroke-dasharray': '40 30', opacity: 0.25 }, root);
  const streetTrees = svg('g', {}, root);
  const sTrees = [];
  for (let x = 120; x < W; x += 230) {
    const t = svg('g', { transform: `translate(${x} ${GROUND + 6})` }, streetTrees);
    const inner = svg('g', {}, t);
    svg('rect', { x: -2.5, y: -40, width: 5, height: 40, fill: '#2b2620' }, inner);
    svg('circle', { cx: 0, cy: -52, r: 24, fill: '#2f8f74' }, inner);
    svg('circle', { cx: -7, cy: -60, r: 12, fill: '#55bfaf', opacity: 0.5 }, inner);
    sTrees.push(inner);
  }

  // ---------- Véhicules (animés en CSS) ----------
  const vehicles = svg('g', {}, root);
  function vehicle(kind, y, dur, delay, draw) {
    const g = svg('g', { class: `veh ${kind}`, style: `animation-duration:${dur}s;animation-delay:${delay}s` }, vehicles);
    const inner = svg('g', { transform: `translate(0 ${y})` }, g);
    draw(inner);
    return g;
  }
  const gasCar = (g) => {
    svg('rect', { x: 0, y: -26, width: 90, height: 22, rx: 6, fill: '#3b4250' }, g);
    svg('rect', { x: 18, y: -40, width: 48, height: 16, rx: 5, fill: '#2a303a' }, g);
    svg('rect', { x: 84, y: -20, width: 6, height: 4, rx: 2, fill: '#f0c27a' }, g);
    svg('circle', { cx: 20, cy: -3, r: 8, fill: '#111' }, g); svg('circle', { cx: 72, cy: -3, r: 8, fill: '#111' }, g);
    [0, 1, 2].forEach((k) => svg('circle', { cx: -10 - k * 14, cy: -12 - k * 4, r: 6 + k * 3, fill: '#4a453e', opacity: 0.35 - k * 0.1 }, g));
  };
  const eCar = (g) => {
    svg('rect', { x: 0, y: -26, width: 92, height: 22, rx: 10, fill: '#e8f1f6' }, g);
    svg('rect', { x: 16, y: -42, width: 54, height: 18, rx: 8, fill: '#9fd4e6' }, g);
    svg('circle', { cx: 20, cy: -3, r: 8, fill: '#111' }, g); svg('circle', { cx: 72, cy: -3, r: 8, fill: '#111' }, g);
    svg('rect', { x: 6, y: 2, width: 80, height: 3, rx: 2, fill: '#42d9e8', class: 'glow' }, g);
  };
  const pod = (g) => {
    svg('rect', { x: 0, y: -40, width: 70, height: 36, rx: 18, fill: '#f5fbff' }, g);
    svg('rect', { x: 10, y: -34, width: 50, height: 16, rx: 8, fill: '#42d9e8', opacity: 0.6 }, g);
    svg('rect', { x: 6, y: 0, width: 58, height: 3, rx: 2, fill: '#42d9e8', class: 'glow' }, g);
  };
  const drone = (g) => {
    svg('rect', { x: -14, y: -3, width: 28, height: 6, rx: 3, fill: '#cfe3ee' }, g);
    svg('line', { x1: -22, y1: -8, x2: -6, y2: -8, stroke: '#cfe3ee', 'stroke-width': 2 }, g);
    svg('line', { x1: 6, y1: -8, x2: 22, y2: -8, stroke: '#cfe3ee', 'stroke-width': 2 }, g);
    svg('circle', { cx: 0, cy: 6, r: 2.5, fill: '#e8c982', class: 'blink' }, g);
  };
  const flyer = (g) => {
    svg('ellipse', { cx: 40, cy: 0, rx: 46, ry: 14, fill: '#e9f6ff' }, g);
    svg('ellipse', { cx: 46, cy: -8, rx: 22, ry: 10, fill: '#42d9e8', opacity: 0.7 }, g);
    svg('ellipse', { cx: 40, cy: 14, rx: 36, ry: 4, fill: '#42d9e8', class: 'glow', opacity: 0.6 }, g);
  };
  const V = {
    gas: [vehicle('gas', GROUND + 50, 14, 0, gasCar), vehicle('gas rev', GROUND + 90, 17, -6, gasCar), vehicle('gas', GROUND + 50, 14, -8, gasCar)],
    ecar: [vehicle('ecar', GROUND + 50, 11, -3, eCar), vehicle('ecar rev', GROUND + 90, 13, -9, eCar)],
    pod: [vehicle('pod', GROUND + 50, 12, -5, pod), vehicle('pod rev', GROUND + 90, 10, -1, pod)],
    drone: [vehicle('drone', 360, 18, -4, drone), vehicle('drone rev', 300, 22, -12, drone)],
    flyer: [vehicle('flyer', 230, 16, -2, flyer), vehicle('flyer rev', 300, 20, -11, flyer), vehicle('flyer', 160, 24, -16, flyer)],
  };
  const setGroup = (list, op) => list.forEach((v) => { v.style.opacity = op; v.style.visibility = op < 0.02 ? 'hidden' : 'visible'; });

  // ---------- Mise à jour selon l'année ----------
  function update(y) {
    skyTop.setAttribute('stop-color', colorAt(SKY_TOP, y));
    skyBottom.setAttribute('stop-color', colorAt(SKY_BOTTOM, y));

    stars.setAttribute('opacity', 0.15 + 0.85 * smooth(2034, 2044, y));
    const clean = smooth(2028, 2046, y);
    diskEdge.setAttribute('stop-color', colorAt([[2006, '#9d8f74'], [2026, '#cbd6e6'], [2046, '#f6dfa8']], y));
    sun.setAttribute('opacity', 0.45 + 0.55 * clean);
    const horizon = colorAt(HORIZON, y);
    hazeTop.setAttribute('stop-color', horizon);
    hazeBottom.setAttribute('stop-color', horizon);
    sunHalo.setAttribute('opacity', 0.15 + 0.85 * clean);
    hills.setAttribute('fill', colorAt([[2006, '#141519'], [2026, '#0f1b2c'], [2046, '#1f5a4a']], y));
    turbines.forEach((t) => t.inner.setAttribute('transform', `scale(1 ${smooth(t.start, t.start + 3, y)})`));
    smog.setAttribute('opacity', 0.3 * (1 - smooth(2012, 2032, y)));
    far.setAttribute('fill', colorAt(FAR, y));
    far2.setAttribute('fill', colorAt(FAR2, y));

    const bodyColor = colorAt(BUILDING, y);
    bodyEdge.setAttribute('stop-color', mixCss(bodyColor, horizon, 0.35));
    bodyMid.setAttribute('stop-color', bodyColor);
    bodyEnd.setAttribute('stop-color', bodyColor);
    const winColor = colorAt(WINDOW, y);
    buildings.forEach((b) => {
      const h = b.base + b.grow * smooth(2030, 2040, y);
      const top = GROUND - h;
      b.body.setAttribute('y', top);
      b.body.setAttribute('height', h);
      b.rim.setAttribute('y', top);
      b.rim.setAttribute('fill', horizon);
      b.winList.forEach(({ rect, row }) => {
        const wy = top + 18 + row * 24;
        rect.setAttribute('y', wy);
        rect.setAttribute('fill', winColor);
        rect.style.display = wy > GROUND - 20 ? 'none' : '';
      });
      // écran sur la façade
      const sOp = smooth(2009 + (b.i % 3), 2012 + (b.i % 3), y) * (b.i % 2 === 0 ? 1 : 0);
      b.screen.setAttribute('transform', `translate(0 ${top + 40})`);
      b.screen.setAttribute('opacity', sOp);
      // toit
      b.roof.setAttribute('transform', `translate(0 ${top})`);
      b.solar.setAttribute('opacity', smooth(2015 + (b.i % 4), 2019 + (b.i % 4), y) * (1 - smooth(2032, 2036, y) * 0.6));
      const g = smooth(2028 + (b.i % 4) * 1.5, 2034 + (b.i % 4) * 1.5, y);
      b.trees.forEach(({ t, r0 }) => t.setAttribute('r', Math.max(0.01, r0 * g)));
      b.garden.setAttribute('opacity', g);
      // façades végétalisées
      const vg = smooth(2033 + (b.i % 3), 2041 + (b.i % 3), y);
      b.vines.setAttribute('y', top + h * (1 - 0.55 * vg));
      b.vines.setAttribute('height', h * 0.55 * vg);
      b.vines.setAttribute('opacity', vg * 0.75);
    });

    sidewalk.setAttribute('fill', colorAt([[2006, '#1c1c20'], [2046, '#1f4a40']], y));
    sTrees.forEach((t, i) => t.setAttribute('transform', `scale(${smooth(2027 + i * 0.6, 2033 + i * 0.6, y)})`));

    setGroup(V.gas, 1 - smooth(2018, 2026, y));
    setGroup(V.ecar, smooth(2013, 2018, y) * (1 - smooth(2034, 2040, y)));
    setGroup(V.pod, smooth(2029, 2034, y));
    setGroup(V.drone, smooth(2015, 2019, y));
    setGroup(V.flyer, smooth(2035, 2040, y));
  }

  return { update };
}
