import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { motion } from 'motion/react';
import { useLocale } from '../i18n/LocaleProvider';
import type { Project } from '../content/types';
import { Picture } from '../components/Picture';
import { ReceiptStateMachine } from '../components/ProjectVisuals';
import SiteCaseStudy from './SiteCaseStudy';
import NotFound from './NotFound';

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <motion.section
      className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:gap-10 md:py-14"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.7 }}
    >
      <h2 className="mono-label text-amber md:col-span-3">{label}</h2>
      <div className="text-lg leading-relaxed text-paper/80 md:col-span-9 md:text-xl">{children}</div>
    </motion.section>
  );
}

function CaseStudy({ project, next }: { project: Project; next: Project | undefined }) {
  const { t } = useLocale();
  const c = t.copy.caseStudy;
  const cs = project.caseStudy;
  if (!cs) return <NotFound />;

  return (
    <article className="gutter mx-auto max-w-[1200px] pt-28 pb-24 md:pt-36">
      <Link to="/#projets" className="mono-label inline-flex items-center gap-2 text-paper/70 hover:text-paper">
        ← {c.back}
      </Link>

      <header className="mt-10 md:mt-14">
        <p className="mono-label text-muted">
          {String(project.index).padStart(2, '0')} / {String(t.projects.length).padStart(2, '0')} · {cs.kicker} · {project.year}
          {project.status ? <span className="ml-2 text-amber">· {project.status}</span> : null}
        </p>
        <h1 className="display mt-5 text-[clamp(3rem,10vw,8.5rem)] text-paper">{project.title}</h1>
        <p className="serif-italic mt-6 max-w-3xl text-[clamp(1.5rem,3vw,2.4rem)] leading-tight text-paper/90">{cs.intro}</p>
      </header>

      <div className="mt-14 overflow-hidden rounded-2xl border border-line md:mt-20">
        {project.visual === 'state-machine' ? (
          <div className="aspect-[16/9]">
            <ReceiptStateMachine states={t.copy.projects.receiptStates} />
          </div>
        ) : (
          <Picture image={project.image} dir="/images/projects" sizes="(min-width: 1200px) 1200px, 100vw" priority className="block aspect-[16/9]" imgClassName="h-full w-full object-cover" />
        )}
      </div>

      <div className="mt-16">
        <Block label={c.context}>
          <p>{cs.context}</p>
        </Block>
        <Block label={c.problem}>
          <p>{cs.problem}</p>
        </Block>
        <Block label={c.role}>
          <p>{cs.role}</p>
        </Block>
        <Block label={c.stack}>
          <ul className="flex flex-wrap gap-2">
            {cs.stack.map((s) => (
              <li key={s} className="rounded-full border border-line px-4 py-1.5 font-mono text-sm text-paper/85">
                {s}
              </li>
            ))}
          </ul>
        </Block>
        <Block label={c.challenges}>
          <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
            {cs.challenges.map((ch, i) => (
              <li key={ch.title} className="bg-ink p-6">
                <span className="mono-label text-amber">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-medium text-paper">{ch.title}</h3>
                <p className="mt-2 text-base text-paper/70">{ch.body}</p>
              </li>
            ))}
          </ol>
        </Block>
        <Block label={c.outcome}>
          <p>{cs.outcome}</p>
          {cs.note ? <p className="mono-label mt-6 text-muted normal-case">⚠︎ {cs.note}</p> : null}
        </Block>
      </div>

      {next ? (
        <Link to={`/projets/${next.slug}`} className="group mt-10 flex items-end justify-between border-t border-line pt-10">
          <span>
            <span className="mono-label text-muted">{c.next}</span>
            <span className="display mt-3 block text-[clamp(2.2rem,6vw,5rem)] text-paper">{next.title}</span>
          </span>
          <span aria-hidden="true" className="mb-4 text-3xl text-paper transition-transform group-hover:translate-x-2">
            →
          </span>
        </Link>
      ) : null}
    </article>
  );
}

export default function ProjectPage() {
  const { slug } = useParams();
  const { t } = useLocale();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (slug === 'ce-site') return <SiteCaseStudy />;

  const featured = t.projects.filter((p) => p.featured && p.caseStudy);
  const i = featured.findIndex((p) => p.slug === slug);
  const project = featured[i];
  if (!project) return <NotFound />;
  return <CaseStudy project={project} next={featured[(i + 1) % featured.length]} />;
}
