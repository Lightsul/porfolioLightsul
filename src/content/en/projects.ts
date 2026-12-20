import type { Project } from '../types';

export const projects: readonly Project[] = [
  {
    slug: 'esteban',
    index: 1,
    featured: true,
    title: 'Esteban — solar car',
    tagline: 'Race strategy and a vehicle data interface for Polytechnique’s solar car.',
    year: '2026 —',
    tags: ['Python', 'Flask', 'Java', 'Data'],
    image: {
      key: 'esteban-team',
      expected: 'esteban-team.webp',
      alt: 'The Esteban team gathered in front of a Polytechnique Montréal building.',
    },
    visual: 'battery',
    caseStudy: {
      kicker: 'Technical society · Polytechnique Montréal',
      intro:
        'Esteban is Polytechnique Montréal’s solar car technical society. I joined the software team in September 2026 as a race strategy and interface developer.',
      context:
        'A solar car runs on scarce energy: whatever the sun provides and whatever the battery kept. Every speed decision costs kilometres. The team needs to see the vehicle’s state at a glance and decide fast.',
      problem:
        'The vehicle’s key data (distance, consumption, battery state) must live in one place, stay readable during a race, and help decide how fast to drive to go as far as possible.',
      role:
        'Race strategy & interface developer. I build the interface that centralizes vehicle data and take part in the data analysis behind the strategy: energy management and speed choices.',
      stack: ['Python', 'Flask', 'Java'],
      challenges: [
        {
          title: 'Readable under pressure',
          body: 'A race interface is not an office dashboard: critical information (battery, consumption) must be readable in one second.',
        },
        {
          title: 'Data that serves a decision',
          body: 'Analysis only matters if it helps choose: drive faster now, or save energy for later.',
        },
        {
          title: 'Working in a large team',
          body: 'Mechanical, electrical, software: code must fit the work of dozens of people, with reviews and shared conventions.',
        },
      ],
      outcome: 'Ongoing. The interface and analysis tools evolve with the car and the team’s competition calendar.',
    },
  },
  {
    slug: 'hack4impact',
    index: 2,
    featured: true,
    title: 'Hack4Impact × Moisson Montréal',
    tagline: 'An internal app to establish the fair value of food donations and issue tax receipts.',
    year: '2026 —',
    status: 'In development',
    tags: ['C# / .NET', 'ASP.NET Core', 'PostgreSQL', 'Azure'],
    image: { expected: 'hack4impact.webp', alt: 'Receipt lifecycle: draft, approvals, issuance.' },
    visual: 'state-machine',
    caseStudy: {
      kicker: 'Hack4Impact · volunteer software for non-profits',
      intro:
        'Hack4Impact brings together students who build software for non-profits, for free. Since September 2026, I’ve been on the software team working for Moisson Montréal.',
      context:
        'Moisson Montréal is a food bank. It receives more and more requests for tax receipts for food donations, and every receipt commits the organization to the tax authorities.',
      problem:
        'The organization had no reliable tool to establish the fair market value of donated food. It needed an internal app that imports donations already entered in Business Central, applies a versioned price grid weighted by quality class (A / B / C), and generates a compliant PDF receipt after a two-step approval: procurement management, then finance.',
      role: 'Developer on the software team. We work as an agile team, with systematic code reviews and regular check-ins with the client.',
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
          title: 'Server-side role checks',
          body: 'Permissions never depend on the UI: every action is authorized by the API based on the role, authenticated through Microsoft Entra ID.',
        },
        {
          title: 'A state machine for receipts',
          body: 'A receipt moves through explicit states (draft, approvals, issued). Forbidden transitions are impossible, not just hidden.',
        },
        {
          title: 'Gapless, duplicate-free numbering',
          body: 'Tax receipts require strictly sequential numbering, even when several people work at the same time.',
        },
        {
          title: 'Append-only audit log',
          body: 'Every decision leaves a trace that cannot be rewritten: who approved what, and when.',
        },
        {
          title: 'Quebec’s Law 25 and Canadian hosting',
          body: 'Donors’ personal information is protected under Law 25, and data is hosted in Canada.',
        },
      ],
      outcome: 'In development: MVP planned over 6 sprints.',
      note: 'No internal data from the organization (rates, prices, names) is published here.',
    },
  },
  {
    slug: 'robot-inf1900',
    index: 3,
    featured: false,
    title: 'Autonomous robot',
    tagline: 'INF1900 integration project: a 4-wheel AVR robot that follows a line and detects obstacles.',
    year: '2026',
    tags: ['Embedded C++', 'AVR', 'Team'],
    image: { expected: 'robot.webp', alt: 'Path followed by the robot.' },
    visual: 'robot-path',
  },
  {
    slug: 'kiosque-polyphoto',
    index: 4,
    featured: false,
    title: 'Polyphoto kiosk',
    tagline: 'A touchscreen kiosk for the club’s snack sales: payment and inventory.',
    year: '2026',
    status: 'Ongoing',
    tags: ['Python', 'API', 'Touchscreen'],
    image: { expected: 'kiosque.webp', alt: 'Polyphoto club touchscreen kiosk.' },
    visual: 'placeholder',
  },
  {
    slug: 'gestes',
    index: 5,
    featured: false,
    title: 'Gesture recognition',
    tagline: 'A camera detects a hand gesture and triggers an on-screen effect.',
    year: '2026',
    tags: ['Python', 'MediaPipe', 'Vision'],
    image: { expected: 'gestures.mp4', alt: 'Gesture recognition demo.' },
    visual: 'placeholder',
  },
];
