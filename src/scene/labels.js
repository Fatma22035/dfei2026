// Étiquettes 3D : le texte est dessiné sur un canvas puis affiché comme sprite
import * as THREE from 'three';
import { CSS_COLORS } from '../config.js';

function wrap(ctx, text, maxW) {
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
  return lines.slice(0, 3);
}

export function makeLabel(item, width = 2.8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const accent = item.future ? CSS_COLORS.future : CSS_COLORS.past;

  g.fillStyle = CSS_COLORS.panel;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = accent;
  g.lineWidth = 8;
  g.strokeRect(4, 4, 504, 248);
  g.textAlign = 'center';
  g.fillStyle = accent;
  g.font = 'bold 72px Georgia, serif';
  g.fillText(String(item.year), 256, 90);
  g.fillStyle = CSS_COLORS.text;
  g.font = '600 34px system-ui, sans-serif';
  wrap(g, item.title, 460).forEach((l, i) => g.fillText(l, 256, 145 + i * 40));

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false }));
  sprite.scale.set(width, width / 2, 1);
  return sprite;
}

// Grand panneau : un titre + un texte sur plusieurs lignes (ex. question 2046 au fond de la salle)
export function makePanel(heading, body, { future = true, width = 7 } = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d');
  const accent = future ? CSS_COLORS.future : CSS_COLORS.past;

  g.fillStyle = CSS_COLORS.panel;
  g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = accent;
  g.lineWidth = 10;
  g.strokeRect(5, 5, 1014, 502);
  g.textAlign = 'center';
  g.fillStyle = accent;
  g.font = 'bold 110px Georgia, serif';
  g.fillText(heading, 512, 150);
  g.fillStyle = CSS_COLORS.text;
  g.font = 'italic 50px system-ui, sans-serif';
  wrap(g, body, 900).forEach((l, i) => g.fillText(l, 512, 250 + i * 64));

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false }));
  sprite.scale.set(width, width / 2, 1);
  return sprite;
}
