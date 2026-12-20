import { Link } from 'react-router';
import { useLocale } from '../i18n/LocaleProvider';
import { ExternalLink } from '../components/ExternalLink';
import { links } from '../content/links';
import swa from '../../staticwebapp.config.json';

const HEADERS = Object.entries(swa.globalHeaders as Record<string, string>);

export default function SiteCaseStudy() {
  const { t } = useLocale();
  const s = t.siteCaseStudy;

  return (
    <article className="gutter mx-auto max-w-[1200px] pt-28 pb-24 md:pt-36">
      <Link to="/#projets" className="mono-label inline-flex items-center gap-2 text-paper/70 hover:text-paper">
        ← {t.copy.caseStudy.back}
      </Link>

      <header className="mt-10 md:mt-14">
        <p className="mono-label text-amber">{s.kicker}</p>
        <h1 className="display mt-5 text-[clamp(3rem,9vw,7.5rem)] text-paper">{s.title}</h1>
        <p className="serif-italic mt-6 max-w-3xl text-[clamp(1.4rem,2.8vw,2.2rem)] leading-tight text-paper/90">{s.intro}</p>
      </header>

      {/* Frise */}
      <section aria-labelledby="timeline-title" className="mt-20">
        <h2 id="timeline-title" className="display mb-8 text-4xl text-paper md:text-5xl">
          {s.timelineTitle}
        </h2>
        <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {s.timeline.map((step) => (
            <li key={step.step} className="relative bg-ink p-6">
              <span className="display text-5xl text-amber/90">{step.step}</span>
              <h3 className="mt-3 text-lg font-medium text-paper">{step.title}</h3>
              <p className="mt-2 text-sm text-paper/65">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Modèle de menaces */}
      <section aria-labelledby="threats-title" className="mt-24">
        <h2 id="threats-title" className="display mb-4 text-4xl text-paper md:text-5xl">
          {s.threatsTitle}
        </h2>
        <p className="mb-8 max-w-2xl text-paper/70">{s.threatsIntro}</p>
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ink-2">
              <tr>
                <th scope="col" className="mono-label px-5 py-4 font-normal text-muted">
                  {s.threatHeaders.threat}
                </th>
                <th scope="col" className="mono-label px-5 py-4 font-normal text-muted">
                  {s.threatHeaders.countermeasure}
                </th>
                <th scope="col" className="mono-label px-5 py-4 font-normal text-muted">
                  {s.threatHeaders.proof}
                </th>
              </tr>
            </thead>
            <tbody>
              {s.threats.map((r) => (
                <tr key={r.threat} className="border-t border-line align-top">
                  <th scope="row" className="px-5 py-4 font-medium text-paper">
                    {r.threat}
                  </th>
                  <td className="px-5 py-4 text-paper/75">{r.countermeasure}</td>
                  <td className="px-5 py-4 font-mono text-xs text-amber">{r.proof}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Headers */}
      <section aria-labelledby="headers-title" className="mt-24 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="headers-title" className="display mb-4 text-4xl text-paper md:text-5xl">
            {s.headersTitle}
          </h2>
          <p className="mb-6 text-paper/70">{s.headersIntro}</p>
          <pre className="overflow-x-auto rounded-2xl border border-line bg-ink-2 p-5 font-mono text-[0.72rem] leading-relaxed text-paper/85">
            {HEADERS.map(([k, v]) => (
              <span key={k} className="block">
                <span className="text-amber">{k}</span>: {v}
              </span>
            ))}
          </pre>
        </div>
        <div className="lg:col-span-5">
          <h2 className="display mb-6 text-4xl text-paper md:text-5xl">{s.scoresTitle}</h2>
          <dl className="divide-y divide-line border-y border-line">
            {s.scores.map((sc) => (
              <div key={sc.label} className="flex items-center justify-between py-4">
                <dt className="text-paper/75">{sc.label}</dt>
                <dd className="display text-3xl text-paper">{sc.target}</dd>
              </div>
            ))}
          </dl>
          <p className="mono-label mt-4 text-muted normal-case">{s.scoresNote}</p>
        </div>
      </section>

      {/* Décisions */}
      <section aria-labelledby="adr-title" className="mt-24">
        <h2 id="adr-title" className="display mb-8 text-4xl text-paper md:text-5xl">
          {s.decisionsTitle}
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {s.decisions.map((d) => (
            <div key={d.id} className="rounded-2xl border border-line bg-ink-2 p-7">
              <span className="mono-label text-amber">{d.id}</span>
              <h3 className="serif-italic mt-3 text-3xl text-paper">{d.title}</h3>
              <p className="mt-3 text-paper/70">{d.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Documents */}
      <section aria-labelledby="docs-title" className="mt-24">
        <h2 id="docs-title" className="display mb-8 text-4xl text-paper md:text-5xl">
          {s.docsTitle}
        </h2>
        <ul className="border-t border-line">
          {s.docs.map((d) => (
            <li key={d.path} className="border-b border-line">
              <ExternalLink href={`${links.repo}/blob/main/${d.path}`} className="group flex items-center justify-between py-5 hover:bg-paper/[0.03] md:px-4">
                <span className="text-lg text-paper">{d.label}</span>
                <span className="flex items-center gap-3 font-mono text-xs text-muted">
                  {d.path}
                  <span aria-hidden="true" className="text-paper transition-transform group-hover:translate-x-1">
                    ↗
                  </span>
                </span>
              </ExternalLink>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
