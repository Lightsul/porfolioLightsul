import type { SiteCaseStudyCopy } from '../types';

export const caseSite: SiteCaseStudyCopy = {
  kicker: 'Étude de cas · ce site',
  title: 'Comment ce site a été conçu',
  intro:
    'Le code de ce portfolio est public. Il a donc été pensé comme un projet d’ingénierie : des exigences écrites avant le code, un modèle de menaces, des décisions documentées et une sécurité vérifiable par n’importe qui.',
  timelineTitle: 'La démarche',
  timeline: [
    { step: '00', title: 'Conception', body: 'Exigences (PRD), architecture, modèle de menaces STRIDE, décisions d’architecture (ADR).' },
    { step: '01', title: 'Fondations & sécurité', body: 'TypeScript strict, CSP stricte et headers dès le premier jour, règles ESLint anti-XSS.' },
    { step: '02', title: 'Contenu & i18n', body: 'Tout le texte dans des fichiers typés, en français et en anglais.' },
    { step: '03', title: 'Pipeline photo', body: 'Suppression de toutes les métadonnées, AVIF/WebP, LQIP et histogrammes calculés au build.' },
    { step: '04', title: 'Identité & animations', body: 'Iris, mise au point, viseur : uniquement transform et opacity, et respect du mouvement réduit.' },
    { step: '05', title: 'Durcissement', body: 'Tests de sécurité automatisés, audit des dépendances, accessibilité.' },
  ],
  threatsTitle: 'Extrait du modèle de menaces',
  threatsIntro:
    'Un site statique n’a pas de serveur à pirater. Les vraies menaces portent sur la chaîne qui produit le site et sur ce qu’on publie sans le vouloir.',
  threatHeaders: { threat: 'Menace', countermeasure: 'Contre-mesure', proof: 'Preuve' },
  threats: [
    {
      threat: 'XSS via une dépendance compromise',
      countermeasure: 'CSP script-src \'self\' sans unsafe-inline ; APIs dangereuses bannies par ESLint',
      proof: 'Règles ESLint + header vérifié',
    },
    {
      threat: 'Fuite des coordonnées GPS des photos',
      countermeasure: 'Originaux hors de Git ; sharp réécrit chaque image sans métadonnées',
      proof: 'Test : aucune image de public/ avec GPS',
    },
    {
      threat: 'Courriel moissonné par des robots',
      countermeasure: 'Adresse assemblée en JavaScript au clic seulement',
      proof: 'Test : adresse absente de dist/',
    },
    {
      threat: 'Clickjacking',
      countermeasure: 'frame-ancestors \'none\' + X-Frame-Options: DENY',
      proof: 'Headers de production',
    },
    {
      threat: 'Attaque de la chaîne npm / Actions',
      countermeasure: 'Lockfile, npm ci, npm audit, actions épinglées par SHA',
      proof: 'CI',
    },
  ],
  headersTitle: 'Les headers servis',
  headersIntro: 'Définis dans staticwebapp.config.json et réutilisés tels quels par vite preview pour les tests.',
  scoresTitle: 'Objectifs vérifiables',
  scores: [
    { label: 'Mozilla Observatory', target: 'A+' },
    { label: 'securityheaders.com', target: 'A+' },
    { label: 'Lighthouse · Performance', target: '≥ 90' },
    { label: 'Lighthouse · Accessibilité', target: '≥ 95' },
    { label: 'Lighthouse · Bonnes pratiques', target: '100' },
    { label: 'Lighthouse · SEO', target: '100' },
  ],
  scoresNote: 'Ce sont des cibles : les scores mesurés en production seront publiés ici après le déploiement.',
  decisionsTitle: 'Deux décisions clés',
  decisions: [
    {
      id: 'ADR 0004',
      title: 'Une CSP stricte, sans unsafe-inline',
      body: 'Aucun script ni style inline. Les animations passent par le CSSOM (element.style), que la CSP n’interdit pas : on garde la sécurité sans renoncer au mouvement.',
    },
    {
      id: 'ADR 0005',
      title: 'Le GPS ne quitte jamais mon ordinateur',
      body: 'Les originaux sont ignorés par Git. Le pipeline lit une liste blanche de champs EXIF techniques et réécrit chaque image sans aucune métadonnée.',
    },
  ],
  docsTitle: 'Les documents du repo',
  docs: [
    { label: 'Exigences produit (PRD)', path: 'docs/01-PRD.md' },
    { label: 'Architecture', path: 'docs/02-architecture.md' },
    { label: 'Modèle de menaces', path: 'docs/03-threat-model.md' },
    { label: 'Plan de tests', path: 'docs/04-plan-de-tests.md' },
    { label: 'Décisions d’architecture (ADR)', path: 'docs/adr' },
    { label: 'Politique de sécurité', path: 'SECURITY.md' },
  ],
};
