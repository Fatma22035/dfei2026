// Réglages généraux de la galerie et du style 3D (palette alignée sur l'écran d'accueil)
export const COLORS = {
  bg: 0x061224,       // nuit bleutée : la brume se fond dans le bleu, pas dans le noir
  past: 0xe8c982,      // or champagne : passé réel
  future: 0x42d9e8,    // cyan électrique : souvenirs du futur
  wall: 0x0b1626,
  floorPast: 0x0d0a07, // teinte du sol miroir côté passé
  floorFuture: 0x040a16,
};

// Couleurs des étiquettes 3D (texte légèrement adouci pour ne pas "baver" avec le bloom)
export const CSS_COLORS = { past: '#e8c982', future: '#42d9e8', panel: 'rgba(4,11,22,0.9)', text: '#eef3f8', gray: '#a9b7c7' };

// Polices des étiquettes 3D (les mêmes que l'interface, chargées avant de dessiner)
export const FONTS = {
  display: '"Instrument Serif", Georgia, serif',
  ui: '"Geist Variable", system-ui, sans-serif',
  mono: '"Geist Mono Variable", ui-monospace, monospace',
};

// Qualité graphique : allégée automatiquement sur téléphone/tablette
const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 800;
export const QUALITY = {
  bloom: true,                 // halo lumineux autour des néons
  reflections: !isMobile,      // sol miroir (coûteux)
  reflectionScale: 0.5,        // résolution du reflet (0.5 = moitié de l'écran)
  pixelRatio: isMobile ? 1.5 : 2,
};

export const GALLERY = {
  spacing: 7,        // distance entre deux œuvres
  startZ: -4,        // position de la première œuvre
  halfWidth: 8,      // demi-largeur de la galerie
  entranceZ: 8,      // position de l'entrée
};

export const PLAYER = {
  height: 1.7,
  moveSpeed: 5,
  turnSpeed: 2,
  interactDistance: 6.5,  // distance pour pouvoir "voir" une œuvre avec E
};

export const MEMORY = {
  start: 87,          // mémoire au départ (%)
  lossPerTick: 1,     // % perdu à chaque tick
  tickMs: 3000,
  restoreGain: 13,    // % gagné en restaurant une salle
};
