# MUSEUM 2046 — The Last Memory

Projet de l'équipe pour le **défi principal de la Nuit de l'Info 2026** (20ᵉ édition).
Sujet officiel : après avoir tapé n'importe quoi dans le prompt d'une IA obscure, on a été projeté en 2046 ;
revenu en 2026, nos souvenirs s'effacent. Mission : un musée des réussites de l'Humanité de 2006 à 2046,
**ouvert à toutes et tous**, qui donne envie de construire ce futur. Le musée doit rester le cœur du projet.

Le brief créatif complet de l'équipe est dans `brief.md` (à lire avant toute nouvelle salle ou mini-jeu).

## Règles absolues

- Le livrable est une **application web en ligne** à la fin de la nuit, **sous licence libre** (MIT, voir `LICENSE`).
- **Ressources libres de droit uniquement** (CC0, MIT, OFL…). Pas de GSAP (licence non libre). Pas d'image externe chargée par URL : tout doit être local, en SVG, CSS, Canvas ou dans `public/`.
- **Langue** : tout le texte visible est en **français** (accents corrects). Le code et les commentaires aussi.
- **Accessibilité obligatoire** : navigation au clavier, focus visible, `aria-label` sur les boutons-icônes, contraste suffisant, respect de `prefers-reduced-motion`, information jamais transmise par la couleur seule. Chaque contenu doit aussi exister dans la **version texte** (`src/ui/textmode.js`).
- **Faits réels vérifiés** pour 2006-2026 ; tout ce qui est après 2026 est **clairement marqué comme imaginaire** (`future: true`).
- **Aucun bouton qui ne fait rien**, aucune erreur dans la console.
- Préférer une expérience **complète et stable** à beaucoup de choses inachevées : terminer et tester une salle avant de passer à la suivante.

## Lancer et vérifier

```bash
npm install      # une fois
npm run dev      # http://localhost:5173
npm run build    # À LANCER APRÈS CHAQUE MODIFICATION : doit réussir sans erreur
```

Déploiement : GitHub Pages via `.github/workflows/deploy.yml` (push sur `main`).

## Architecture (Vite + JavaScript, pas de framework)

```
index.html                 structure de tous les écrans
src/main.js                point d'entrée : relie les écrans entre eux
src/config.js              couleurs 3D, qualité graphique, mémoire, vitesses
src/data/items.js          ⭐ contenu : 8 salles (ROOMS) + 45 œuvres (ITEMS) issues de la recherche de l'équipe
src/data/memo.js           répliques humoristiques de Mémo (une par œuvre + chapitres)
src/ui/intro.js            terminal Obscur-IA, transition, carte des salles (Memory Core)
src/ui/memory.js           jauge de mémoire partagée (0-100 %)
src/ui/dialog.js           fenêtre de détail d'une œuvre
src/ui/textmode.js         version texte accessible de tout le musée
src/voyage/voyage.js       « L'ascenseur du temps » : le défilement pilote l'année 2006 → 2046
src/voyage/city.js         ville SVG qui évolue avec l'année (smooth(a, b, année))
src/scene/*.js             galerie 3D néon (Three.js) : world, exhibits, controls, labels, postfx
src/styles/tokens.css      ⭐ système de design : couleurs, polices, boutons, focus, mouvement réduit
src/styles/intro.css       accueil (terminal) et transition « bandes cinéma »
src/styles/rooms.css       Memory Core (salles en orbite) et fiche de salle
src/styles/voyage.css      ascenseur du temps
src/styles/gallery.css     galerie 3D, version texte, fenêtre de détail
```

Ajouter du contenu = modifier `src/data/*.js`, jamais le coder en dur dans l'interface.

## Parcours actuel du visiteur

1. Terminal **Obscur-IA** : le visiteur tape un mot (conservé et réutilisé).
2. Transition « Anomalie temporelle ».
3. **Ascenseur du temps** : on fait défiler, la ville évolue, les souvenirs apparaissent, Mémo commente,
   glitch au portail 2026, arrivée en 2046 + carte postale téléchargeable. Bouton « Voyage automatique ».
4. **Memory Core** : carte des 8 salles (fiche avec frise, comparatif 2006/2026, défis, œuvres).
5. **Galerie 3D néon** par salle (bonus).

## Direction artistique

- **« Galerie nocturne → Hologramme »** : le style raconte l'histoire.
  - Passé réel (2006 → 2026) : musée la nuit, projecteurs dorés, titres en sérif italique, plaques sans bordure.
  - Futur imaginaire (2026 → 2046) : verre dépoli, lumière cyan, hologrammes, glitch seulement au portail 2026.
- **Pas de pixel-art**, pas de grille de cartes, pas de bordures partout : la profondeur vient de la lumière et du flou.
- Palette (brief, PART 8) : navy `#071426` · cyan `#42D9E8` (futur, interactif) · teal `#55BFAF` · or champagne `#E8C982` (passé réel) · blanc `#F4F7FA` · gris `#A9B7C7`. Pas de violet ni de rose.
- Polices (OFL, servies localement via `@fontsource`, aucun appel externe) : **Instrument Serif** (titres, années, en italique), **Geist** (texte et interface), **Geist Mono** (étiquettes courtes en majuscules, jamais pour des phrases).
- Tout passe par les variables de `src/styles/tokens.css` ; les étiquettes 3D utilisent `FONTS` et `CSS_COLORS` de `src/config.js`.
- Passé / futur n'est jamais indiqué par la couleur seule : toujours aussi ◆ « Événement réel » / ✧ « Souvenir du futur ».
- Personnage principal : **Mémo**, petit robot guide, drôle, gentil, un peu oublieux. Il parle de 2026 comme d'une époque ancienne.

## Plan de fusion avec le brief (à suivre dans l'ordre)

Les salles du brief sont fusionnées avec les 8 domaines de la recherche (`items.js`) :
Life & Humanity = `sante` · Earth & Ecology = `planete` + `agri` · Knowledge = `apprendre` + `tech` ·
Mobility = `transport` · Human Solidarity = `societe` · Crazy Inventors, Archive of Mistakes, The Future Is Yours = nouvelles salles.
L'Espace (`espace`) reste présent dans l'ascenseur du temps et la galerie 3D.

1. Prologue : le terminal réagit au mot tapé avec humour, puis glitch + particules.
2. Mini-jeu **Restaurer la planète** (ville du désert : eau, énergie, agriculture ; le décor s'améliore ou se dégrade).
3. Mini-jeu **Invente quelque chose !** avec le **Professeur Z** (3 composants → invention drôle + usage réel).
4. Mini-jeu **Mission Humanité** (répartir secours, eau, nourriture ; salle émotionnelle et respectueuse).
5. **Le futur est à toi** : mur des inventions (sauvegarde `localStorage`) + carte du futur personnalisée.
6. Interactions plus simples pour les autres salles, chacune différente.
7. Le **chat 404** (apparaît dans plusieurs salles, débloque une salle secrète), sauvegarde de la progression, message final.
8. Finitions : son (Howler.js, sons CC0 de Freesound) avec bouton couper/activer, mode contraste élevé.

Chaque mini-jeu doit avoir : des consignes, un objectif clair, des commandes au clavier ET à la souris/tactile,
une condition de réussite, une possibilité de recommencer, et une récompense (+ mémoire, fragment, tampon).