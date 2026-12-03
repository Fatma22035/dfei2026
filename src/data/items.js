// ============================================================
//  CONTENU DU MUSÉE — basé sur la recherche de l'équipe (8 domaines)
//  ROOMS : les salles (comparatif 2006/2026, défis, question 2046)
//  ITEMS : les œuvres. Une ligne = une œuvre, visible dans la 3D et la version texte.
//  future: true  →  souvenir du futur (imaginaire)
//  solves        →  le défi actuel que cette invention du futur résout
// ============================================================

export const ROOMS = {
  tech: {
    num: '01 / TECH', symbol: '◈', name: 'Technologie & IA',
    short: "De l'outil qu'on utilise à l'intelligence avec qui on dialogue.",
    text: "En vingt ans, nous sommes passés de la recherche d'informations sur des sites à la conversation avec des intelligences artificielles. Mais ces progrès n'ont pas atteint toute la population mondiale de la même façon.",
    compare: [
      ['Communication', 'Appels et SMS', 'Vidéo instantanée'],
      ['Information', 'Recherche sur des sites', "Recherche assistée par l'IA"],
      ['Traduction', 'Dictionnaires et traducteurs', 'Traduction automatique instantanée'],
      ['Photo', 'Appareils photo séparés', "Smartphones et images générées par IA"],
      ['Stockage', 'Disques et clés USB', 'Stockage dans le cloud'],
      ['Maison', 'Appareils classiques', 'Objets connectés'],
    ],
    challenges: ['Fracture numérique', 'Vol de données et vie privée', 'Fausses informations et deepfakes', "Erreurs de l'IA", 'Déchets électroniques', 'Dépendance à la technologie'],
    arc: {
      2006: "L'humain cherche l'information en utilisant la machine.",
      2026: "L'humain dialogue avec la machine et crée avec elle.",
      2046: "Quelle forme prendra la relation entre l'humain et la technologie ?",
    },
  },
  sante: {
    num: '02 / LIFE', symbol: '✚', name: 'Médecine & Santé',
    short: 'Soigner plus tôt, plus précisément, pour plus de monde.',
    text: "De l'édition des gènes aux vaccins à ARN messager, la médecine apprend à agir sur les causes des maladies, et plus seulement sur leurs symptômes.",
    compare: [
      ['Maladies génétiques', 'Options de traitement limitées', 'Modification de gènes pour certaines maladies'],
      ['Diagnostic', 'Examens classiques', "Aide de l'intelligence artificielle"],
      ['Suivi de santé', 'Contrôles périodiques', 'Objets connectés pour un suivi continu'],
      ['Médicaments', 'Traitements identiques pour tous', 'Traitements plus personnalisés'],
      ['Paralysie', 'Aides classiques', 'Interfaces cerveau-ordinateur expérimentales'],
      ['Consultation', "Visite à l'hôpital", 'Téléconsultation possible'],
    ],
    challenges: ['Pas de remède pour tous les cancers', "Manque d'organes à greffer", 'Résistance aux antibiotiques', 'Coût des traitements avancés', 'Accès aux soins dans les régions pauvres', 'Protection des données médicales'],
    arc: {
      2006: 'On soigne la maladie après l’avoir découverte.',
      2026: 'On la détecte tôt et on traite certaines causes génétiques.',
      2046: 'Pourra-t-on prévenir beaucoup de maladies avant qu’elles n’apparaissent ?',
    },
  },
  espace: {
    num: '03 / SPACE', symbol: '✦', name: 'Espace & Découvertes',
    short: "De l'observation de l'univers à l'action dans l'espace.",
    text: "Fusées réutilisables, ombre d'un trou noir, ondes gravitationnelles, astéroïde dévié : en vingt ans, l'humanité est passée de spectatrice à actrice dans l'espace.",
    compare: [
      ['Fusées', 'Souvent perdues après le lancement', 'Certains étages réutilisés'],
      ['Trous noirs', 'Étudiés indirectement', 'Leur ombre est photographiée'],
      ['Ondes gravitationnelles', 'Une prédiction scientifique', 'Détectées et étudiées'],
      ['Mars', 'Explorée par des rovers', 'Rovers et hélicoptère expérimental'],
      ['Exoplanètes', 'Quelques centaines connues', 'Plus de 6 000 confirmées'],
      ['Astéroïdes', 'Défense : une idée à l’étude', 'Déviation testée avec succès'],
    ],
    challenges: ['Coût très élevé des missions', 'Débris spatiaux autour de la Terre', 'Aucune trace de vie ailleurs', 'Voyages humains lointains encore impossibles'],
    arc: {
      2006: "On observe l'univers de loin.",
      2026: "On explore, on photographie et on commence à agir dans l'espace.",
      2046: 'Vivrons-nous durablement hors de la Terre ?',
    },
  },
  planete: {
    num: '04 / EARTH', symbol: '◉', name: 'Environnement & Énergie',
    short: 'Produire de l’énergie sans épuiser la planète.',
    text: "Solaire, éolien, batteries, captage du carbone… Les solutions progressent. Mais 2046 ne peut pas être un monde idéal sans expliquer comment on a surmonté les problèmes d'aujourd'hui.",
    compare: [
      ['Électricité', 'Surtout fossile', 'Solaire et éolien en plein essor'],
      ['Stockage', 'Très limité', 'Batteries de grande capacité'],
      ['CO₂', 'Seulement émis', "Premières usines qui le captent dans l'air"],
      ['Plastique', 'Déchet qui dure des siècles', 'Des bactéries capables d’en dégrader'],
      ['Réseaux électriques', 'Classiques', 'Réseaux intelligents'],
      ['Couche d’ozone', 'Abîmée', 'Signes de guérison'],
    ],
    challenges: ['Réchauffement climatique', 'Désertification', "Manque d'eau", 'Pollution des océans', 'Perte de biodiversité', 'Dépendance aux énergies fossiles'],
    arc: {
      2006: "On produit l'énergie en épuisant les ressources naturelles.",
      2026: 'On développe des alternatives plus propres.',
      2046: "Pourra-t-on se développer tout en réparant l'environnement ?",
    },
  },
  transport: {
    num: '05 / MOVE', symbol: '➤', name: 'Transport & Mobilité',
    short: 'Se déplacer plus sûr, plus propre, pour tout le monde.',
    text: "Applications de VTC, navigation en temps réel, voitures électriques, drones de livraison : la technologie aide désormais l'humain à conduire et à se déplacer.",
    compare: [
      ['Conduite', "L'humain conduit", 'Certaines voitures roulent seules'],
      ['Énergie', 'Essence et diesel', 'Véhicules électriques en expansion'],
      ['Taxi', 'On le cherche dans la rue', 'On le commande avec son téléphone'],
      ['Orientation', 'Cartes papier et GPS séparés', 'Navigation en temps réel'],
      ['Livraison', 'Moyens classiques', 'Certains colis livrés par drone'],
      ['Trafic', 'Embouteillages imprévisibles', 'Analyse intelligente du trafic'],
    ],
    challenges: ['Accidents de la route', 'Embouteillages en ville', 'Pollution des transports', 'Coût des nouvelles technologies', 'Isolement des zones rurales', 'Sécurité des véhicules connectés'],
    arc: {
      2006: "L'humain conduit et gère seul son trajet.",
      2026: 'La technologie aide à conduire et à se déplacer.',
      2046: 'Les transports comprendront-ils nos besoins et se coordonneront-ils seuls ?',
    },
  },
  agri: {
    num: '06 / FOOD', symbol: '❋', name: 'Agriculture, Eau & Alimentation',
    short: 'Nourrir tout le monde, même dans les milieux les plus durs.',
    text: "Capteurs, drones, irrigation goutte à goutte, viande cultivée… On sait mieux produire. Mais le vrai défi n'est pas seulement de produire plus : c'est que la nourriture et l'eau arrivent à ceux qui en ont besoin.",
    compare: [
      ['Lieu de culture', 'Surtout en plein champ', 'Aussi en fermes verticales'],
      ['Surveillance', 'À l’œil nu', 'Capteurs et drones'],
      ['Irrigation', 'Traditionnelle', 'Automatique et précise'],
      ['Viande', "Uniquement par l'élevage", 'Premières viandes cultivées en laboratoire'],
      ['Climat', 'On subit la météo', 'Serres à environnement contrôlé'],
      ['Maladies des plantes', 'Repérées à l’observation', "Détectées avec l'aide de l'IA"],
    ],
    challenges: ['La faim dans le monde', "Manque d'eau", 'Désertification', 'Gaspillage alimentaire', 'Dégradation des sols', 'Répartition injuste de la nourriture'],
    arc: {
      2006: "L'humain dépend fortement de la nature pour se nourrir.",
      2026: 'La technologie aide à mieux contrôler la production.',
      2046: 'Produira-t-on eau et nourriture même dans les milieux les plus hostiles ?',
    },
  },
  apprendre: {
    num: '07 / LEARN', symbol: '✎', name: 'Éducation, Travail & Vie quotidienne',
    short: 'Apprendre et travailler partout, à son rythme.',
    text: "Cours en ligne, réunions virtuelles, paiement par téléphone, assistants intelligents… Mais avoir accès à l'information ne veut pas dire savoir réfléchir : l'esprit critique reste essentiel.",
    compare: [
      ['Apprendre', 'Livres et professeur', 'Plateformes en ligne et assistants'],
      ['Réunions', 'En présentiel', 'Aussi en visioconférence'],
      ['Travail', 'Au bureau', 'Télétravail possible'],
      ['Recherche', 'Bibliothèques et moteurs de recherche', "Dialogue avec l'IA"],
      ['Paiement', 'Espèces et cartes', 'Téléphone et portefeuilles numériques'],
      ['Formation', 'Sur le terrain', 'Simulation et réalité virtuelle'],
    ],
    challenges: ["Inégalités d'accès à Internet et à l'école", 'Désinformation', 'Perte de certaines compétences', 'Dépendance aux outils', 'Vie privée'],
    arc: {
      2006: "L'humain cherche le savoir et utilise des outils pour travailler.",
      2026: 'Des outils intelligents l’aident à apprendre et à travailler.',
      2046: 'Le savoir deviendra-t-il une partie naturelle de notre environnement ?',
    },
  },
  societe: {
    num: '08 / HUMAN', symbol: '❤', name: 'Humanité & Société',
    short: 'Les victoires collectives qui rendent le monde plus juste.',
    text: "Droits des personnes handicapées, argent mobile, éducation des filles, vaccins : les plus grandes réussites ne sont pas toujours technologiques. Ce sont aussi des combats humains.",
    compare: [
      ['Services financiers', 'Réservés aux comptes bancaires', "Accessibles par simple téléphone"],
      ['Éducation', 'Dépend du lieu de vie', 'Cours gratuits en ligne'],
      ['Santé publique', 'Polio présente en Afrique', 'Afrique libérée du poliovirus sauvage'],
      ['Paludisme', 'Pas de vaccin', 'Vaccins dans la vaccination de routine'],
      ['Objectifs mondiaux', 'Pas de feuille de route commune', '17 Objectifs de développement durable'],
    ],
    challenges: ['Pauvreté', 'Inégalités entre pays', 'Accès aux services de base encore incomplet', 'Conflits et déplacements de populations'],
    arc: {
      2006: "L'accès aux services essentiels est très limité pour beaucoup.",
      2026: 'Cet accès s’élargit, grâce au téléphone et à la coopération.',
      2046: 'Personne ne sera-t-il laissé de côté ?',
    },
  },
};

