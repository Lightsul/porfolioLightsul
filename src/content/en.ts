import type { SiteContent } from './types';

export const en: SiteContent = {
  ui: {
    meta: {
      title: 'Edwin Yang, computer engineering student',
      description:
        'Computer engineering student at Polytechnique Montréal. Software, data, embedded: I work across the board, and I finish what I start.',
    },
    nav: {
      label: 'Pages',
      home: 'Home',
      projects: 'Projects',
      gallery: 'Photos',
      timeline: 'Background',
      contact: 'Contact',
      skip: 'Skip to content',
      otherLanguage: 'Français',
      otherLanguageName: 'Français, voir le site en français',
    },
    hero: {
      greeting: ['Hi,', 'I’m', 'Edwin'],
      tagline: 'I like to understand how things work, then make them simple.',
      seeProjects: 'See my projects',
      copyEmail: 'Copy my email',
      copied: 'Email copied ✓',
      portraitAlt: 'Portrait of Edwin',
      filmTop: ['EY 400', '12', '12A'],
      filmSettings: ['1/200 s', 'f/5.6', 'ISO 50', '66 mm'],
    },
    sections: {
      now: 'Right now',
      hackathon: {
        title: 'CodeML 2026 Hackathon',
        intro: '24 hours, two challenges, two projects delivered.',
      },
      other: 'Other projects',
      outside: 'Beyond code',
      seeGallery: 'See my photos',
      contactTitle: 'Let’s talk?',
      contactBody: 'An internship, a project, a question: write to me.',
    },
    project: {
      seeProject: 'See the project',
      stack: 'Tools',
      next: 'Next project',
      back: 'Back to projects',
      allProjects: 'All projects',
    },
    projectsPage: {
      title: 'Projects',
      intro: 'What I’m building right now, two hackathon challenges and a few other projects.',
    },
    gallery: {
      title: 'Photos',
      empty: 'Photos are coming soon.',
      close: 'Close',
    },
    timeline: { title: 'Background' },
    siteCase: {
      title: 'This site',
      intro:
        'This portfolio is a static site, with no server and no third parties. Here is how it is protected.',
      points: [
        {
          title: 'A strict CSP',
          body: 'No inline scripts or styles: an injected script cannot run.',
        },
        {
          title: 'No third parties',
          body: 'Fonts, images and scripts are all self-hosted. No trackers, no cookies, no requests to another domain.',
        },
        {
          title: 'Photos without metadata',
          body: 'Every image is rewritten with no metadata at all, so no GPS position. A test fails if a coordinate slips through.',
        },
        {
          title: 'An email assembled on click',
          body: 'The address is never written in full in the shipped code, which protects it from bots.',
        },
        {
          title: 'Tests and checks in CI',
          body: 'Tests, the dependency audit and the header checks run on every change.',
        },
        {
          title: 'Actions pinned by SHA',
          body: 'GitHub Actions are fixed by their SHA and not by a tag, which can be moved.',
        },
      ],
      readSecurity: 'Read the security policy',
      readReadme: 'Read the README',
    },
    notFound: {
      title: 'Page not found',
      body: 'This page does not exist or has been moved.',
      back: 'Back to home',
    },
    footer: { rights: 'All rights reserved.' },
    photoComing: 'Photo coming soon',
    demos: {
      car: {
        speedLabel: 'Speed: {speed} km/h',
        rangeUnit: 'km of range',
        note: 'Simplified model, not Esteban’s data.',
      },
      receipt: {
        steps: ['Draft', 'Procurement', 'Finance', 'Receipt issued'],
        titles: [
          'A donation arrives',
          'We check the goods',
          'We validate the value',
          'The receipt is ready',
        ],
        buttons: ['Send to procurement', 'Send to finance', 'Issue the receipt', 'Start over'],
      },
      nova: {
        prompt: 'Ask the project a question.',
        questions: [
          {
            question: 'When did the construction start?',
            answer: 'On March 14, after a two-week delay.',
            quote: '“Start of works postponed to March 14.” Email of February 28',
          },
          {
            question: 'Who approves phase 2?',
            answer: 'The steering committee, since the April meeting.',
            quote: '“Phase 2 will be approved by the steering committee.” Minutes of April 9',
          },
          {
            question: 'Which delivery date is the right one?',
            answer:
              'November 30. The June PDF said October, and the September schedule corrects it.',
            quote: '“Final delivery: November 30.” schedule_v4.xlsx',
          },
        ],
        verified: '✓ Quote verified word for word',
        note: 'Made-up example, not Loto-Québec’s documents.',
      },
      rents: {
        options: [
          {
            label: 'Naive method',
            value: '10.8',
            percent: 10.8,
            explanation:
              'It mixes new, more expensive buildings coming online with actual rent increases.',
          },
          {
            label: 'Same units',
            value: '2.3',
            percent: 2.3,
            explanation:
              'Each unit is compared with itself, from one lease to the next: what remains is the real increase.',
          },
        ],
        unit: '% increase in 2023',
      },
      robot: {
        prompt: 'Draw a line, the robot follows it.',
        label: 'Drawing area',
      },
      kiosk: {
        prompt: 'Touch a snack, the inventory follows.',
        items: [
          { name: 'Bar', stock: 6 },
          { name: 'Juice', stock: 4 },
          { name: 'Chips', stock: 8 },
          { name: 'Cookie', stock: 5 },
        ],
        note: 'Example quantities. On the real kiosk, the club’s website does the calculation.',
      },
      hand: { alt: 'Drawing of a hand with its landmark points' },
    },
  },
  projects: [
    {
      slug: 'esteban',
      group: 'now',
      demo: 'car',
      title: 'Esteban solar car',
      context: 'Race strategy & interface',
      period: 'Sep. 2026 – present',
      short:
        'I’m building the interface that brings together distance, consumption and battery state, and I analyze vehicle simulations to guide speed during races.',
      paragraphs: [
        'Esteban is Polytechnique’s technical society that designs a solar car. It has about 50 students in mechanical, electrical and software.',
      ],
      highlights: [
        'I’m developing an interface that centralizes key vehicle data: distance, consumption and battery state.',
        'I analyze vehicle simulations in Python to guide speed and energy-management choices during races.',
      ],
      stack: ['Python', 'Flask', 'Java'],
      image: { key: 'esteban-team', alt: 'The Esteban team in front of Polytechnique' },
    },
    {
      slug: 'hack4impact',
      group: 'now',
      demo: 'receipt',
      title: 'Tax receipts for Moisson Montréal',
      context: 'Client: Moisson Montréal (food bank)',
      period: 'Sep. 2026 – present',
      short:
        'An internal tool that values food donations with a quality-weighted price grid, then issues tax receipts after a two-step approval.',
      paragraphs: [
        'Moisson Montréal gets more and more requests for tax receipts on food donations, but had no reliable tool to set their fair market value. With Hack4Impact, students who code for non-profits as volunteers, we’re building an internal tool that values donations with a quality-weighted (A/B/C) price grid, then issues tax receipts after a two-step approval.',
      ],
      highlights: [
        'I implement ASP.NET Core Web API endpoints in C#/.NET, with PostgreSQL and EF Core.',
        'I implement the receipt state machine, which enforces the two-step approval (procurement, then finance) before any receipt is issued.',
        'I turn client needs into issues and pull requests, in agile sprints.',
      ],
      stack: ['C#', '.NET', 'ASP.NET Core', 'PostgreSQL', 'EF Core', 'Azure', 'GitHub Actions'],
    },
    {
      slug: 'nova',
      group: 'hackathon',
      demo: 'nova',
      title: 'NOVA, operational project memory',
      context: 'CodeML 2026 (PolyAI hackathon), Loto-Québec “Projet 360” challenge',
      period: 'Oct. 2026',
      short:
        'A web app built in 24 hours that turns 64 scattered documents into a searchable project memory, with sourced and verified answers.',
      paragraphs: [
        'On any project, information gets lost in emails, PDFs, Excel files and images. For Loto-Québec’s challenge, we built NOVA in 24 hours. It centralizes 64 heterogeneous documents into one searchable base, with 61 dated events and 12 resolved contradictions between sources.',
      ],
      highlights: [
        'An extraction pipeline with an automated check that validates 291 quotes word for word, so every answer can be trusted.',
        'A RAG question-answering assistant: a local search through the documents comes first, then the LLM answers from the passages it found. Its citations are re-verified.',
        'An AI-free offline mode.',
        '69 unit tests (Vitest).',
      ],
      stack: ['React', 'TypeScript', 'Vite', 'Zustand', 'LLM API', 'RAG', 'Vitest'],
    },
    {
      slug: 'loyers',
      group: 'hackathon',
      demo: 'rents',
      title: 'Rent increase analysis',
      context: 'CodeML 2026 (PolyAI hackathon), Jadco challenge',
      period: 'Oct. 2026',
      short:
        'Analyzed about 12,800 real-estate records to measure the true rent increase, once misleading effects were corrected.',
      paragraphs: [
        'Jadco wanted to know how much its rents really go up. I analyzed about 12,800 records from its Yardi CRM (leases, concessions, asking rents), covering 1,061 units in 6 buildings in Quebec and Ontario.',
      ],
      highlights: [
        'A reproducible data-preparation process: 25 documented checks, a data dictionary, quality controls, and flagging of columns that leaked “future” information.',
        'The increase measured on a constant-unit basis across 3,179 consecutive lease pairs. The naive method showed 10.8% in 2023, because it mixed new buildings coming online with actual rent increases. The real increase was 2.3%.',
        'A comparison of contract rents and effective rents (after concessions), and of renewals versus re-leases.',
      ],
      stack: ['Python', 'pandas', 'NumPy', 'Matplotlib', 'Jupyter'],
    },
    {
      slug: 'robot-inf1900',
      group: 'other',
      demo: 'robot',
      title: 'Autonomous robot',
      context: 'INF1900, integrated project, Polytechnique Montréal',
      period: 'Jan. – Apr. 2026',
      short:
        'A 4-wheel robot programmed in embedded C++ that follows a line and avoids obstacles on its own.',
      paragraphs: [
        'In a team of 4, we programmed a 4-wheel robot on an AVR microcontroller. It follows a line using infrared sensors and detects obstacles with a distance sensor. The motors are driven with PWM, and real-time events are handled with hardware interrupts and timers.',
      ],
      highlights: [],
      stack: ['C++', 'AVR (ATmega324PA)', 'Embedded systems'],
    },
    {
      slug: 'kiosque-polyphoto',
      group: 'other',
      demo: 'kiosk',
      title: 'Polyphoto touch kiosk',
      context: 'Club project',
      period: '2026 – ongoing',
      short:
        'A fixed kiosk on a Raspberry Pi 3 with a touchscreen. It calls the club website’s API, which calculates sales and inventory.',
      paragraphs: [
        'At the Polyphoto club, snack sales were handled by hand. I built a kiosk from scratch: a Raspberry Pi 3 with a touchscreen serves as a fixed kiosk for members. It calls the API of the club’s website, hosted on the servers of STEP, Polytechnique’s student IT service. That website handles payment and calculates sales and inventory.',
      ],
      highlights: [],
      stack: ['Raspberry Pi 3', 'Python', 'Flask', 'HTML/CSS'],
    },
    {
      slug: 'gestes',
      group: 'other',
      demo: 'hand',
      title: 'Hand gesture recognition',
      context: 'Personal project',
      period: 'Winter 2026',
      short: 'A camera recognizes hand gestures and triggers on-screen effects.',
      paragraphs: [
        'A computer-vision app: a camera detects hand gestures with MediaPipe, and each gesture triggers an on-screen display or effect.',
      ],
      highlights: [],
      stack: ['Python', 'MediaPipe'],
    },
  ],
  timeline: [
    {
      period: 'Oct. 2026',
      role: 'CodeML 2026 Hackathon',
      organization: 'PolyAI',
      points: [
        '24 hours, two challenges, two projects delivered: NOVA for Loto-Québec and the rent analysis for Jadco.',
      ],
    },
    {
      period: 'Sep. 2026 – present',
      role: 'Software developer',
      organization: 'Hack4Impact Polytechnique',
      points: [
        'I implement ASP.NET Core Web API endpoints in C#/.NET, with PostgreSQL and EF Core.',
        'I implement the receipt state machine, which enforces the two-step approval (procurement, then finance) before any receipt is issued.',
        'I turn client needs into issues and pull requests, in agile sprints.',
      ],
    },
    {
      period: 'Sep. 2026 – present',
      role: 'Software team member',
      organization: 'Esteban, Polytechnique’s solar car team',
      points: [
        'I’m developing an interface that centralizes key vehicle data: distance, consumption and battery state.',
        'I analyze vehicle simulations in Python to guide speed and energy-management choices during races.',
      ],
    },
    {
      period: '2026 – present',
      role: 'VP Events (VP Communications from 2025 to 2026)',
      organization: 'Polyphoto, Polytechnique’s photography club',
      points: [
        'I’m organizing a university photo contest: budget, partners, jury and logistics.',
        'I plan photo walks and workshops for members.',
        'As VP Communications, I managed the club’s social media and posters.',
      ],
    },
    {
      period: 'Since Sep. 2025',
      role: 'Computer engineering',
      organization: 'Polytechnique Montréal',
      points: ['Degree expected in 2029.'],
    },
    {
      period: '2024 – 2025',
      role: 'Sports instructor (judo)',
      organization: 'French Civic Service, Alliance Jeunesse et Culture du Marin',
      place: 'Le Marin, Martinique',
      points: [
        'I taught judo classes to groups of 20 to 50 youth, aged 2 to 21, twice a week.',
        'I helped the board of directors keep the association running, including upkeep of the premises.',
      ],
    },
  ],
  outside: [
    {
      context: 'Polyphoto, since 2025',
      title: 'Polytechnique’s photography club',
      text: 'As VP Events, I organize a university photo contest, photo walks and workshops. Before that, I handled the club’s communications.',
      image: { key: 'polyphoto', alt: 'The Polyphoto photography club' },
    },
    {
      context: 'Civic service, 2024-2025',
      title: 'A year of judo in Martinique',
      text: 'In Le Marin, I taught judo twice a week to groups of 20 to 50 youth, aged 2 to 21, and helped the association run smoothly.',
      image: { key: 'service-civique', alt: 'A judo class in Le Marin, Martinique' },
    },
  ],
};
