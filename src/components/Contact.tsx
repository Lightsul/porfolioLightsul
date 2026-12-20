import { useState } from 'react';
import { motion } from 'motion/react';
import { useLocale } from '../i18n/LocaleProvider';
import { assembleEmail } from '../lib/email';
import { links } from '../content/links';
import { ExternalLink } from './ExternalLink';
import { maskReveal } from './SectionHeading';

export function Contact() {
  const { t } = useLocale();
  const c = t.copy.contact;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(assembleEmail());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Presse-papier refusé : on ouvre le client de courriel à la place.
      window.location.href = `mailto:${assembleEmail()}`;
    }
  };

  const write = () => {
    window.location.href = `mailto:${assembleEmail()}`;
  };

  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line">
      <div aria-hidden="true" className="hero-halo pointer-events-none absolute -bottom-1/2 left-1/2 aspect-square w-[120vw] -translate-x-1/2 opacity-60 md:w-[70vw]" />
      <div className="gutter relative mx-auto max-w-[1440px] pt-24 pb-10 md:pt-36">
        <p className="mono-label mb-6 text-amber">{c.kicker}</p>
        <motion.h2
          id="contact-title"
          className="display overflow-hidden pt-[0.08em] text-[clamp(4.2rem,17vw,17rem)] text-paper"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <motion.span className="block" variants={maskReveal}>
            {c.title}
          </motion.span>
        </motion.h2>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12">
          <p className="text-lg text-paper/75 md:col-span-5 md:text-xl">{c.body}</p>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:col-span-7 md:justify-end">
            <button
              type="button"
              onClick={copy}
              className="rounded-full bg-paper px-6 py-3.5 text-sm font-medium text-ink transition-transform hover:scale-[1.03]"
            >
              <span aria-live="polite">{copied ? c.copied : c.copyEmail}</span>
            </button>
            <button type="button" onClick={write} className="rounded-full border border-paper/30 px-6 py-3.5 text-sm text-paper transition-colors hover:border-paper">
              {c.writeEmail} ↗
            </button>
          </div>
        </div>

        <ul className="mt-16 grid border-t border-line sm:grid-cols-2">
          {[
            { label: 'GitHub', handle: '@Lightsul', href: links.github },
            { label: 'LinkedIn', handle: 'Edwin Qi Hua Yang', href: links.linkedin },
          ].map((l) => (
            <li key={l.label} className="border-b border-line sm:odd:border-r">
              <ExternalLink href={l.href} className="group flex items-center justify-between px-1 py-6 transition-colors hover:bg-paper/[0.03] sm:px-5">
                <span className="display text-4xl text-paper md:text-5xl">{l.label}</span>
                <span className="flex items-center gap-3 font-mono text-sm text-paper/60">
                  {l.handle}
                  <span aria-hidden="true" className="text-paper transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                    ↗
                  </span>
                </span>
              </ExternalLink>
            </li>
          ))}
        </ul>

        <div className="mono-label mt-14 flex flex-col gap-3 text-muted md:flex-row md:items-center md:justify-between">
          <span>{c.credits}</span>
          <span className="flex gap-4">
            <span>© {new Date().getFullYear()} Edwin Qi Hua Yang</span>
            <ExternalLink href={links.repo} className="text-paper/70 underline-offset-4 hover:text-paper hover:underline">
              {c.rights} ↗
            </ExternalLink>
          </span>
        </div>
      </div>
    </footer>
  );
}
