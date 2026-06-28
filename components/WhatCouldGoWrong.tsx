'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { FAILURES } from '@/lib/failures';

interface Props {
  constraintsOn: boolean;
  activeFailureId: string | null;
  onInject: (id: string) => void;
}

export default function WhatCouldGoWrong({ constraintsOn, activeFailureId, onInject }: Props) {
  const reduce = useReducedMotion();

  return (
    <motion.section
      animate={{ opacity: constraintsOn ? 0.45 : 1 }}
      transition={{ duration: reduce ? 0 : 0.3 }}
      aria-label="What could go wrong"
      className="rounded-xl border border-fault/30 bg-fault/[0.05] p-4"
    >
      <header className="mb-2 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-fault" />
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-fault/90">
          What could go wrong
        </h2>
      </header>

      <p className="mb-3 text-xs leading-relaxed text-muted">
        {constraintsOn
          ? 'Constraints are on — none of these failures can be expressed. The mask makes them unreachable.'
          : 'Without a grammar, models drift. Inject a classic failure and watch the badge below fail.'}
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {FAILURES.map((f) => {
          const active = activeFailureId === f.id && !constraintsOn;
          return (
            <button
              key={f.id}
              type="button"
              disabled={constraintsOn}
              onClick={() => onInject(f.id)}
              className={[
                'rounded-lg border p-3 text-left transition-colors',
                'min-h-[44px]',
                constraintsOn
                  ? 'cursor-not-allowed border-hairline bg-readout/50'
                  : active
                    ? 'border-fault/70 bg-fault/15'
                    : 'border-hairline bg-readout hover:border-fault/50',
              ].join(' ')}
            >
              <span
                className={`block font-mono text-sm font-semibold ${
                  constraintsOn ? 'text-muted' : 'text-primary'
                }`}
              >
                {f.label}
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted/80">
                {f.blurb}
              </span>
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
