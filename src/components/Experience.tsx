import { motion } from 'motion/react';
import type { Experience as Exp, SkillGroup } from '../content/types';
import { useLocale } from '../i18n/LocaleProvider';
import { SectionHeading } from './SectionHeading';

function ExperienceRow({ item, i }: { item: Exp; i: number }) {
  return (
    <motion.li
      className="group relative grid gap-3 border-b border-line px-2 py-7 transition-colors duration-300 hover:bg-paper/[0.035] md:grid-cols-12 md:items-center md:gap-6 md:px-4"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-5% 0px' }}
      transition={{ duration: 0.6, delay: i * 0.05 }}
    >
      <span className="mono-label text-muted md:col-span-2">{item.period}</span>
      <div className="md:col-span-6">
        <p className="text-lg font-medium text-paper md:text-xl">
          {item.role} <span className="text-paper/40">—</span> <span className="text-amber">{item.organization}</span>
        </p>
        {item.details ? <p className="mt-1 text-sm text-paper/60">{item.details}</p> : null}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 md:col-span-3">
        {item.tools.map((tool) => (
          <li key={tool} className="flex items-center gap-1.5 text-sm text-paper/70">
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-paper/50" />
            {tool}
          </li>
        ))}
      </ul>
      <span
        aria-hidden="true"
        className="hidden text-right text-xl text-amber opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:col-span-1 md:block md:-translate-x-2"
      >
        →
      </span>
    </motion.li>
  );
}

const LEVEL_STYLE: Record<SkillGroup['level'], string> = {
  mastered: 'bg-amber text-ink border-amber',
  comfortable: 'border-amber/60 text-amber',
  'low-level': 'border-paper/30 text-paper',
  learning: 'border-dashed border-paper/30 text-paper/80',
  creative: 'border-ember/70 text-[#f0a37f]',
};

export function Experience() {
  const { t } = useLocale();
  const c = t.copy.experience;

  return (
    <section id="parcours" aria-labelledby="parcours-title" className="gutter mx-auto max-w-[1440px] py-24 md:py-36">
      <SectionHeading id="parcours-title" kicker={c.kicker} title={c.title} />

      <ol className="border-t border-line">
        {t.experience.map((item, i) => (
          <ExperienceRow key={`${item.period}-${item.role}`} item={item} i={i} />
        ))}
      </ol>

      <h3 className="display mt-24 mb-10 text-[clamp(2.25rem,5vw,4rem)] text-paper">{c.skillsTitle}</h3>
      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
        {t.skills.map((g) => (
          <div key={g.level} className="flex flex-col bg-ink p-6">
            <span className={`mono-label self-start rounded-full border px-3 py-1 ${LEVEL_STYLE[g.level]}`}>{g.label}</span>
            <p className="mt-3 text-sm text-paper/55">{g.hint}</p>
            <ul className="mt-5 space-y-2">
              {g.skills.map((s) => (
                <li key={s} className="text-paper/90">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
