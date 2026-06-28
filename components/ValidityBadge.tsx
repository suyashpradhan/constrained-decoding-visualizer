'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { OutputStatus } from '@/lib/types';

interface Props {
  status: OutputStatus;
  reason?: string;
}

const STYLES: Record<
  OutputStatus,
  { ring: string; text: string; dot: string; label: string }
> = {
  empty: {
    ring: 'border-hairline bg-readout',
    text: 'text-muted',
    dot: 'bg-muted',
    label: 'no output yet',
  },
  building: {
    ring: 'border-building/40 bg-building/10',
    text: 'text-building',
    dot: 'bg-building',
    label: 'building…',
  },
  valid: {
    ring: 'border-permit/50 bg-permit/10',
    text: 'text-permit',
    dot: 'bg-permit',
    label: 'schema-valid',
  },
  invalid: {
    ring: 'border-fault/50 bg-fault/10',
    text: 'text-fault',
    dot: 'bg-fault',
    label: 'invalid',
  },
};

export default function ValidityBadge({ status, reason }: Props) {
  const reduce = useReducedMotion();
  const s = STYLES[status];
  const symbol = status === 'valid' ? '✓' : status === 'invalid' ? '✗' : '';

  return (
    <motion.div
      layout={!reduce}
      animate={{
        // Tween the badge tint between states.
        backgroundColor:
          status === 'valid'
            ? 'rgba(55,224,166,0.10)'
            : status === 'invalid'
              ? 'rgba(255,92,122,0.10)'
              : status === 'building'
                ? 'rgba(244,178,62,0.10)'
                : 'rgba(12,22,38,1)',
      }}
      transition={{ duration: reduce ? 0 : 0.35 }}
      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 ${s.ring}`}
      role="status"
      aria-live="polite"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        {status === 'building' && !reduce && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-building opacity-60" />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${s.dot}`} />
      </span>
      <span className={`font-mono text-sm font-semibold ${s.text}`}>
        {symbol && <span className="mr-1">{symbol}</span>}
        {s.label}
      </span>
      {status === 'invalid' && reason && (
        <span className="font-mono text-xs text-fault/80">— {reason}</span>
      )}
      {status === 'building' && reason && (
        <span className="font-mono text-xs text-building/70">— {reason}</span>
      )}
    </motion.div>
  );
}
