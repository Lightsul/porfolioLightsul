import type { Project } from '../types';

export const projects: readonly Project[] = [
  {
    slug: 'esteban',
    index: 1,
    featured: true,
    title: 'Esteban — voiture solaire',
    tagline: 'Stratégie de course et interface de données pour la voiture solaire de Polytechnique.',
    year: '2026 —',
    tags: ['Python', 'Flask', 'Java', 'Données'],
    image: {
      key: 'esteban-team',
      expected: 'esteban-team.webp',
      alt: 'L’équipe Esteban réunie devant un pavillon de Polytechnique Montréal.',
    },
    visual: 'battery',
    caseStudy: {
      kicker: 'Société technique · Polytechnique Montréal',
      intro:
        'Esteban est la société technique de voiture solaire de Polytechnique Montréal. Je fais partie de l’équipe logiciel depuis septembre 2026, comme développeur stratégie de course et interface.',
      context:
        'Une voiture solaire roule avec une énergie rare : ce que le soleil donne, et ce que la batterie a gardé. Chaque décision de vitesse se paie en kilomètres. L’équipe a besoin de voir l’état du véhicule en un coup d’œil et de décider vite.',
      problem:
        'Les données clés du véhicule (kilométrage, consommation, état de la batterie) doivent être réunies au même endroit, lisibles pendant la course, et servir à décider à quelle vitesse rouler pour aller le plus loin possible.',
      role:
        'Développeur stratégie de course & interface. Je construis l’interface qui centralise les données du véhicule et je participe à l’analyse de données qui alimente la stratégie : gestion de l’énergie et choix de la vitesse.',
      stack: ['Python', 'Flask', 'Java'],
      challenges: [
        {
          title: 'Lisible sous pression',
          body: 'Une interface de course n’est pas un tableau de bord de bureau : l’information critique (batterie, consommation) doit se lire en une seconde.',
        },
        {
          title: 'Des données au service d’une décision',
          body: 'L’analyse n’a de valeur que si elle aide à trancher : rouler plus vite maintenant, ou garder de l’énergie pour la suite.',
        },
        {
          title: 'Travailler dans une grande équipe',
          body: 'Mécanique, électrique, logiciel : le code doit s’intégrer au travail de dizaines de personnes, avec des revues et des conventions communes.',
        },
      ],
      outcome:
        'Projet en cours. L’interface et les outils d’analyse évoluent avec la voiture et le calendrier des compétitions de l’équipe.',
    },
  },
  {
    slug: 'hack4impact',
    index: 2,
    featured: true,
    title: 'Hack4Impact × Moisson Montréal',
    tagline: 'Une application interne pour établir la juste valeur des dons de denrées et émettre des reçus fiscaux.',
    year: '2026 —',
    status: 'En développement',
    tags: ['C# / .NET', 'ASP.NET Core', 'PostgreSQL', 'Azure'],
    image: { expected: 'hack4impact.webp', alt: 'Cycle de vie d’un reçu : brouillon, approbations, émission.' },
    visual: 'state-machine',
    caseStudy: {
      kicker: 'Hack4Impact · bénévolat logiciel pour OBNL',
      intro:
        'Hack4Impact réunit des étudiants qui développent bénévolement des logiciels pour des organismes à but non lucratif. Depuis septembre 2026, je fais partie de l’équipe logiciel qui travaille pour Moisson Montréal.',
      context:
        'Moisson Montréal est une banque alimentaire. Elle reçoit de plus en plus de demandes de reçus fiscaux pour des dons de denrées, et chaque reçu engage l’organisme auprès de l’administration fiscale.',
      problem:
        'L’organisme n’avait pas d’outil fiable pour établir la juste valeur marchande des denrées données. Il fallait une application interne qui importe les dons déjà saisis dans Business Central, applique une grille de prix versionnée et pondérée par classe de qualité (A / B / C), puis génère un reçu PDF conforme après une double approbation : direction de l’approvisionnement, puis finances.',
      role:
        'Développeur dans l’équipe logiciel. Nous travaillons en équipe agile, avec des revues de code systématiques et des échanges réguliers avec le client.',
      stack: [
        'C# / .NET',
        'Avalonia UI',
        'ASP.NET Core Web API',
        'PostgreSQL + EF Core',
        'Microsoft Entra ID',
        'QuestPDF',
        'ClosedXML',
        'Azure Container Apps',
        'GitHub Actions',
      ],
      challenges: [
        {
          title: 'Rôles vérifiés côté serveur',
          body: 'Les permissions ne dépendent jamais de l’interface : chaque action est autorisée par l’API selon le rôle, authentifié par Microsoft Entra ID.',
        },
        {
          title: 'Une machine à états pour les reçus',
          body: 'Un reçu passe par des états explicites (brouillon, approbations, émission). Les transitions interdites sont impossibles, pas seulement cachées.',
        },
        {
          title: 'Numérotation sans trou ni doublon',
          body: 'Les reçus fiscaux exigent une numérotation séquentielle stricte, même quand plusieurs personnes travaillent en même temps.',
        },
        {
          title: 'Journal d’audit non modifiable',
          body: 'Chaque décision laisse une trace qu’on ne peut pas réécrire : qui a approuvé quoi, et quand.',
        },
        {
          title: 'Loi 25 et données au Canada',
          body: 'Les renseignements personnels des donateurs sont protégés selon la Loi 25, et les données sont hébergées au Canada.',
        },
      ],
      outcome: 'En développement : MVP prévu sur 6 sprints.',
      note: 'Aucune donnée interne de l’organisme (tarifs, prix, noms) n’est publiée ici.',
    },
  },
  {
    slug: 'robot-inf1900',
    index: 3,
    featured: false,
    title: 'Robot autonome',
    tagline: 'Projet intégrateur INF1900 : robot 4 roues sur AVR qui suit une ligne et détecte les obstacles.',
    year: '2026',
    tags: ['C++ embarqué', 'AVR', 'Équipe'],
    image: { expected: 'robot.webp', alt: 'Tracé du parcours suivi par le robot.' },
    visual: 'robot-path',
  },
  {
    slug: 'kiosque-polyphoto',
    index: 4,
    featured: false,
    title: 'Kiosque Polyphoto',
    tagline: 'Un kiosque tactile pour la vente de collations du club : paiement et inventaire.',
    year: '2026',
    status: 'En cours',
    tags: ['Python', 'API', 'Écran tactile'],
    image: { expected: 'kiosque.webp', alt: 'Kiosque à écran tactile du club Polyphoto.' },
    visual: 'placeholder',
  },
  {
    slug: 'gestes',
    index: 5,
    featured: false,
    title: 'Reconnaissance de gestes',
    tagline: 'Une caméra détecte un geste de la main et déclenche un effet à l’écran.',
    year: '2026',
    tags: ['Python', 'MediaPipe', 'Vision'],
    image: { expected: 'gestures.mp4', alt: 'Démonstration de la reconnaissance de gestes.' },
    visual: 'placeholder',
  },
];