export const ITEMS = [
  // --- 01 Technologie & IA ---
  { year: 2006, room: 'tech', title: 'Le stockage dans le cloud', text: 'Amazon lance S3 : les fichiers commencent à vivre en ligne plutôt que sur des disques.' },
  { year: 2007, room: 'tech', title: 'Le smartphone tactile', text: 'Les téléphones à écran tactile mettent Internet dans toutes les poches.' },
  { year: 2016, room: 'tech', title: 'La traduction neuronale', text: 'La traduction automatique passe aux réseaux de neurones et devient beaucoup plus naturelle.' },
  { year: 2022, room: 'tech', title: "L'IA générative grand public", text: 'Des assistants conversationnels deviennent accessibles à tout le monde.' },
  { year: 2033, room: 'tech', title: 'Internet pour tous', text: 'Des satellites et des relais solaires à bas coût connectent les derniers villages du monde.', future: true, solves: 'Fracture numérique' },
  { year: 2040, room: 'tech', title: "L'IA de confiance", text: 'Chaque réponse d’IA cite ses sources, et chaque image indique si elle est réelle ou générée.', future: true, solves: 'Fausses informations et deepfakes' },

  // --- 02 Médecine & Santé ---
  { year: 2012, room: 'sante', title: 'CRISPR-Cas9', text: "Un outil qui modifie l'ADN avec précision, comme des « ciseaux génétiques »." },
  { year: 2020, room: 'sante', title: 'Les vaccins à ARN messager', text: 'Une nouvelle technologie de vaccin développée en un temps record.' },
  { year: 2023, room: 'sante', title: 'Première thérapie CRISPR approuvée', text: 'Un traitement par édition génétique est autorisé contre la drépanocytose.' },
  { year: 2038, room: 'sante', title: 'Le diagnostic pour tous', text: 'Un petit capteur à bas coût détecte les maladies courantes, même loin des hôpitaux.', future: true, solves: 'Accès aux soins dans les régions pauvres' },
  { year: 2043, room: 'sante', title: 'Les organes imprimés en 3D', text: "Des bio-imprimantes fabriquent des organes sur mesure : plus personne n'attend une greffe.", future: true, solves: "Manque d'organes à greffer" },

  // --- 03 Espace & Découvertes ---
  { year: 2015, room: 'espace', title: 'La fusée qui revient', text: "Pour la première fois, l'étage d'une fusée orbitale se repose verticalement après son lancement." },
  { year: 2015, room: 'espace', title: 'Les ondes gravitationnelles', text: "Des vibrations de l'espace-temps, prédites par Einstein, sont détectées pour la première fois." },
  { year: 2019, room: 'espace', title: "L'ombre d'un trou noir", text: 'Un réseau de télescopes répartis sur la Terre photographie un trou noir.' },
  { year: 2022, room: 'espace', title: 'Un astéroïde dévié', text: "La mission DART percute un astéroïde et modifie sa trajectoire : la défense planétaire devient possible." },
  { year: 2039, room: 'espace', title: 'Le grand nettoyage orbital', text: "Des satellites-éboueurs récupèrent les débris qui menaçaient l'orbite terrestre.", future: true, solves: 'Débris spatiaux autour de la Terre' },
  { year: 2046, room: 'espace', title: 'La première base sur la Lune', text: 'Une équipe internationale y vit et y travaille en permanence.', future: true, solves: 'Voyages humains lointains encore impossibles' },

  // --- 04 Environnement & Énergie ---
  { year: 2015, room: 'planete', title: "L'Accord de Paris", text: "Presque tous les pays s'engagent à limiter le réchauffement climatique." },
  { year: 2016, room: 'planete', title: 'La bactérie mangeuse de plastique', text: 'Des chercheurs découvrent une bactérie capable de dégrader un type de plastique.' },
  { year: 2021, room: 'planete', title: 'Orca capte le CO₂ dans l’air', text: "En Islande, une usine aspire le dioxyde de carbone de l'air et le stocke dans la roche." },
  { year: 2022, room: 'planete', title: 'Une étape pour la fusion nucléaire', text: "Une expérience produit plus d'énergie de fusion que celle apportée par les lasers." },
  { year: 2023, room: 'planete', title: "La couche d'ozone guérit", text: "L'ONU confirme qu'elle se reconstitue : la preuve que la coopération mondiale fonctionne." },
  { year: 2031, room: 'planete', title: 'Les villes-forêts', text: "Toits et façades couverts de végétation rafraîchissent l'air et captent le CO₂.", future: true, solves: 'Réchauffement climatique' },
  { year: 2041, room: 'planete', title: 'Le désert qui fleurit', text: "Des fermes solaires dessalent l'eau de mer et font reverdir le Sahel.", future: true, solves: 'Désertification' },

  // --- 05 Transport & Mobilité ---
  { year: 2010, room: 'transport', title: 'Le taxi dans la poche', text: 'Les applications de VTC permettent de commander une voiture avec son téléphone.' },
  { year: 2016, room: 'transport', title: 'Les drones qui sauvent des vies', text: 'Au Rwanda, des drones livrent du sang aux hôpitaux isolés en quelques minutes.' },
  { year: 2020, room: 'transport', title: 'Le taxi sans conducteur', text: 'Aux États-Unis, des voitures autonomes transportent des passagers sans personne au volant.' },
  { year: 2035, room: 'transport', title: 'La route sans accident', text: 'Les véhicules communiquent entre eux et avec la route : les collisions deviennent rarissimes.', future: true, solves: 'Accidents de la route' },
  { year: 2040, room: 'transport', title: 'La navette des villages', text: 'Des navettes électriques à la demande relient les zones rurales aux villes.', future: true, solves: 'Isolement des zones rurales' },

  // --- 06 Agriculture, Eau & Alimentation ---
  { year: 2013, room: 'agri', title: 'Le premier steak cultivé', text: 'À Londres, on goûte le premier steak haché produit à partir de cellules, sans élevage.' },
  { year: 2020, room: 'agri', title: 'La viande cultivée en vente', text: 'Singapour devient le premier pays à autoriser la vente de viande cultivée.' },
  { year: 2036, room: 'agri', title: 'Les fermes verticales du désert', text: "Des tours de culture fermées produisent des légumes avec 95 % d'eau en moins.", future: true, solves: "Manque d'eau" },
  { year: 2044, room: 'agri', title: 'Zéro gaspillage', text: "Des réseaux intelligents redistribuent chaque surplus de nourriture vers ceux qui en ont besoin.", future: true, solves: 'Gaspillage alimentaire' },

  // --- 07 Éducation, Travail & Vie quotidienne ---
  { year: 2012, room: 'apprendre', title: "L'année des MOOC", text: 'Des universités ouvrent gratuitement leurs cours en ligne à des millions de personnes.' },
  { year: 2020, room: 'apprendre', title: "L'école et le bureau à la maison", text: 'Pendant la pandémie, des millions de personnes apprennent et travaillent à distance.' },
  { year: 2034, room: 'apprendre', title: 'Le traducteur universel', text: 'Une oreillette traduit toutes les langues en direct : plus aucune barrière pour se comprendre.', future: true, solves: 'Barrières de la langue' },
  { year: 2044, room: 'apprendre', title: "L'école sans frontières", text: 'Chaque enfant, même dans le village le plus isolé, a un professeur et des cours adaptés à son rythme.', future: true, solves: "Inégalités d'accès à Internet et à l'école" },

  // --- 08 Humanité & Société ---
  { year: 2006, room: 'societe', title: 'Les droits des personnes handicapées', text: "L'ONU adopte une convention internationale qui protège leurs droits." },
  { year: 2007, room: 'societe', title: "L'argent par SMS", text: 'Au Kenya, M-Pesa permet d’envoyer de l’argent avec un simple téléphone, sans compte bancaire.' },
  { year: 2014, room: 'societe', title: "Malala, Nobel de la paix", text: "Récompensée pour son combat pour l'éducation des enfants, et surtout des filles." },
  { year: 2015, room: 'societe', title: 'Les Objectifs de développement durable', text: "Tous les pays de l'ONU adoptent 17 objectifs communs pour 2030." },
  { year: 2020, room: 'societe', title: "L'Afrique libérée de la polio sauvage", text: "L'OMS certifie que le poliovirus sauvage a disparu du continent africain." },
  { year: 2024, room: 'societe', title: 'Les vaccins contre le paludisme', text: 'Plusieurs pays africains les intègrent à la vaccination de routine des enfants.' },
  { year: 2036, room: 'societe', title: 'Les services publics dans la poche', text: "Papiers, santé, aides : chaque citoyen accède aux services publics depuis son téléphone, dans sa langue.", future: true, solves: 'Accès aux services de base encore incomplet' },
  { year: 2045, room: 'societe', title: "La fin de l'extrême pauvreté", text: "Grâce à la coopération mondiale, plus personne ne manque du minimum vital pour vivre.", future: true, solves: 'Pauvreté' },
].sort((a, b) => a.year - b.year);
