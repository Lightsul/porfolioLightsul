import type { SkillGroup } from '../types';

export const skills: readonly SkillGroup[] = [
  {
    level: 'mastered',
    label: 'Maîtrisé',
    hint: 'Je l’utilise au quotidien, sans filet.',
    skills: ['Python', 'pandas', 'Traitement CSV', 'Visualisation de données (matplotlib)'],
  },
  {
    level: 'comfortable',
    label: 'À l’aise',
    hint: 'Je livre du code propre et je sais où chercher.',
    skills: ['C++', 'C#', 'C', 'Java', 'JavaScript', 'HTML/CSS', 'Git/GitHub', 'Linux', 'VS Code'],
  },
  {
    level: 'low-level',
    label: 'Bas niveau & matériel',
    hint: 'Au plus près du silicium.',
    skills: ['Assembleur', 'VHDL (processeur PolyRISC)', 'C/C++ embarqué (AVR)'],
  },
  {
    level: 'learning',
    label: 'En apprentissage',
    hint: 'Ce que j’apprends en ce moment, sur de vrais projets.',
    skills: ['.NET / ASP.NET Core', 'Flask', 'React', 'Azure'],
  },
  {
    level: 'creative',
    label: 'Créatif',
    hint: 'De la prise de vue à l’export.',
    skills: ['Lightroom', 'Photoshop', 'DaVinci Resolve', 'Sony α6100'],
  },
];
