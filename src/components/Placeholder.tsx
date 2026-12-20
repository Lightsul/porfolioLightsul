interface Props {
  label: string;
  file?: string;
  className?: string;
}

/** Rectangle sombre + label mono, pour tout fichier pas encore fourni. */
export function Placeholder({ label, file, className = '' }: Props) {
  return (
    <div role="img" aria-label={label} className={`placeholder-surface relative flex items-center justify-center overflow-hidden ${className}`}>
      {/* coins de cadrage */}
      <span aria-hidden="true" className="absolute top-3 left-3 h-4 w-4 border-t border-l border-paper/25" />
      <span aria-hidden="true" className="absolute top-3 right-3 h-4 w-4 border-t border-r border-paper/25" />
      <span aria-hidden="true" className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-paper/25" />
      <span aria-hidden="true" className="absolute right-3 bottom-3 h-4 w-4 border-r border-b border-paper/25" />
      <span aria-hidden="true" className="mono-label text-center text-muted">
        {label}
        {file && file !== label ? <span className="mt-1 block text-[0.65rem] normal-case opacity-70">{file}</span> : null}
      </span>
    </div>
  );
}
