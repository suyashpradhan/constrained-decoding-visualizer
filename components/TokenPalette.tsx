'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion, type Target } from 'framer-motion';
import type { PaletteToken, TokenCategory } from '@/lib/types';
import { PALETTE } from '@/lib/tokens';

interface Props {
  validTokens: ReadonlySet<string>;
  constraintsOn: boolean;
  onPick: (token: string) => void;
}

const GROUPS: ReadonlyArray<{ category: TokenCategory; label: string }> = [
  { category: 'structural', label: 'structural' },
  { category: 'key', label: 'keys' },
  { category: 'enum', label: 'sentiment enum' },
  { category: 'word', label: 'reasoning words' },
  { category: 'digit', label: 'number' },
];

// Target visual states. These are animated, so flipping constraints sweeps the
// whole board between "open gate" (all uniform) and "masked" (only valid lit).
const PERMIT: Target = {
  backgroundColor: 'rgba(55,224,166,0.12)',
  borderColor: 'rgba(55,224,166,0.55)',
  color: '#9DF4D6',
  opacity: 1,
  filter: 'grayscale(0)',
};
const MASKED: Target = {
  backgroundColor: 'rgba(16,27,46,1)',
  borderColor: 'rgba(34,48,78,0.7)',
  color: '#465777',
  opacity: 0.5,
  filter: 'grayscale(0.5)',
};
const OPEN: Target = {
  backgroundColor: 'rgba(22,34,60,1)',
  borderColor: 'rgba(127,166,255,0.4)',
  color: '#E8EFFA',
  opacity: 1,
  filter: 'grayscale(0)',
};

export default function TokenPalette({ validTokens, constraintsOn, onPick }: Props) {
  const reduce = useReducedMotion();
  const [shake, setShake] = useState<{ token: string; n: number } | null>(null);

  useEffect(() => {
    if (!shake) return;
    const t = setTimeout(() => setShake(null), 420);
    return () => clearTimeout(t);
  }, [shake]);

  function handle(token: string, isValid: boolean) {
    // Constraints ON + masked token = a blocked attempt: shake and reject.
    if (constraintsOn && !isValid) {
      setShake({ token, n: (shake?.n ?? 0) + 1 });
    }
    onPick(token);
  }

  return (
    <section
      aria-label="Token palette"
      className="rounded-xl border border-hairline bg-panel p-4 shadow-well"
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${constraintsOn ? 'bg-permit' : 'bg-building'}`}
          />
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Token gate
          </h2>
        </div>
        <span className="font-mono text-[11px] text-muted/70">
          {constraintsOn ? 'mask on — only valid tokens selectable' : 'mask off — anything goes'}
        </span>
      </header>

      <div className="space-y-3">
        {GROUPS.map((group, gi) => {
          const tokens = PALETTE.filter((p) => p.category === group.category);
          return (
            <div key={group.category}>
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/55">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {tokens.map((p, i) => (
                  <TokenKey
                    key={p.token}
                    item={p}
                    isValid={validTokens.has(p.token)}
                    constraintsOn={constraintsOn}
                    reduce={!!reduce}
                    sweepDelay={reduce ? 0 : (gi * 6 + i) * 0.012}
                    shaking={shake?.token === p.token ? shake.n : 0}
                    onClick={handle}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface KeyProps {
  item: PaletteToken;
  isValid: boolean;
  constraintsOn: boolean;
  reduce: boolean;
  sweepDelay: number;
  shaking: number;
  onClick: (token: string, isValid: boolean) => void;
}

function TokenKey({ item, isValid, constraintsOn, reduce, sweepDelay, shaking, onClick }: KeyProps) {
  const masked = constraintsOn && !isValid;
  const base = !constraintsOn ? OPEN : isValid ? PERMIT : MASKED;
  const selectable = !constraintsOn || isValid;

  return (
    <motion.button
      type="button"
      onClick={() => onClick(item.token, isValid)}
      aria-disabled={masked}
      aria-label={`token ${item.label}${masked ? ' (masked — not permitted here)' : ''}`}
      animate={{
        ...base,
        x: shaking && !reduce ? [0, -6, 6, -5, 5, -2, 0] : 0,
      }}
      transition={{
        backgroundColor: { duration: reduce ? 0 : 0.3, delay: sweepDelay },
        borderColor: { duration: reduce ? 0 : 0.3, delay: sweepDelay },
        color: { duration: reduce ? 0 : 0.3, delay: sweepDelay },
        opacity: { duration: reduce ? 0 : 0.3, delay: sweepDelay },
        filter: { duration: reduce ? 0 : 0.3, delay: sweepDelay },
        x: { duration: 0.4 },
      }}
      whileHover={selectable && !reduce ? { scale: 1.06 } : undefined}
      whileTap={selectable ? { scale: 0.94 } : { scale: 0.98 }}
      className={[
        'select-none rounded-lg border px-3 py-2 font-mono text-sm font-medium',
        'min-h-[44px] min-w-[44px]',
        masked ? 'cursor-not-allowed line-through decoration-2' : 'cursor-pointer',
        isValid && constraintsOn ? 'shadow-permit' : '',
      ].join(' ')}
    >
      {item.label}
    </motion.button>
  );
}
