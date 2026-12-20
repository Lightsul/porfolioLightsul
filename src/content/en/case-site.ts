import type { SiteCaseStudyCopy } from '../types';

export const caseSite: SiteCaseStudyCopy = {
  kicker: 'Case study · this site',
  title: 'How this site was built',
  intro:
    'This portfolio’s source code is public. So it was approached as an engineering project: requirements written before code, a threat model, documented decisions and security anyone can verify.',
  timelineTitle: 'The process',
  timeline: [
    { step: '00', title: 'Design', body: 'Requirements (PRD), architecture, STRIDE threat model, architecture decision records (ADR).' },
    { step: '01', title: 'Foundations & security', body: 'Strict TypeScript, strict CSP and headers from day one, anti-XSS ESLint rules.' },
    { step: '02', title: 'Content & i18n', body: 'All copy lives in typed files, in French and English.' },
    { step: '03', title: 'Photo pipeline', body: 'All metadata stripped, AVIF/WebP, LQIP and histograms computed at build time.' },
    { step: '04', title: 'Identity & motion', body: 'Iris, focus pull, viewfinder: transform and opacity only, reduced motion respected.' },
    { step: '05', title: 'Hardening', body: 'Automated security tests, dependency audit, accessibility.' },
  ],
  threatsTitle: 'Threat model excerpt',
  threatsIntro:
    'A static site has no server to hack. The real threats target the chain that produces the site, and what gets published by accident.',
  threatHeaders: { threat: 'Threat', countermeasure: 'Countermeasure', proof: 'Proof' },
  threats: [
    {
      threat: 'XSS through a compromised dependency',
      countermeasure: 'CSP script-src \'self\' without unsafe-inline; dangerous APIs banned by ESLint',
      proof: 'ESLint rules + verified header',
    },
    {
      threat: 'Leaking photo GPS coordinates',
      countermeasure: 'Originals stay out of Git; sharp rewrites every image without metadata',
      proof: 'Test: no image in public/ has GPS',
    },
    {
      threat: 'Email harvested by bots',
      countermeasure: 'Address assembled in JavaScript only on click',
      proof: 'Test: address absent from dist/',
    },
    {
      threat: 'Clickjacking',
      countermeasure: 'frame-ancestors \'none\' + X-Frame-Options: DENY',
      proof: 'Production headers',
    },
    {
      threat: 'npm / Actions supply-chain attack',
      countermeasure: 'Lockfile, npm ci, npm audit, actions pinned by SHA',
      proof: 'CI',
    },
  ],
  headersTitle: 'Headers served',
  headersIntro: 'Defined in staticwebapp.config.json and reused as-is by vite preview for testing.',
  scoresTitle: 'Verifiable targets',
  scores: [
    { label: 'Mozilla Observatory', target: 'A+' },
    { label: 'securityheaders.com', target: 'A+' },
    { label: 'Lighthouse · Performance', target: '≥ 90' },
    { label: 'Lighthouse · Accessibility', target: '≥ 95' },
    { label: 'Lighthouse · Best practices', target: '100' },
    { label: 'Lighthouse · SEO', target: '100' },
  ],
  scoresNote: 'These are targets: production scores will be published here after deployment.',
  decisionsTitle: 'Two key decisions',
  decisions: [
    {
      id: 'ADR 0004',
      title: 'A strict CSP, no unsafe-inline',
      body: 'No inline scripts or styles. Animations go through the CSSOM (element.style), which CSP allows: security kept, motion kept.',
    },
    {
      id: 'ADR 0005',
      title: 'GPS never leaves my computer',
      body: 'Originals are ignored by Git. The pipeline reads a whitelist of technical EXIF fields and rewrites every image with no metadata at all.',
    },
  ],
  docsTitle: 'Repository documents',
  docs: [
    { label: 'Product requirements (PRD)', path: 'docs/01-PRD.md' },
    { label: 'Architecture', path: 'docs/02-architecture.md' },
    { label: 'Threat model', path: 'docs/03-threat-model.md' },
    { label: 'Test plan', path: 'docs/04-plan-de-tests.md' },
    { label: 'Architecture decisions (ADR)', path: 'docs/adr' },
    { label: 'Security policy', path: 'SECURITY.md' },
  ],
};
