import type { Photo } from '../content/types';

const W = 256;
const H = 90;

function area(bins: readonly number[]): string {
  const step = W / Math.max(bins.length - 1, 1);
  const pts = bins.map((v, i) => `L ${(i * step).toFixed(1)} ${(H - v * H).toFixed(1)}`).join(' ');
  return `M 0 ${H} ${pts} L ${W} ${H} Z`;
}

/** Histogramme RVB précalculé au build (aucune lecture de pixels dans le navigateur). */
export function Histogram({ data, label }: { data?: Photo['histogram']; label: string }) {
  return (
    <figure>
      <figcaption className="mono-label mb-2 text-muted">{label}</figcaption>
      <div className="rounded-md border border-line bg-ink p-2">
        {data ? (
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-20 w-full" preserveAspectRatio="none" role="img" aria-label={label}>
            <path d={area(data.r)} fill="#ff4d4d" fillOpacity="0.55" className="mix-blend-screen" />
            <path d={area(data.g)} fill="#3ddc84" fillOpacity="0.5" className="mix-blend-screen" />
            <path d={area(data.b)} fill="#4d8bff" fillOpacity="0.55" className="mix-blend-screen" />
          </svg>
        ) : (
          <div className="flex h-20 items-center justify-center font-mono text-xs text-muted">—</div>
        )}
      </div>
    </figure>
  );
}
