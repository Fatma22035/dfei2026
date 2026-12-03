// Étiquettes 3D : le texte est dessiné sur un canvas puis affiché comme sprite.
// Passé réel : plaque de musée (filet doré en haut). Futur : hologramme (cadre cyan fin).
// Les polices viennent de config.js et sont chargées avant la construction de la galerie.
import * as THREE from 'three';
import { CSS_COLORS, FONTS } from '../config.js';

function wrap(ctx, text, maxW, maxLines = 3) {
  const lines = [];
  let line = '';
  text.split(' ').forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  });
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// Fond commun : plaque sombre (passé) ou verre cyan (futur)
function drawPanel(g, W, H, future, s = 1) {
  const accent = future ? CSS_COLORS.future : CSS_COLORS.past;
  const pad = 6 * s;
  roundRect(g, pad, pad, W - pad * 2, H - pad * 2, future ? 26 * s : 6 * s);
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, future ? 'rgba(14,52,72,0.92)' : 'rgba(16,22,34,0.94)');
  bg.addColorStop(1, CSS_COLORS.panel);
  g.fillStyle = bg;
  g.fill();
  if (future) {
    g.strokeStyle = accent;
    g.globalAlpha = 0.75;
    g.lineWidth = 3 * s;
    g.stroke();
    g.globalAlpha = 1;
  } else {
    // filet doré en haut, comme une plaque éclairée par un projecteur
    const line = g.createLinearGradient(pad, 0, W - pad, 0);
    line.addColorStop(0, 'rgba(232,201,130,0)');
    line.addColorStop(0.5, accent);
    line.addColorStop(1, 'rgba(232,201,130,0)');
    g.fillStyle = line;
    g.fillRect(pad + 20 * s, pad, W - pad * 2 - 40 * s, 3 * s);
  }
  return accent;
}

function toSprite(c, width) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false }));
  sprite.scale.set(width, width / 2, 1);
  return sprite;
}

export function makeLabel(item, width = 2.8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const accent = drawPanel(g, 512, 256, item.future);

  g.textAlign = 'center';
  // Nature de l'œuvre, en toutes lettres (la couleur n'est jamais seule)
  g.fillStyle = CSS_COLORS.gray;
  g.font = `500 17px ${FONTS.mono}`;
  g.fillText(item.future ? '✧ SOUVENIR DU FUTUR' : '◆ ÉVÉNEMENT RÉEL', 256, 44);
  g.fillStyle = accent;
  g.font = `italic 400 76px ${FONTS.display}`;
  g.fillText(String(item.year), 256, 116);
  g.fillStyle = CSS_COLORS.text;
  g.font = `600 30px ${FONTS.ui}`;
  wrap(g, item.title, 450, 3).forEach((l, i) => g.fillText(l, 256, 164 + i * 36));

  return toSprite(c, width);
}

// Grand panneau : un titre + un texte sur plusieurs lignes (ex. question 2046 au fond de la salle)
export function makePanel(heading, body, { future = true, width = 7 } = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d');
  const accent = drawPanel(g, 1024, 512, future, 2);

  g.textAlign = 'center';
  g.fillStyle = accent;
  g.font = `italic 400 128px ${FONTS.display}`;
  g.fillText(heading, 512, 170);
  g.fillStyle = CSS_COLORS.text;
  g.font = `500 46px ${FONTS.ui}`;
  wrap(g, body, 880, 4).forEach((l, i) => g.fillText(l, 512, 262 + i * 60));

  return toSprite(c, width);
}
