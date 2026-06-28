'use client';

import FieldOrderNote from './FieldOrderNote';

/** The fixed schema, rendered as annotated source. reasoning is intentionally first. */
const ROWS: ReadonlyArray<{ key: string; type: string; note: string }> = [
  { key: 'reasoning', type: 'string', note: 'free text — think first' },
  { key: 'sentiment', type: '"positive" | "negative" | "neutral"', note: 'one of three' },
  { key: 'confidence', type: 'number', note: 'a decimal in 0..1' },
];

export default function SchemaPanel() {
  return (
    <section
      aria-label="Target schema"
      className="rounded-xl border border-hairline bg-panel p-4 shadow-well"
    >
      <header className="mb-3 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-structural" />
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Target schema</h2>
      </header>

      <div className="overflow-hidden rounded-lg border border-hairline bg-readout font-mono text-sm">
        <div className="px-3 py-2 text-structural">{'{'}</div>
        {ROWS.map((r) => (
          <div
            key={r.key}
            className="flex flex-wrap items-baseline gap-x-2 border-t border-hairline/60 px-3 py-2"
          >
            <span className="text-primary">&quot;{r.key}&quot;</span>
            <span className="text-structural">:</span>
            <span className="text-permit">{r.type}</span>
            <span className="ml-auto text-[11px] text-muted/70">{r.note}</span>
          </div>
        ))}
        <div className="border-t border-hairline/60 px-3 py-2 text-structural">{'}'}</div>
      </div>

      <div className="mt-3">
        <FieldOrderNote />
      </div>
    </section>
  );
}
