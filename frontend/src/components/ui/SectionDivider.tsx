export function SectionDivider({
  index,
  label,
}: {
  index?: string;
  label?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-1 select-none"
    >
      <div className="flex items-center gap-3">
        {/* Left Swiss registration crosshair */}
        <span className="relative w-2.5 h-2.5 shrink-0">
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-(--brand-royal)" />
          <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-(--brand-royal)" />
        </span>

        {/* Optional editorial index tag */}
        {index || label ? (
          <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-muted) shrink-0">
            {index ? <span className="text-(--brand-royal)">{index}</span> : null}
            {index && label ? <span className="opacity-45">/</span> : null}
            {label ? <span>{label}</span> : null}
          </span>
        ) : null}

        {/* Crisp solid hairline */}
        <div className="flex-1 h-px bg-(--border-strong)" />

        {/* Subtle 3-pixel Gendigital brand cadence + right crosshair */}
        <span className="inline-flex items-center gap-1 shrink-0">
          <span className="w-1 h-1 bg-(--brand-royal)/45" />
          <span className="w-1 h-1 bg-(--brand-royal)/75" />
          <span className="w-1 h-1 bg-(--brand-royal)" />
        </span>

        <span className="relative w-2.5 h-2.5 shrink-0">
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-(--border-strong)" />
          <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-(--border-strong)" />
        </span>
      </div>
    </div>
  );
}
