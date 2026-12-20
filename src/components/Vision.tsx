import { motion } from 'motion/react';
import { useLocale } from '../i18n/LocaleProvider';
import { Picture } from './Picture';
import { Stats } from './Stats';

export function Vision() {
  const { t } = useLocale();
  const v = t.copy.vision;

  return (
    <section aria-labelledby="vision-title" className="gutter relative mx-auto max-w-[1440px] py-24 md:py-36">
      <h2 id="vision-title" className="display mb-14 max-w-[14ch] text-[clamp(3rem,8.5vw,8rem)] text-paper md:mb-20">
        {v.title}
      </h2>

      <div className="grid gap-14 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-6 lg:col-span-5">
          <div className="space-y-5 text-lg leading-relaxed text-paper/80 md:text-xl">
            {v.body.map((p, i) => (
              <motion.p
                key={p}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.8, delay: i * 0.08 }}
                className={i === 0 ? 'text-paper' : ''}
              >
                {p}
              </motion.p>
            ))}
          </div>
          <Stats stats={v.stats} />
        </div>

        <motion.figure
          className="md:col-span-6 lg:col-span-6 lg:col-start-7"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 1 }}
        >
          <div className="group relative overflow-hidden rounded-2xl border border-line">
            <Picture
              image={v.image}
              dir="/images/projects"
              sizes="(min-width: 768px) 50vw, 100vw"
              className="block aspect-[4/3] lg:aspect-[5/4]"
              imgClassName="h-full w-full object-cover object-[50%_55%] scale-[1.08] transition-transform duration-[1.2s] group-hover:scale-[1.12]"
            />
            <span aria-hidden="true" className="mono-label absolute top-4 left-4 rounded-full bg-ink/70 px-3 py-1.5 text-paper/80 backdrop-blur">
              ● REC
            </span>
          </div>
          <figcaption className="mono-label mt-4 flex justify-between text-muted">
            <span>{v.caption}</span>
            <span aria-hidden="true">— 01</span>
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
}
