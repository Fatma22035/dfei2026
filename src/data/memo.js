// ============================================================
//  LES RÉPLIQUES DE MÉMO, le robot venu de 2046
//  Il commente notre époque comme si c'était de l'histoire ancienne.
//  Une réplique par œuvre (clé = titre exact dans items.js).
//  Ajoutez / modifiez librement : c'est ici que se joue l'humour !
// ============================================================

// Répliques "de chapitre" qui s'affichent à une année précise
export const CHAPTERS = [
  { year: 2006, text: "Salut ! Moi c'est Mémo, je viens de 2046. Bienvenue en 2006 : regarde ce ciel gris… Fais défiler pour avancer dans le temps ⬇" },
  { year: 2025.3, text: "Attention… on approche de 2026, ton présent. Au-delà, ce sont MES souvenirs. Ils sont fragiles !" },
  { year: 2026.6, text: "Bienvenue dans le futur. Chaque invention ici répond à un problème de ton époque. Rien n'est magique : il a fallu la construire." },
  { year: 2045.9, text: "Nous voilà en 2046, chez moi ! Ce futur n'est qu'un souvenir… à toi de le rendre réel." },
];

export const MEMO_LINES = {
  // --- Technologie & IA ---
  'Le stockage dans le cloud': "Avant, vos photos vivaient sur des clés USB qu'on perdait dans les poches de jean. Tragique.",
  'Le smartphone tactile': "Un rectangle magique qu'il fallait recharger CHAQUE soir. Vous étiez vraiment courageux.",
  'La traduction neuronale': "Avant ça, les traducteurs automatiques inventaient des phrases très… créatives. Ça s'améliore enfin !",
  "L'IA générative grand public": "Les humains découvrent qu'on peut parler à une machine… et qu'elle répond ! Mes ancêtres robots sont fiers.",
  'Internet pour tous': "En 2046, aucun village n'est hors ligne. Mais il a d'abord fallu combler la fracture numérique.",
  "L'IA de confiance": "Les fausses vidéos ? Fini. Chaque image dit si elle est vraie. Même mes selfies !",

  // --- Médecine & Santé ---
  'CRISPR-Cas9': "Des ciseaux pour couper l'ADN. Mes ingénieurs disent que c'est la meilleure paire de ciseaux de l'histoire.",
  'Les vaccins à ARN messager': "Un vaccin créé en moins d'un an. Quand il le faut, les humains savent aller très vite.",
  'Première thérapie CRISPR approuvée': "Pour la première fois, on soigne une maladie en réparant un gène. La drépanocytose recule enfin.",
  'Le diagnostic pour tous': "Chez moi, un petit capteur suffit pour savoir si on est malade, même au fond du désert.",
  'Les organes imprimés en 3D': "Une imprimante… qui imprime des organes. Et toi, en 2026, tu imprimais encore des papiers ?",

  // --- Espace & Découvertes ---
  'La fusée qui revient': "Avant, on jetait la fusée après UN seul voyage. Imagine jeter ta voiture après chaque trajet !",
  'Les ondes gravitationnelles': "Einstein l'avait prédit il y a 100 ans. Les humains ont mis un siècle à lui donner raison.",
  "L'ombre d'un trou noir": "La photo la plus floue et la plus célèbre de l'histoire. Mais quelle photo !",
  'Un astéroïde dévié': "Les humains ont foncé exprès dans un astéroïde. Pour s'entraîner à sauver la planète. Respect.",
  'Le grand nettoyage orbital': "Vous aviez laissé des milliers de déchets autour de la Terre… On a dû faire le ménage 😅",
  'La première base sur la Lune': "Mes cousins robots travaillent là-haut. Ils disent que la vue sur la Terre est incroyable.",

  // --- Environnement & Énergie ---
  "L'Accord de Paris": "Presque tous les pays d'accord sur la même chose ! C'était assez rare pour finir au musée.",
  'La bactérie mangeuse de plastique': "Une bactérie qui mange du plastique. La nature avait trouvé une idée avant nous.",
  'Orca capte le CO₂ dans l’air': "Un aspirateur géant… pour le CO₂. Le ménage de la planète a commencé en Islande.",
  'Une étape pour la fusion nucléaire': "Pendant un instant, les humains ont allumé une minuscule étoile dans un laboratoire.",
  "La couche d'ozone guérit": "La preuve que quand tout le monde coopère, la planète guérit. Garde bien ce souvenir !",
  'Les villes-forêts': "Regarde les toits ! En 2046, les villes respirent. Fini les étés étouffants.",
  'Le désert qui fleurit': "Le Sahel reverdit grâce au soleil et à l'eau de mer. Ma salle préférée du musée 🌱",

  // --- Transport & Mobilité ---
  'Le taxi dans la poche': "Avant, il fallait lever la main dans la rue pour trouver un taxi ?! 😂",
  'Les drones qui sauvent des vies': "Des drones qui livrent du sang aux hôpitaux. Les premiers super-héros volants.",
  'Le taxi sans conducteur': "Une voiture sans personne au volant. Tes grands-parents ont dû avoir une belle frayeur.",
  'La route sans accident': "En 2046, les voitures se parlent entre elles. Elles sont plus polies que les conducteurs de 2026.",
  'La navette des villages': "Plus aucun village isolé : une navette électrique passe, même au milieu des dunes.",

  // --- Agriculture, Eau & Alimentation ---
  'Le premier steak cultivé': "Un steak sans vache ! Il a coûté environ 250 000 €. Le burger le plus cher du monde.",
  'La viande cultivée en vente': "Singapour ose en premier : de la viande cultivée dans les assiettes.",
  'Les fermes verticales du désert': "Des légumes qui poussent dans des tours, en plein désert, avec presque pas d'eau.",
  'Zéro gaspillage': "À ton époque, environ un tiers de la nourriture était perdue ou jetée. Chez moi, chaque surplus trouve une assiette.",

  // --- Éducation, Travail & Vie quotidienne ---
  "L'année des MOOC": "Des cours d'université gratuits, depuis son canapé. En pyjama. La révolution !",
  "L'école et le bureau à la maison": "Toute la planète en visio… « Tu m'entends ? Tu es en muet ! » Le grand classique de 2020.",
  'Le traducteur universel': "En 2046, je parle hassaniya, français, wolof et chinois. Enfin… mon oreillette parle pour moi.",
  "L'école sans frontières": "Chaque enfant a un professeur, même au fond du désert. C'est ma réussite préférée.",

  // --- Humanité & Société ---
  'Les droits des personnes handicapées': "Le voyage commence par un combat pour la dignité. Tout le monde doit pouvoir entrer dans ce musée.",
  "L'argent par SMS": "Envoyer de l'argent par SMS, sans banque ! Le Kenya avait une longueur d'avance.",
  'Malala, Nobel de la paix': "À 17 ans, elle reçoit le prix Nobel de la paix pour défendre l'école des filles.",
  'Les Objectifs de développement durable': "17 objectifs pour toute la planète. Une liste de choses à faire… très, très longue.",
  "L'Afrique libérée de la polio sauvage": "Grâce à des milliers de vaccinateurs, la polio sauvage a disparu d'Afrique. Des héros discrets.",
  'Les vaccins contre le paludisme': "Un vaccin contre le paludisme pour les enfants. Une victoire immense pour l'Afrique.",
  'Les services publics dans la poche': "Plus de files d'attente : tes papiers se font depuis ton téléphone, dans ta langue.",
  "La fin de l'extrême pauvreté": "Le souvenir le plus fragile du musée. Il n'existera que si vous le construisez.",
};
