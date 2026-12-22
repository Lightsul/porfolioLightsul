import type { SiteContent } from './types';

export const fr: SiteContent = {
  ui: {
    meta: {
      title: 'Edwin Yang, étudiant en génie informatique',
      description:
        'Étudiant en génie informatique à Polytechnique Montréal. Logiciel, données, embarqué : je touche à tout, et je finis ce que je commence.',
    },
    nav: {
      label: 'Pages',
      home: 'Accueil',
      projects: 'Projets',
      gallery: 'Photos',
      timeline: 'Parcours',
      contact: 'Contact',
      skip: 'Aller au contenu',
      otherLanguage: 'English',
      otherLanguageName: 'English, voir le site en anglais',
    },
    hero: {
      greeting: ['Salut,', 'je suis', 'Edwin'],
      tagline: 'J’aime comprendre comment les choses marchent, puis les rendre simples.',
      seeProjects: 'Voir mes projets',
      copyEmail: 'Copier mon courriel',
      copied: 'Courriel copié ✓',
      portraitAlt: 'Portrait d’Edwin',
      filmTop: ['EY 400', '12', '12A'],
      filmSettings: ['1/200 s', 'f/5,6', 'ISO 50', '66 mm'],
    },
    sections: {
      now: 'En ce moment',
      hackathon: {
        title: 'Hackathon CodeML 2026',
        intro: '24 heures, deux défis, deux projets livrés.',
      },
      other: 'Autres projets',
      outside: 'Hors du code',
      seeGallery: 'Voir mes photos',
      contactTitle: 'On se parle ?',
      contactBody: 'Un stage, un projet, une question : écris-moi.',
    },
    project: {
      seeProject: 'Voir le projet',
      stack: 'Outils',
      next: 'Projet suivant',
      back: 'Retour aux projets',
      allProjects: 'Tous les projets',
    },
    projectsPage: {
      title: 'Projets',
      intro:
        'Ce que je construis en ce moment, deux défis de hackathon et quelques autres projets.',
    },
    gallery: {
      title: 'Photos',
      empty: 'Les photos arrivent bientôt.',
      close: 'Fermer',
    },
    timeline: { title: 'Parcours' },
    siteCase: {
      title: 'Ce site',
      intro:
        'Ce portfolio est un site statique, sans serveur ni tiers. Voici comment il est protégé.',
      points: [
        {
          title: 'Une CSP stricte',
          body: 'Aucun script ni style en ligne : un script injecté ne peut pas s’exécuter.',
        },
        {
          title: 'Aucun tiers',
          body: 'Polices, images et scripts sont auto-hébergés. Pas de traceur, pas de cookie, aucune requête vers un autre domaine.',
        },
        {
          title: 'Des photos sans métadonnées',
          body: 'Chaque image est réécrite sans aucune métadonnée, donc sans position GPS. Un test échoue si une coordonnée traîne.',
        },
        {
          title: 'Un courriel assemblé au clic',
          body: 'L’adresse n’est jamais écrite en entier dans le code livré, ce qui la protège des robots.',
        },
        {
          title: 'Des tests et des vérifications en CI',
          body: 'Les tests, l’audit des dépendances et la vérification des en-têtes s’exécutent à chaque changement.',
        },
        {
          title: 'Des actions épinglées par SHA',
          body: 'Les actions GitHub sont fixées par leur SHA et non par un tag, qui peut être déplacé.',
        },
      ],
      readSecurity: 'Lire la politique de sécurité',
      readReadme: 'Lire le README',
    },
    notFound: {
      title: 'Page introuvable',
      body: 'Cette page n’existe pas ou a été déplacée.',
      back: 'Retour à l’accueil',
    },
    footer: { rights: 'Tous droits réservés.' },
    photoComing: 'Photo à venir',
    demos: {
      car: {
        speedLabel: 'Vitesse : {speed} km/h',
        rangeUnit: 'km d’autonomie',
        note: 'Modèle simplifié, pas les données d’Esteban.',
      },
      receipt: {
        steps: ['Brouillon', 'Approvisionnement', 'Finances', 'Reçu émis'],
        titles: [
          'Un don arrive',
          'On vérifie les denrées',
          'On valide la valeur',
          'Le reçu est prêt',
        ],
        buttons: [
          'Envoyer à l’approvisionnement',
          'Envoyer aux finances',
          'Émettre le reçu',
          'Recommencer',
        ],
      },
      nova: {
        prompt: 'Pose une question au projet.',
        questions: [
          {
            question: 'Quand le chantier a-t-il commencé ?',
            answer: 'Le 14 mars, après un report de deux semaines.',
            quote: '« Début des travaux reporté au 14 mars. » Courriel du 28 février',
          },
          {
            question: 'Qui approuve la phase 2 ?',
            answer: 'Le comité de direction, depuis la réunion d’avril.',
            quote:
              '« La phase 2 sera approuvée par le comité de direction. » Compte rendu du 9 avril',
          },
          {
            question: 'Quelle date de livraison est la bonne ?',
            answer:
              'Le 30 novembre. Le PDF de juin disait octobre, le calendrier de septembre le corrige.',
            quote: '« Livraison finale : 30 novembre. » calendrier_v4.xlsx',
          },
        ],
        verified: '✓ Citation vérifiée mot pour mot',
        note: 'Exemple inventé, pas les documents de Loto-Québec.',
      },
      rents: {
        options: [
          {
            label: 'Méthode naïve',
            value: '10,8',
            percent: 10.8,
            explanation:
              'Elle mélange l’arrivée de nouveaux immeubles, plus chers, avec la hausse des loyers.',
          },
          {
            label: 'Mêmes logements',
            value: '2,3',
            percent: 2.3,
            explanation:
              'On compare chaque logement avec lui-même, d’un bail au suivant : il reste la vraie hausse.',
          },
        ],
        unit: '% de hausse en 2023',
      },
      robot: {
        prompt: 'Dessine une ligne, le robot la suit.',
        label: 'Zone de dessin',
      },
      kiosk: {
        prompt: 'Touche une collation, l’inventaire suit.',
        items: [
          { name: 'Barre', stock: 6 },
          { name: 'Jus', stock: 4 },
          { name: 'Chips', stock: 8 },
          { name: 'Biscuit', stock: 5 },
        ],
        note: 'Quantités d’exemple. Sur la vraie borne, le site du club fait le calcul.',
      },
      hand: { alt: 'Dessin d’une main avec ses points de repère' },
    },
  },
  projects: [
    {
      slug: 'esteban',
      group: 'now',
      demo: 'car',
      title: 'Voiture solaire Esteban',
      context: 'Stratégie de course et interface',
      period: 'Sept. 2026 – présent',
      short:
        'Je développe l’interface qui réunit kilométrage, consommation et état de la batterie, et j’analyse les simulations du véhicule pour guider la vitesse en course.',
      paragraphs: [
        'Esteban est la société technique de Polytechnique qui conçoit une voiture solaire. Elle compte environ 50 étudiants en mécanique, en électrique et en logiciel.',
      ],
      highlights: [
        'Je développe une interface qui centralise les données clés du véhicule : kilométrage, consommation et état de la batterie.',
        'J’analyse en Python des simulations du véhicule pour guider les choix de vitesse et de gestion de l’énergie en course.',
      ],
      stack: ['Python', 'Flask', 'Java'],
      image: { key: 'esteban-team', alt: 'L’équipe Esteban devant Polytechnique' },
    },
    {
      slug: 'hack4impact',
      group: 'now',
      demo: 'receipt',
      title: 'Reçus fiscaux pour Moisson Montréal',
      context: 'Client : Moisson Montréal (banque alimentaire)',
      period: 'Sept. 2026 – présent',
      short:
        'Un outil interne qui évalue les dons de denrées avec une grille de prix pondérée par la qualité, puis émet les reçus fiscaux après une double approbation.',
      paragraphs: [
        'Moisson Montréal reçoit de plus en plus de demandes de reçus fiscaux pour des dons de denrées, mais n’avait pas d’outil fiable pour établir leur juste valeur. Avec Hack4Impact, des étudiants qui codent bénévolement pour des organismes, nous développons un outil interne qui évalue les dons avec une grille de prix pondérée par la qualité (A/B/C), puis émet des reçus fiscaux après une double approbation.',
      ],
      highlights: [
        'J’implémente des endpoints ASP.NET Core Web API en C#/.NET, avec PostgreSQL et EF Core.',
        'J’implémente la machine à états des reçus, qui impose la double approbation (approvisionnement, puis finances) avant toute émission.',
        'Je traduis les besoins du client en issues et en pull requests, en sprints agiles.',
      ],
      stack: ['C#', '.NET', 'ASP.NET Core', 'PostgreSQL', 'EF Core', 'Azure', 'GitHub Actions'],
    },
    {
      slug: 'nova',
      group: 'hackathon',
      demo: 'nova',
      title: 'NOVA, mémoire opérationnelle de projet',
      context: 'CodeML 2026 (hackathon de PolyAI), défi Loto-Québec « Projet 360 »',
      period: 'Oct. 2026',
      short:
        'Une application Web conçue en 24 h qui transforme 64 documents dispersés en une mémoire de projet qu’on peut interroger, avec des réponses sourcées et vérifiées.',
      paragraphs: [
        'Dans un projet, l’information se perd vite : elle est dispersée dans des courriels, des PDF, des fichiers Excel et des images. Pour le défi de Loto-Québec, nous avons conçu NOVA en 24 heures. NOVA centralise 64 documents hétérogènes dans une seule base consultable. On y retrouve 61 événements datés et 12 contradictions résolues entre les sources.',
      ],
      highlights: [
        'Un pipeline d’extraction, avec un contrôle automatique qui valide mot pour mot 291 citations, pour garantir que chaque réponse est fiable.',
        'Un assistant de questions-réponses de type RAG : on fait d’abord une recherche locale dans les documents, puis le LLM répond à partir des passages trouvés. Ses citations sont revérifiées.',
        'Un mode sans IA qui fonctionne hors ligne.',
        '69 tests unitaires (Vitest).',
      ],
      stack: ['React', 'TypeScript', 'Vite', 'Zustand', 'API LLM', 'RAG', 'Vitest'],
    },
    {
      slug: 'loyers',
      group: 'hackathon',
      demo: 'rents',
      title: 'Analyse de la hausse des loyers',
      context: 'CodeML 2026 (hackathon de PolyAI), défi Jadco',
      period: 'Oct. 2026',
      short:
        'Analyse d’environ 12 800 enregistrements immobiliers pour mesurer la vraie hausse des loyers, une fois les effets trompeurs corrigés.',
      paragraphs: [
        'Jadco voulait savoir de combien ses loyers augmentent vraiment. J’ai analysé environ 12 800 enregistrements issus de son CRM Yardi (baux, concessions, loyers affichés), soit 1 061 unités réparties dans 6 immeubles au Québec et en Ontario.',
      ],
      highlights: [
        'Une préparation des données reproductible : 25 vérifications documentées, un dictionnaire de données, des contrôles de qualité, et le repérage des colonnes qui contenaient de l’information « du futur ».',
        'La hausse mesurée à unité constante sur 3 179 paires de baux consécutifs. La méthode naïve affichait 10,8 % en 2023, parce qu’elle mélangeait l’arrivée de nouveaux immeubles avec la hausse des loyers. La hausse réelle était de 2,3 %.',
        'Une comparaison des loyers contractuels et effectifs (après concessions), et des renouvellements par rapport aux relocations.',
      ],
      stack: ['Python', 'pandas', 'NumPy', 'Matplotlib', 'Jupyter'],
    },
    {
      slug: 'robot-inf1900',
      group: 'other',
      demo: 'robot',
      title: 'Robot autonome',
      context: 'INF1900, projet intégrateur, Polytechnique Montréal',
      period: 'Janv. – avr. 2026',
      short:
        'Un robot à 4 roues programmé en C++ embarqué, qui suit une ligne et évite les obstacles tout seul.',
      paragraphs: [
        'En équipe de 4, nous avons programmé un robot à 4 roues sur un microcontrôleur AVR. Il suit une ligne grâce à des capteurs infrarouges et détecte les obstacles avec un capteur de distance. Les moteurs sont contrôlés en PWM, et les événements en temps réel sont gérés par des interruptions matérielles et des minuteries.',
      ],
      highlights: [],
      stack: ['C++', 'AVR (ATmega324PA)', 'Systèmes embarqués'],
    },
    {
      slug: 'kiosque-polyphoto',
      group: 'other',
      demo: 'kiosk',
      title: 'Kiosque tactile Polyphoto',
      context: 'Projet de club',
      period: '2026 – en cours',
      short:
        'Une borne fixe sur Raspberry Pi 3 avec écran tactile. Elle appelle l’API du site du club, qui calcule les ventes et l’inventaire.',
      paragraphs: [
        'Au club Polyphoto, la vente de collations se gérait à la main. J’ai construit une borne de zéro : un Raspberry Pi 3 avec écran tactile sert de borne fixe pour les membres. Elle appelle l’API du site Web du club, hébergé sur les serveurs du STEP, le service informatique étudiant de Polytechnique. C’est ce site qui gère le paiement et calcule les ventes et l’inventaire.',
      ],
      highlights: [],
      stack: ['Raspberry Pi 3', 'Python', 'Flask', 'HTML/CSS'],
    },
    {
      slug: 'gestes',
      group: 'other',
      demo: 'hand',
      title: 'Reconnaissance de gestes',
      context: 'Projet personnel',
      period: 'Hiver 2026',
      short: 'Une caméra reconnaît des gestes de la main et déclenche des effets à l’écran.',
      paragraphs: [
        'Une application de vision par ordinateur : une caméra détecte des gestes de la main avec MediaPipe, et chaque geste déclenche un affichage ou un effet à l’écran.',
      ],
      highlights: [],
      stack: ['Python', 'MediaPipe'],
    },
  ],
  timeline: [
    {
      period: 'Oct. 2026',
      role: 'Hackathon CodeML 2026',
      organization: 'PolyAI',
      points: [
        '24 heures, deux défis, deux projets livrés : NOVA pour Loto-Québec et l’analyse des loyers pour Jadco.',
      ],
    },
    {
      period: 'Sept. 2026 – présent',
      role: 'Développeur logiciel',
      organization: 'Hack4Impact Polytechnique',
      points: [
        'J’implémente des endpoints ASP.NET Core Web API en C#/.NET, avec PostgreSQL et EF Core.',
        'J’implémente la machine à états des reçus, qui impose la double approbation (approvisionnement, puis finances) avant toute émission.',
        'Je traduis les besoins du client en issues et en pull requests, en sprints agiles.',
      ],
    },
    {
      period: 'Sept. 2026 – présent',
      role: 'Membre de l’équipe logiciel',
      organization: 'Esteban, voiture solaire de Polytechnique',
      points: [
        'Je développe une interface qui centralise les données clés du véhicule : kilométrage, consommation et état de la batterie.',
        'J’analyse en Python des simulations du véhicule pour guider les choix de vitesse et de gestion de l’énergie en course.',
      ],
    },
    {
      period: '2026 – présent',
      role: 'VP Événements (VP Communications de 2025 à 2026)',
      organization: 'Polyphoto, club de photographie de Polytechnique',
      points: [
        'J’organise un concours photo universitaire : budget, partenaires, composition du jury et logistique.',
        'Je planifie des sorties photo et des ateliers pour les membres.',
        'Comme VP Communications, je gérais les réseaux sociaux et les affiches du club.',
      ],
    },
    {
      period: 'Depuis sept. 2025',
      role: 'Génie informatique',
      organization: 'Polytechnique Montréal',
      points: ['Diplôme prévu en 2029.'],
    },
    {
      period: '2024 – 2025',
      role: 'Animateur sportif (judo)',
      organization: 'Service civique, Alliance Jeunesse et Culture du Marin',
      place: 'Le Marin, Martinique',
      points: [
        'J’ai donné des cours de judo à des groupes de 20 à 50 jeunes, de 2 à 21 ans, deux fois par semaine.',
        'J’ai aidé le conseil d’administration à faire bien fonctionner l’association, y compris l’entretien des lieux.',
      ],
    },
  ],
  outside: [
    {
      context: 'Polyphoto, depuis 2025',
      title: 'Le club photo de Polytechnique',
      text: 'Vice-président aux événements : j’organise un concours photo universitaire, des sorties et des ateliers. Avant, je gérais les communications du club.',
      image: { key: 'polyphoto', alt: 'Le club photo Polyphoto' },
    },
    {
      context: 'Service civique, 2024-2025',
      title: 'Un an de judo en Martinique',
      text: 'Au Marin, j’ai donné des cours de judo deux fois par semaine à des groupes de 20 à 50 jeunes, de 2 à 21 ans, et aidé l’association à bien fonctionner.',
      image: { key: 'service-civique', alt: 'Un cours de judo au Marin, en Martinique' },
    },
  ],
};
