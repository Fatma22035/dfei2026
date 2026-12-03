// Réglages généraux de la galerie et du style 3D (palette alignée sur l'écran d'accueil)
export const COLORS = {
  bg: 0x03060f,
  past: 0xf5ca78,      // or : passé réel
  future: 0x69f2ed,    // cyan : souvenirs du futur
  wall: 0x0e1a33,
  floorPast: 0x120e08, // teinte du sol miroir côté passé
  floorFuture: 0x050b18,
};

// Couleurs des étiquettes 3D (texte légèrement adouci pour ne pas "baver" avec le bloom)
export const CSS_COLORS = { past: '#f5ca78', future: '#69f2ed', panel: 'rgba(5,12,26,0.92)', text: '#dfe9f2' };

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
