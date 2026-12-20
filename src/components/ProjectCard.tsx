import { motion } from 'motion/react';
import { Link } from 'react-router';
import type { Project } from '../content/types';
import { useLocale } from '../i18n/LocaleProvider';
import { Picture } from './Picture';
import { Placeholder } from './Placeholder';
import { BatteryGauge, ReceiptStateMachine, RobotPath, useCardProgress } from './ProjectVisuals';

interface Props {
  project: Project;
  total: number;
}

export function ProjectCard({ project, total }: Props) {
  const { t } = useLocale();
  const { ref, progress } = useCardProgress<HTMLElement>();
  const p = t.copy.projects;
  const big = project.featured;
  const num = `${String(project.index).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  const titleId = `project-${project.slug}`;

  const visual = (() => {
    switch (project.visual) {
      case 'image':
      case 'battery':
        return (
          <>
            <Picture
              image={project.image}
              dir="/images/projects"
              sizes={big ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 33vw, 100vw'}
              className="block h-full w-full"
              imgClassName="focus-img h-full w-full object-cover object-[50%_60%]"
            />
            {project.visual === 'battery' ? <BatteryGauge progress={progress} label={p.batteryLabel} /> : null}
          </>
        );
      case 'state-machine':
        return <ReceiptStateMachine states={p.receiptStates} />;
      case 'robot-path':
        return <RobotPath progress={progress} label={p.robotLabel} />;
      default:
        return <Placeholder className="h-full w-full" label={p.placeholder} file={project.image.expected} />;
    }
  })();

  const body = (
    <>
      {/* Bande pellicule */}
      <div className="mono-label mb-3 flex items-center justify-between text-muted">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="flex gap-1">
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i} className="h-1.5 w-2 rounded-[1px] bg-paper/20" />
            ))}
          </span>
          <span className="text-paper/80">{num}</span>
        </span>
        <span>
          {project.status ? <span className="mr-3 text-amber">{project.status}</span> : null}
          {project.year}
        </span>
      </div>

      <div className={`relative overflow-hidden rounded-2xl border border-line bg-ink-2 ${big ? 'aspect-[4/3]' : 'aspect-[4/3] md:aspect-[5/4]'}`}>
        {visual}
      </div>

      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <h3 id={titleId} className={`display text-paper ${big ? 'text-[clamp(2rem,4vw,3.25rem)]' : 'text-[clamp(1.75rem,2.6vw,2.25rem)]'}`}>
            {project.title}
          </h3>
          <p className="mt-2 max-w-[52ch] text-paper/70">{project.tagline}</p>
        </div>
        {big ? (
          <span
            aria-hidden="true"
            className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-paper transition-all duration-300 group-hover:border-amber group-hover:bg-amber group-hover:text-ink"
          >
            ↗
          </span>
        ) : null}
      </div>

      <ul className="mt-4 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <li key={tag} className="rounded-full border border-line px-3 py-1 font-mono text-[0.7rem] text-paper/75">
            {tag}
          </li>
        ))}
      </ul>
    </>
  );

  return (
    <motion.article
      ref={ref}
      aria-labelledby={titleId}
      className={`group ${big ? 'md:col-span-6' : 'md:col-span-4'}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: big ? 0 : (project.index - 3) * 0.08 }}
    >
      {big ? (
        <Link to={`/projets/${project.slug}`} className="block rounded-2xl" aria-describedby={`${titleId}-cta`}>
          {body}
          <span id={`${titleId}-cta`} className="sr-only">
            {p.caseStudy}
          </span>
        </Link>
      ) : (
        body
      )}
    </motion.article>
  );
}
