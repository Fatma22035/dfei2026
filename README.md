# 🏛️ Musée 2046 : les Réussites de l'Humanité

Projet réalisé pendant la **Nuit de l'Info 2026** (20ᵉ édition), défi principal.

On a voyagé jusqu'en 2046, on a vu les inventions du futur… et nos souvenirs s'effacent.
Ce musée virtuel en 3D présente les réussites de l'Humanité de **2006 à 2046** : le passé réel (en or)
puis les souvenirs du futur (en bleu néon), séparés par le portail 2026.

## Lancer le projet

```bash
npm install      # une seule fois
npm run dev      # ouvre http://localhost:5173
```

Construire la version finale (dossier `dist/`) :

```bash
npm run build
```

## Organisation des fichiers

```
musee-2046/
├── index.html              ← structure de la page (HUD, intro, fenêtres)
├── public/                 ← images, sons, modèles 3D (.glb), favicon
├── src/
│   ├── main.js             ← point d'entrée : assemble tout
│   ├── config.js           ← couleurs 3D, vitesse, taille de la galerie
│   ├── style.css           ← style de l'interface
│   ├── data/
│   │   └── items.js        ← ⭐ LE CONTENU DU MUSÉE (ajoutez les œuvres ici)
│   ├── scene/
│   │   ├── world.js        ← sols, murs, portail 2026, étoiles
│   │   ├── exhibits.js     ← socles et objets 3D des œuvres
│   │   ├── labels.js       ← étiquettes 3D (année + titre)
│   │   └── controls.js     ← déplacements clavier / souris / tactile
│   └── ui/
│       ├── dialog.js       ← fenêtre de détail d'une œuvre
│       ├── textmode.js     ← version texte accessible
│       ├── memory.js       ← barre de mémoire qui baisse
│       └── hud.js          ← année courante + indice « Appuyez sur E »
└── .github/workflows/deploy.yml  ← mise en ligne automatique (GitHub Pages)
```

## Qui touche à quoi (pour éviter les conflits Git)

| Rôle | Fichiers |
|---|---|
| Contenu | `src/data/items.js` |
| Style | `src/style.css`, `src/config.js` |
| 3D | `src/scene/*` |
| Interface / accessibilité | `index.html`, `src/ui/*` |

## Mise en ligne

1. Pousser le projet sur GitHub (branche `main`).
2. Dans le dépôt : **Settings → Pages → Source : GitHub Actions**.
3. Chaque `git push` met le site à jour automatiquement.

Alternative : `npm run build`, puis glisser le dossier `dist/` sur https://app.netlify.com/drop

## Accessibilité

- Navigation complète au clavier (AZERTY et QWERTY), boutons tactiles sur mobile
- Version texte de tout le musée (bouton « Version texte »)
- Animations réduites si l'utilisateur l'a demandé dans son système
- Contrastes élevés, focus visible

## Licence

Code sous licence **MIT** (voir `LICENSE`). Ressources utilisées : libres de droit.
Bibliothèque 3D : [Three.js](https://threejs.org) (MIT).
