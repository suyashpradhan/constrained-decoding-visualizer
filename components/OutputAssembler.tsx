'use client';

import { motion, useReducedMotion } from 'framer-motion';

interface Props {
  output: string;
  lastToken: string;
  complete: boolean;
}

export default function OutputAssembler({ output, lastToken, complete }: Props) {
  const reduce = useReducedMotion();

  // Split the output into the stable prefix and the just-appended token so only
  // the fresh token animates in.
  const hasFresh = lastToken.length > 0 && output.endsWith(lastToken);
  const stable = hasFresh ? output.slice(0, output.length - lastToken.length) : output;
  const fresh = hasFresh ? output.slice(stable.length) : '';

  return (
    <section
      aria-label="Assembled output"
      className="rounded-xl border border-hairline bg-panel p-4 shadow-well"
    >
      <header className="mb-3 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-permit" />
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
          Output stream
        </h2>
      </header>

      <div className="min-h-[112px] rounded-lg border border-hairline bg-readout p-4">
        <pre className="whitespace-pre-wrap break-all font-mono text-base leading-relaxed">
          {output === '' ? (
            <span className="text-muted/60">{'// tap a permitted token to begin'}</span>
          ) : (
            <>
              <span className="text-primary">{stable}</span>
              {fresh && (
                <motion.span
                  key={output.length}
                  initial={reduce ? false : { opacity: 0, y: -6 }}
                  animate={
                    reduce
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, color: ['#37E0A6', '#E8EFFA'] }
                  }
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="text-primary"
                >
                  {fresh}
                </motion.span>
              )}
            </>
          )}
          {!complete && (
            <span
              className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] bg-permit/80 align-baseline animate-blink"
              aria-hidden
            />
          )}
        </pre>
      </div>
    </section>
  );
}
