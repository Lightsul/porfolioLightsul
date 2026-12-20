import { Link } from 'react-router';
import { useLocale } from '../i18n/LocaleProvider';

export default function NotFound() {
  const { t } = useLocale();
  const n = t.copy.notFound;
  return (
    <section aria-labelledby="nf-title" className="gutter relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col items-start justify-center pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[clamp(1rem,4vw,3.5rem)] top-28 bottom-16 border border-dashed border-line" />
      <p className="mono-label text-amber">ERR {n.code} · OUT OF FRAME</p>
      <h1 id="nf-title" className="display mt-4 text-[clamp(4rem,16vw,14rem)] text-paper">
        {n.title}
      </h1>
      <p className="mt-6 max-w-md text-lg text-paper/70">{n.body}</p>
      <Link to="/" className="mt-10 rounded-full bg-paper px-6 py-3.5 text-sm font-medium text-ink">
        ← {n.back}
      </Link>
    </section>
  );
}
