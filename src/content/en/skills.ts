import type { SkillGroup } from '../types';

export const skills: readonly SkillGroup[] = [
  {
    level: 'mastered',
    label: 'Proficient',
    hint: 'I use these daily, no safety net.',
    skills: ['Python', 'pandas', 'CSV processing', 'Data visualization (matplotlib)'],
  },
  {
    level: 'comfortable',
    label: 'Comfortable',
    hint: 'I ship clean code and know where to look.',
    skills: ['C++', 'C#', 'C', 'Java', 'JavaScript', 'HTML/CSS', 'Git/GitHub', 'Linux', 'VS Code'],
  },
  {
    level: 'low-level',
    label: 'Low-level & hardware',
    hint: 'As close to the silicon as it gets.',
    skills: ['Assembly', 'VHDL (PolyRISC processor)', 'Embedded C/C++ (AVR)'],
  },
  {
    level: 'learning',
    label: 'Learning',
    hint: 'What I’m learning right now, on real projects.',
    skills: ['.NET / ASP.NET Core', 'Flask', 'React', 'Azure'],
  },
  {
    level: 'creative',
    label: 'Creative',
    hint: 'From shooting to export.',
    skills: ['Lightroom', 'Photoshop', 'DaVinci Resolve', 'Sony α6100'],
  },
];
