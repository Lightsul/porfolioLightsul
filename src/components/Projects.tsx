import { Link } from 'react-router';
import { useLocale } from '../i18n/LocaleProvider';
import { ProjectCard } from './ProjectCard';
import { SectionHeading } from './SectionHeading';

export function Projects() {
  const { t } = useLocale();
  const p = t.copy.projects;

  return (
    <section id="projets" aria-labelledby="projets-title" className="gutter mx-auto max-w-[1440px] py-24 md:py-36">
      <SectionHeading id="projets-title" kicker={p.kicker} title={p.title} />

      <div className="grid gap-x-8 gap-y-16 md:grid-cols-12 md:gap-y-20">
        {t.projects.map((project) => (
          <ProjectCard key={project.slug} project={project} total={t.projects.length} />
        ))}
      </div>

      <Link
        to="/projets/ce-site"
        className="group mt-20 flex flex-col gap-3 border-y border-line py-8 transition-colors hover:bg-ink-2/60 md:flex-row md:items-center md:justify-between md:px-6"
      >
        <span className="flex items-center gap-4">
          <span className="mono-label text-amber">$ cat ./ce-site.md</span>
        </span>
        <span className="serif-italic text-3xl text-paper md:text-4xl">{p.siteLink}</span>
        <span className="flex items-center gap-4 text-sm text-paper/60">
          {p.siteLinkHint}
          <span aria-hidden="true" className="text-xl text-paper transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </span>
      </Link>
    </section>
  );
}
