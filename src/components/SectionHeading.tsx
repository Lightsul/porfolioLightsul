import { motion, type Variants } from 'motion/react';

interface Props {
  id: string;
  kicker?: string;
  title: string;
}

/** Le déclencheur « in view » est sur le parent : l'enfant masqué (hors du overflow-hidden) n'intersecte jamais. */
export const maskReveal: Variants = {
  hidden: { y: '105%' },
  show: { y: '0%', transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

/** Gros titre display avec révélation par masque. */
export function SectionHeading({ id, kicker, title }: Props) {
  return (
    <div className="mb-12 text-center md:mb-20">
      {kicker ? <p className="mono-label mb-4 text-amber">{kicker}</p> : null}
      <motion.h2
        id={id}
        className="display overflow-hidden pt-[0.08em] text-[clamp(3rem,10vw,8.5rem)] leading-[0.98] text-paper"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        <motion.span className="inline-block" variants={maskReveal}>
          {title}
        </motion.span>
      </motion.h2>
    </div>
  );
}
